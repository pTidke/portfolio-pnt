# The Graph Tells the Story: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the desktop graph, the phone scroll page, the pop-up dialogs and the start-up log with one layout in which the name leads, data lights up three boxes, and a box grows into its page.

**Architecture:** `lib/` decides everything that can be decided without a browser: what each box says, where a page belongs, and what each move does to the browser history. `usePlace` applies that to the real history. `Lineage` draws the home screen and the sections at every width with CSS, `Lines` measures and draws the connecting lines, and `PageView` shows one page over the graph. Motion is added last, on top of a site that already works without it.

**Tech Stack:** Next.js 15.5, React 19, Tailwind 3.4, framer-motion 11, TypeScript. Tests: Node's own test runner, and the `playwright` package that is already installed.

**Spec:** `docs/superpowers/specs/2026-12-24-lineage-story-design.md`

## Global Constraints

- Square corners except `.dot`; no raw hex colours in components; blue for lines and structure; both themes.
- Text contrast at least 4.5:1; touch targets at least 44 px on phones and 24 px on desktop; no text under 11 px.
- First-load script size at or below 169 kB; no new dependency of any kind.
- Animate position, scale, opacity and clipping only. Never width, height or blur. Nothing loops.
- Heading weight is 600 at most.
- Reduced motion: every screen in its finished state, with at most a short fade.
- No facts or wording removed, except the SQL snippet, the `models / …` path line, the `depends_on` line and the `COMPILED` stamp.
- Every existing address keeps working.
- The file list shows from 1024 px of window width. The graph uses two columns when its own area is at least 720 px wide.
- Nothing private in this public repository, and no secrets in tests.

## Decisions this plan fills in

- Going up from a section to home counts as closing: it goes back when home was the step before, and otherwise replaces the step.
- The page title is the box's title, so it can travel. The role page is therefore titled with the employer, and `about.md` with "About me".
- A page is a region, not a dialog, because the navigation around it stays usable.
- A skill domain's page (`#skills/ai-systems`) closes into the Skills box.
- The whole site is one screen tall at every width, and the graph and pages scroll inside it.

## Review Focus

1. A first tap on a box while the opening is still playing on a phone: it opens that box. (Task 5)
2. Escape twice in quick succession on a page that is still opening: home, with no leftover layer, and the address matches. (Tasks 3 and 6)
3. Reloading on Contact after opening it from Projects, then closing it: Projects, not home. (Task 3)
4. Turning a phone or resizing the window while a page is open, then closing it: the page shrinks into the box's new position and the lines still touch their boxes. (Task 6)
5. A short window (1280×600) or a 320 px phone: every box can be reached by scrolling, and nothing is cut off or scrolls sideways. (Task 4)

## Files

| File | Responsibility |
|---|---|
| `lib/types.ts`, `lib/data.ts`, `lib/graph.ts` | What each box and page says |
| `lib/route.ts` | Address of each place, where closing leads, and the history step for a move |
| `components/use-place.ts` (new) | Current place, kept in step with the browser history |
| `components/lineage.tsx` (new) | Home and section screens, the opening, moves between them |
| `components/node-box.tsx` (new) | One box: waiting, lit, parent |
| `components/lines.tsx` (new) | Measured lines and pulses |
| `components/page-view.tsx` (new) | One page over the graph: growth, focus, closing |
| `components/motion.tsx` | Timings, easing and `play()` |
| `components/Workspace.tsx`, `chrome.tsx`, `nav.tsx`, `ui.tsx`, `sections.tsx`, `about-md.tsx`, `use-dialog.ts` | Changed |
| `components/dag.tsx`, `mobile-lineage.tsx`, `boot.tsx`, `modal.tsx` | Deleted |
| `app/layout.tsx`, `app/globals.css` | First paint, graph layout |
| `tests/lib/*.test.mjs`, `tests/site/*.test.mjs` (new) | Tests |

**Hooks used by the tests and by the code itself:** `[data-graph]` the scrolling graph area; `[data-box="projects"]`, `[data-box="proj:0"]` a box, with `data-state="waiting"` or `"lit"`; `[data-lines] [data-line="projects"]` a line, with `data-lit` once lit; `[data-page="proj:0"]` an open page; `[data-pass]` the count.

**Running the site tests:** build, start the server on port 3100 in the background, then run the tests against it.

```bash
npx next build && npx next start -p 3100
```

```bash
CHROMIUM=/opt/pw-browsers/chromium npm run test:site
```

After any build, run `git checkout -- tsconfig.tsbuildinfo` before committing.

---

### Task 1: What boxes say, and what each move does to history

**Files:**
- Modify: `lib/types.ts`, `lib/data.ts`, `lib/graph.ts`, `lib/route.ts`, `package.json`
- Test: `tests/lib/load.mjs`, `tests/lib/route.test.mjs`, `tests/lib/content.test.mjs`

**Interfaces, produced:**

```ts
// lib/types.ts
export interface Fact { value: string; label: string }
// Experience gains: highlight: Fact & { column: string }   (column = the entry in `columns` it restates)
// GNode gains: detail: string; facts: Fact[]; models?: number

// lib/data.ts
export const HEADLINES: Fact[];

// lib/graph.ts
export function roleFacts(e: Experience): Fact[];
export function pageTitle(id: ModalId): string;
export function pageContext(id: ModalId): string;
export function pageFacts(id: ModalId): Fact[];
export type NavKey = "experience" | "projects" | "about" | "contact";
export function modalNav(id: ModalId): NavKey;

// lib/route.ts
export type Step = "none" | "push" | "replace" | "back";
export interface Entry { place: Place; before: string[] }     // addresses of earlier steps, newest last
export function placeFor(modal: ModalId, from: ViewId): Place; // contact keeps `from`; the rest go to the section with their box
export function closeOf(place: Place): Place;                  // page → its section, section → home, home → home
export function boxOf(modal: ModalId): ModalId | null;         // "skill:3" → "skills", "contact" → null
export function stepFor(entry: Entry, next: Place): { step: Step; entry: Entry };
```

- [ ] **Step 1: Test loader and scripts.** `tests/lib/load.mjs` exports `load(path: string)`, which transpiles a `lib/*.ts` file and its relative imports with the installed `typescript` and returns its exports. `package.json` scripts: `"test": "node --test \"tests/lib/*.test.mjs\""`, `"test:site": "node --test \"tests/site/*.test.mjs\""`.

- [ ] **Step 2: Failing tests for history** in `route.test.mjs`:

```js
const at = (hash, before = []) => ({ place: fromHash(hash), before });

test("opening adds a step", () => {
  assert.equal(stepFor(at(""), fromHash("#projects")).step, "push");
  assert.equal(stepFor(at("#projects", [""]), fromHash("#projects/ragnaroq")).step, "push");
  assert.equal(stepFor(at("#projects/ragnaroq", ["", "#projects"]), fromHash("#projects/medi-vu")).step, "push");
});
test("closing goes back when the step before is where it lands", () => {
  const r = stepFor(at("#projects/ragnaroq", ["", "#projects"]), fromHash("#projects"));
  assert.equal(r.step, "back");
  assert.deepEqual(r.entry.before, [""]);
});
test("closing replaces the step otherwise", () => {
  const r = stepFor(at("#projects/ragnaroq", ["", "#experience"]), fromHash("#projects"));
  assert.equal(r.step, "replace");
  assert.deepEqual(r.entry.before, ["", "#experience"]);
  assert.equal(stepFor(at("#projects/ragnaroq"), fromHash("#projects")).step, "replace");
});
test("staying put does nothing", () => assert.equal(stepFor(at("#about"), fromHash("#about")).step, "none"));
test("pages belong to the section with their box", () => {
  assert.equal(fromHash("#readme").view, "about");
  assert.equal(placeFor("proj:0", "experience").view, "projects");
  assert.equal(placeFor("contact", "projects").view, "projects");
  assert.equal(fromHash("#contact").view, "overview");
  assert.equal(boxOf("skill:3"), "skills");
  assert.equal(boxOf("contact"), null);
});
test("every address survives a round trip", () => { /* for each modal in TREE and each view: toHash(fromHash(h)) === h */ });
test("an unknown address is home", () => assert.deepEqual(fromHash("#projects/wildfire"), { view: "overview", modal: null }));
```

- [ ] **Step 3: Failing tests for content** in `content.test.mjs`:

```js
test("boxes come in reading order", () => assert.deepEqual(MAINS.map((m) => m.id), ["experience", "projects", "about"]));
test("home facts", () => {
  const live = PROJECTS.filter((p) => p.links?.some((l) => l.kind === "live")).length;   // counted, so adding content never breaks this
  assert.deepEqual(MAINS.map((m) => m.facts.map((f) => f.value)),
    [["5+ years", "$650K", "1.2 TB"], [String(PROJECTS.length), String(live)], ["M.S.", String(CERTIFICATES.length)]]);
  assert.deepEqual(MAINS.map((m) => m.facts.map((f) => f.label)), [
    ["building pipelines", "saved a year", "moved a day"],
    ["case studies", "live to try"],
    ["Big Data Analytics", "certificates & awards"],
  ]);
});
test("box model counts add up to the build total", () => assert.equal(MAINS.reduce((n, m) => n + m.models, 0), BUILD.pass));
test("each role's highlight restates one of its columns", () => {
  for (const e of EXPERIENCE) {
    const col = e.columns.find((c) => c.label === e.highlight.column);
    for (const n of e.highlight.value.match(/[\d.]+/g)) assert.ok(col.value.includes(n), e.file);
  }
});
test("highlights", () => assert.deepEqual(EXPERIENCE.map((e) => [e.highlight.value, e.highlight.label]), [
  ["3.8s → 1.7s", "p95 latency"], ["1.2 TB/day", "ingestion volume"],
  ["$650K/year", "operating savings"], ["-80%", "regulatory reporting timelines"],
]));
test("about has five items", () => {
  assert.deepEqual(SUB.about.children.map((c) => c.title), ["About me", "Education", "Skills", "Certificates & awards", "Photography"]);
  assert.deepEqual(SUB.about.children.map((c) => c.facts.length), [0, 1, 1, 1, 1]);
});
```

- [ ] **Step 4: Run `npm test`.** Expected: FAIL, `stepFor is not a function` and wrong box order.

- [ ] **Step 5: Implement.** Details the tests leave open:
  - Box lines: Experience "TresVista, LTIMindtree and SDSU LINC Lab"; Projects: the first three names, then " and more"; About "Education, skills and certificates". Item lines and numbers as in the spec's tables; for a role the line is `role · client: X`, and its title is `company`.
  - `models`: the number of roles, the number of projects, and About the rest of `BUILD.pass`.
  - `roleFacts`: the highlight, then at most three other columns whose value is under 22 characters and does not end with its own label. Underscores become spaces, and `aum` becomes `AUM`.
  - `pageContext`: the box's line, except a role (adds ` · span`), about (the tagline), a skill domain (`N tools`) and contact (its present introduction).
  - `pageFacts`: a project's `metrics`, `roleFacts`, or the box's facts; none for contact and skill domains.
  - Keep the old `GNode` fields until Task 4 deletes their last user.

- [ ] **Step 6: Run `npm test` and `npx tsc --noEmit`.** Expected: all pass, no output from `tsc`.

- [ ] **Step 7: Commit** `Describe boxes, pages and history steps in lib`.

### Task 2: Page contents without the code decoration

**Files:**
- Modify: `components/ui.tsx`, `components/sections.tsx`, `components/about-md.tsx`, `components/motion.tsx`
- Test: `tests/site/open.mjs`, `tests/site/pages.test.mjs`

**Interfaces:**
- Consumes: `pageTitle`, `pageContext`, `pageFacts` (Task 1).
- Produces:

```ts
// components/ui.tsx: replaces SectionShell and CodeBlock
export function PageShell(props: { id: ModalId; accent: AccentKey; links?: ExternalLink[]; children: ReactNode }): JSX.Element;
export function Details(props: { rows: { label: string; value: string }[] }): JSX.Element;
// components/sections.tsx: replaces ModalBody; `Section` stays until Task 4
export function PageBody(props: { id: ModalId; accent: string }): JSX.Element | null;
```

```js
// tests/site/open.mjs
export const URL;                                  // SITE_URL or http://localhost:3100/
export async function launch();                    // chromium, using CHROMIUM when set
export async function open(browser, { w = 1440, h = 900, hash = "", touch = false, reduce = false, played = true, theme, blockScripts = false });
// → page with page.errors: string[]; `played` marks the opening as already seen
```

- [ ] **Step 1: Failing test** `pages.test.mjs`. For every page in `TREE`, at 1440 and 390 px:

```js
test(`${hash} keeps every fact`, async () => {
  const text = await body(page);                       // innerText of the page region
  for (const s of factsFor(id)) assert.ok(text.includes(s), s);
  assert.doesNotMatch(text, /COMPILED|\{\{|select |depends_on|models \//);
  assert.deepEqual(page.errors, []);
});
```

`factsFor(id)` collects from `lib/data.ts`: every string of the project or role, including `tenure`, `product`, `domain` and both halves of each `columns` entry; coursework; certificate titles, issuers and dates; `readme.summary`, `glance` and `stack`. A second test asserts that every `href` in the data is present on its page, including certificate links and the Instagram link.

- [ ] **Step 2: Run it against a fresh build.** Expected: FAIL on `COMPILED`.

- [ ] **Step 3: Implement.** `PageShell` renders: title (`h1`, `data-title`, 600 weight, `clamp(28px, 3.6vw, 42px)`), context line, fact strip with the first value in the accent colour, children, tools, links. Section headings inside a page are `h2`, in the sans face. Role pages end with a "Details" table: tenure, product, domain, then every column with its label as written. `GallerySection` loses its `preview` prop. Remove the blur from `revealUp`, and remove `revealLeft`, `spring` and `EASE_IN_OUT` when unused.

- [ ] **Step 4: Run the tests again.** Expected: PASS. Look at the RAGnaroq, TresVista, Education and Contact pages in both themes.

- [ ] **Step 5: Commit** `Show page contents without the compiled-code frame`.

### Task 3: Pages fill the graph area, and the history works

**Files:**
- Create: `components/use-place.ts`, `components/page-view.tsx`
- Modify: `components/Workspace.tsx`, `components/nav.tsx`, `components/use-dialog.ts`
- Delete: `components/modal.tsx`
- Test: `tests/site/navigation.test.mjs`

**Interfaces:**
- Consumes: `stepFor`, `placeFor`, `closeOf`, `boxOf`, `PageBody`.
- Produces:

```ts
export function usePlace(): { place: Place; ready: boolean; go: (next: Place) => void };
export default function PageView(props: { place: Place; accent: string; onClose: () => void }): JSX.Element;
```

- [ ] **Step 1: Failing tests** in `navigation.test.mjs`. `where(p)` returns the address and the open `data-page`.

```js
test("opened from another section, closed, then back", …);
  // #experience → file list ragnaroq.sql → close → "#projects" → back → "#experience"
test("page to page, then back", …);            // ragnaroq → medi-vu → back shows ragnaroq
test("back closes a page and forward reopens it", …);
test("a shared link closes to its section and adds no step", …); // history.length is unchanged by closing
test("contact closes to where it was opened", …);
test("contact still closes to Projects after a reload", …);
test("escape twice at once ends at home", …);  // #projects/ragnaroq reached by clicking; two presses with no wait → address "" and no [data-page]
test("escape with the console open closes only the console", …);
test("the file list and navigation work while a page is open", …);
test("focus enters the page and returns to its box", …);
test("Tab never reaches the graph behind a page", …);  // 40 presses; activeElement is never inside [data-graph]
test("enter on a jump result puts focus in the page", …);
test("the main navigation has experience, projects, about, contact and the résumé", …);
test("an unknown address shows home", …);
```

- [ ] **Step 2: Run them.** Expected: FAIL (`[data-page]` does not exist).

- [ ] **Step 3: Implement `usePlace`.** Store an `Entry` in `history.state` next to Next's own fields. On load, use the stored entry when its address equals the current one, otherwise `fromHash`. `history.back()` finishes later, so while one is under way `go` updates the screen at once and remembers the wanted place. When `popstate` arrives and the place it brings is not the wanted one, apply `stepFor` from the entry that arrived.

- [ ] **Step 4: Implement `PageView`** as a labelled `section` (`data-page`, `tabIndex={-1}`, its own scrolling) that covers `[data-graph]` inside `main`, with a sticky bar holding `modalLabel` and a close button. It appears and disappears with a 180 ms fade for now. While it is open the graph is `inert`. Focus moves in as the page appears. On closing, focus goes to `[data-box=boxOf(modal)]`, or for Contact to the control that opened it, and otherwise to the first control in the graph. `useDialog` must not pull focus back when it has already moved into a page.

- [ ] **Step 5: Shorten the navigation** to experience, projects, about, contact and the résumé button. `about` opens the About section.

- [ ] **Step 6: Run `npm test` and the site tests.** Expected: PASS. Phones still use the old layout, so these tests run at 1440 px until Task 4.

- [ ] **Step 7: Commit** `Open pages in the graph area and make back predictable`.

### Task 4: One layout for every width

**Files:**
- Create: `components/lineage.tsx`, `components/node-box.tsx`, `components/lines.tsx`
- Modify: `components/Workspace.tsx`, `components/chrome.tsx`, `app/globals.css`, `app/layout.tsx`, `lib/types.ts`, `lib/graph.ts`
- Delete: `components/dag.tsx`, `components/mobile-lineage.tsx`, `components/boot.tsx`
- Test: `tests/site/layout.test.mjs`; run `navigation.test.mjs` at 390 px as well

**Interfaces:**
- Consumes: `MAINS`, `SUB`, `usePlace`, `PageView`.
- Produces:

```ts
export default function Lineage(props: { place: Place; ready: boolean; onGo: (next: Place) => void; onPassed: (n: number) => void }): JSX.Element;
export function NodeBox(props: { node: GNode; id: string; role: "main" | "item" | "parent"; state: "waiting" | "lit"; onOpen: () => void }): JSX.Element;
export interface LinesHandle { pulse(id: string, light: boolean): Promise<void>; light(ids: string[] | "all"): void }
export const Lines: ForwardRefExoticComponent<{ root: RefObject<HTMLElement | null>; ids: string[] } & RefAttributes<LinesHandle>>;
```

- [ ] **Step 1: Failing tests** in `layout.test.mjs`:

```js
for (const [w, h] of [[320, 700], [390, 844], [768, 1024], [1024, 768], [1280, 600], [1440, 900], [1920, 1080]])
  for (const hash of ["", "#experience", "#projects", "#about"])
    test(`${w}x${h} ${hash || "home"} fits`, …);
      // no sideways scroll in the document or [data-graph]; every [data-box] and the résumé button
      // can be scrolled fully into view; no two boxes overlap; each line ends within 1 px of its box's edge
test("name and role are readable before any script runs", …);
  // blockScripts at 1440 and 390: h1 and "Data Engineer & AI Engineer" visible, all six headline numbers unclipped after 3 s
test("nothing jumps when the scripts arrive", …);  // the h1 and each box keep their position within 1 px
test("two columns from 720 px of graph width", …); // 1024 window: boxes beside the name; widen the file list by 40 px: boxes below it
test("file list from 1024 px, top bar below it", …);
test("phones have 44 px targets, desktop has 24 px", …);
test("no text under 11 px", …);
test("open to work shows under the role below 1024 px", …);
test("a shared link never flashes the home screen", …);
```

- [ ] **Step 2: Run them.** Expected: FAIL.

- [ ] **Step 3: Layout.** The shell is `100dvh` minus the page padding at every width; `main` holds `[data-graph]` and `PageView`. `[data-graph]` is a CSS size container, so the one- or two-column choice is `@container (min-width: 720px)` in `globals.css`, not script. Both sets of bars are rendered, and CSS shows the right one at 1024 px. The label on the phone top bar becomes a button that goes home. Home has the name (`h1`, `clamp(38px, 4.6vw, 60px)`), role, tagline and the buttons Download résumé, Email me, LinkedIn and GitHub.

- [ ] **Step 4: Lines.** Read box positions from layout offsets, not from on-screen rectangles, so an animation in progress cannot distort them. Measure again on a `ResizeObserver` callback and after fonts load. Two columns: elbow from the end of the name, or from the parent's edge. One column: down the left edge, with a branch to each box.

- [ ] **Step 5: First paint.** The inline script in `app/layout.tsx` sets `data-first="elsewhere"` on `<html>` when there is an address after `#`. CSS hides `[data-graph]` under it, with a CSS rule that shows it again after 2.5 s. `usePlace` removes the attribute when `ready`. Delete the `booted` key and the `.shell:not([data-ready])` rule.

- [ ] **Step 6: Remove** the three old components, `Section`, `MOBILE_ORDER`, the scroll-to-section code, and `kind`, `label`, `sub`, `body` and `NodeKind`.

- [ ] **Step 7: Run all tests, and look at every screen** at 390, 1024 and 1440 px in both themes. Expected: PASS.

- [ ] **Step 8: Commit** `Use one layout for phones and desktops`.

### Task 5: The opening

**Files:**
- Modify: `components/lineage.tsx`, `components/node-box.tsx`, `components/lines.tsx`, `components/motion.tsx`, `components/chrome.tsx`, `components/ui.tsx`, `app/layout.tsx`, `app/globals.css`
- Test: `tests/site/opening.test.mjs`

**Interfaces, produced** in `components/motion.tsx` (seconds, starting values from the demo):

```ts
export const OPENING = { lead: 0.26, gap: 0.19, fill: 0.52 };
export const SECTION = { lead: 0.23, gap: 0.045, fill: 0.3, move: 0.46 };
export const PAGE = { open: 0.52, close: 0.38, fade: 0.18 };
export const pulseTime = (px: number) => Math.max(0.24, px / 1150);
/** The one way to start a scripted animation. With reduced motion it does nothing and resolves at once. */
export function play(el: Element, keyframes: DOMKeyframesDefinition, options: AnimationOptions): { finished: Promise<void>; stop(): void };
```

- [ ] **Step 1: Failing tests** in `opening.test.mjs`, all with `played: false`:

```js
test("boxes wait, then all light within 2.5 s", …);      // waiting at first; order experience, projects, about; [data-pass] 0 → BUILD.pass
test("numbers can be read by screen readers throughout", …); // accessibility tree has "$650K" while waiting
test("a click finishes it and still does its job", …);   // click Projects at 300 ms → "#projects"
test("a first tap opens the box on a phone", …);
test("a key or a scroll finishes it", …);                // every box lit within 100 ms, count complete
test("it plays once per session", …);                    // reload → lit from the first frame
test("a shared link does not use it up", …);             // #projects then a fresh load of / in the same session → waiting
test("home reached from a shared link is already finished", …);
test("reduced motion shows the finished screen", …);
test("scripts blocked: finished within 3 s", …);
test("scripts late by 3 s: no second hiding", …);        // numbers never go from shown to hidden
test("nothing moves afterwards", …);                     // 4 s after load, document.getAnimations() is empty, also on #contact
```

- [ ] **Step 2: Run them.** Expected: FAIL.

- [ ] **Step 3: First paint.** The inline script sets `data-first="opening"` when there is no address, no reduced motion and no `opened` key in `sessionStorage`. CSS under it hides the numbers by clipping, makes the dots hollow, dims the titles and hides `[data-pass]`, and undoes all of it after 2.5 s. When `Lineage` mounts it takes over the waiting state before paint and removes the attribute. It skips the opening when more than 2.4 s have passed since navigation started. The `opened` key is written when the opening starts.

- [ ] **Step 4: The sequence.** After `lead`, one pulse per line, `gap` apart. When a pulse arrives: the outline is uncovered outward from the line's end, a wash at 16% crosses the box, the dot fills, and the numbers are uncovered from left to right 90 ms apart. `onPassed` gets the running total of `models`. A pulse is a soft wide stroke and a crisp narrow one, with no blur. `pointerdown`, `keydown`, `wheel` and `touchmove` finish everything at once without cancelling the event.

- [ ] **Step 5: Stop every loop.** Remove the `statuspulse` animation and its three uses.

- [ ] **Step 6: Run all tests.** Expected: PASS.

- [ ] **Step 7: Commit** `Light up the boxes when the site opens`.

### Task 6: Movement between screens

**Files:**
- Modify: `components/lineage.tsx`, `components/node-box.tsx`, `components/lines.tsx`, `components/page-view.tsx`
- Test: `tests/site/motion.test.mjs`

- [ ] **Step 1: Failing tests** in `motion.test.mjs`. `sample(p, selector, ms)` records the on-screen rectangle on every frame.

```js
test("the chosen box travels to become the parent", …);  // first frame within 4 px of its old place, no jump over 25% of the distance in one frame
test("the name shrinks into the corner and stays readable", …);
test("a section's items are all lit within 1.2 s", …);
test("a page grows from its box", …);                    // the first visible area is within 4 px of the box; full size by 700 ms
test("the title travels", …);                            // starts within 4 px of the title in the box
test("closing shrinks back into the box and is quicker than opening", …);
test("closing scrolls its box into view first", …);
test("opened from elsewhere it fades instead", …);
test("page to page cross-fades", …);
test("escape 80 ms into opening leaves nothing behind", …); // no [data-page], focus on the box, address "#projects"
test("escape twice while a page opens ends at home", …);
test("resize while a page is open, then close", …);      // 1440 → 900 and 390 → 844 wide: shrinks into the new place, lines touch boxes
test("ten fast clicks across sections settle correctly", …); // right boxes, all lit, no errors, no leftovers
test("pointing at a box sends one pulse and does not move it", …); // also on keyboard focus; none while the pointer rests after a move
test("reduced motion: no position changes, at most a fade", …);
test("no width, height or blur is animated", …);         // inspect the keyframes of document.getAnimations() during each move
```

- [ ] **Step 2: Run them.** Expected: FAIL.

- [ ] **Step 3: Between sections.** Use framer-motion shared layout for the box that becomes the parent and for the name and role, with text kept from stretching. Boxes that leave fade in 150 ms. New items appear, then fill using `SECTION`. A box under a resting pointer shows no highlight until the pointer moves, but it can always be clicked.

- [ ] **Step 4: Page growth.** `PageView` grows when the box named by `boxOf` is on screen in the section that was already showing, and fades otherwise. Growth is a `clip-path` inset from the box's rectangle to the full area, with the outline drawn as four thin bars that move and scale. The title moves and scales from the box's title when the two texts match. Page content fades in after 170 ms. Closing starts from wherever the opening had got to.

- [ ] **Step 5: Run all tests.** Expected: PASS.

- [ ] **Step 6: Commit** `Grow pages from their boxes and carry the graph between sections`.

### Task 7: Design rules, README and the full check

**Files:**
- Modify: `DESIGN.md`, `README.md`
- Outside the repository: accessibility and motion checks in the scratch folder

- [ ] **Step 1: Rewrite the parts of `DESIGN.md` the spec names:** the overview, the Headline style, the Compiled-Fact Rule, the lineage graph and code block components, and the two "Do" rules on quiet motion and compiled source. Correct other lines that no longer hold: dialogs, scrim use, the 2 px lift on boxes, and the navigation style.

- [ ] **Step 2: Update `README.md`:** Navigation, Layout map, `highlight` and `HEADLINES` under "Where to edit content", and how to run the tests.

- [ ] **Step 3: Accessibility.** Run axe on every screen in both themes at 390 and 1440 px, with the copy already in the scratch folder. Expected: no violations.

- [ ] **Step 4: Size.** Run `npx next build`. Expected: first load of `/` at or below 169 kB.

- [ ] **Step 5: Motion.** Record the opening, a section change, and a page opening and closing, in normal and reduced motion. Have the motion reviewer judge the recordings, then fix what it finds.

- [ ] **Step 6: Run everything one last time:** `npm test`, `npx tsc --noEmit`, `npm run test:site`, and Ask AI's error messages. Expected: PASS.

- [ ] **Step 7: Commit** `Bring the design rules and README in line`, and push the branch.
