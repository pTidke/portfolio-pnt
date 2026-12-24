---
name: Prajwal Tidke — Portfolio
description: A data-engineering portfolio drawn as a lineage graph inside an editor window. The graph shows what there is, how it connects, and the numbers that prove it.
colors:
  # Surfaces (dark theme = canonical; light values live in §2 + sidecar)
  base: "#06090f"
  window: "#0a0f1c"
  panel: "#0a1120"
  chrome: "#0c1322"
  code: "#070c16"
  card: "#0b1322"
  inset: "#0c1626"
  active: "#13203a"
  # Lines / dividers
  line: "#1c2740"
  line-soft: "#131c2e"
  line-mid: "#243049"
  # Ink ramp (brightest → faintest)
  ink-bright: "#f1f5fb"
  ink: "#e6ecf5"
  ink-soft: "#d4ddea"
  ink-dim: "#b8c4d6"
  ink-muted: "#9fb0c9"
  ink-faint: "#8a97ad"
  ink-ghost: "#7e8ba6"
  ink-low: "#7c89a5"
  ink-lower: "#7b88a4"
  # Accents — layer-coded semantics, vivid on dark
  lineage-blue: "#5b9dff"
  staging-teal: "#2dd4bf"
  mart-amber: "#fbbf24"
  exposure-green: "#4ade80"
  # Fixed signals (theme-independent)
  on-accent: "#04101f"
  light-red: "#ff5f57"
  light-yellow: "#febc2e"
  light-green: "#28c840"
typography:
  display:
    fontFamily: "var(--font-plex), 'IBM Plex Sans', system-ui, sans-serif"
    fontSize: "clamp(36px, 5.1cqw, 60px)"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "var(--font-plex), 'IBM Plex Sans', system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "normal"
  title:
    fontFamily: "var(--font-plex), 'IBM Plex Sans', system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "normal"
  body:
    fontFamily: "var(--font-plex), 'IBM Plex Sans', system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "normal"
  label:
    fontFamily: "var(--font-jetbrains), 'JetBrains Mono', ui-monospace, monospace"
    fontSize: "11px"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "1.5px"
  figure:
    fontFamily: "var(--font-plex), 'IBM Plex Sans', system-ui, sans-serif"
    fontSize: "clamp(22px, 2.6vw, 30px)"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "normal"
rounded:
  sharp: "0px"
  dot: "9999px"
spacing:
  xs: "6px"
  sm: "10px"
  md: "16px"
  lg: "24px"
  xl: "28px"
components:
  button-primary:
    backgroundColor: "{colors.lineage-blue}"
    textColor: "{colors.on-accent}"
    typography: "{typography.label}"
    rounded: "{rounded.sharp}"
    padding: "8px 16px"
  button-ghost:
    backgroundColor: "{colors.window}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.label}"
    rounded: "{rounded.sharp}"
    padding: "5px 11px"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink-dim}"
    rounded: "{rounded.sharp}"
    padding: "15px 17px"
  tag:
    backgroundColor: "{colors.chrome}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.label}"
    rounded: "{rounded.sharp}"
    padding: "5px 11px"
  input-search:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.sharp}"
    padding: "10px 12px"
  nav-link-active:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.sharp}"
    padding: "5px 10px"
---

# Design System: Prajwal Tidke — Portfolio

## 1. Overview

**Creative North Star: "The graph tells the story"**

The site is a lineage graph inside an editor window. On the home screen the name is the source, and three boxes hang from it: Experience, Projects and About. Data runs down the lines, and each box fills with its numbers as the data reaches it. Choosing a box makes it the parent of its own section. Choosing an item there opens a page that grows out of its box. Every screen answers the same three questions in the same places: what is this, where did it come from, and what is the number that proves it.

The window around the graph (title bar, file list, breadcrumb, build line, Ask AI bar) says "data engineer" once, quietly, so the content doesn't have to. Headlines are results in plain words. No code stands in front of a fact.

The voice is minimal, calm and editorial, and confident through restraint. Whitespace, a disciplined mono/sans split and a single structural accent (Lineage Blue) carry the identity. The other accents name a kind of content and are never decoration. It ships dark by default and light by choice, and both themes clear WCAG AA on their own.

This system explicitly rejects: **busy, dashboard-y density** (the metaphor must not become an actual cluttered dashboard); **neon dark-mode theatrics** (no gamer-RGB glow, no cyber gradients, no "hacker terminal" costume); and **the generic SaaS-template / bootcamp portfolio** (no stock hero gradients, no identical card grids, no eyebrow above every section).

**Key Characteristics:**
- Sharp corners everywhere: `border-radius: 0` is enforced globally, and only dots are round.
- Dual-theme by CSS variable: every surface and ink colour is a `--c-*` token, and nothing is raw hex.
- Mono for the machine, sans for the human: JetBrains Mono carries paths, file names and build output; IBM Plex Sans carries names, headings, numbers and prose.
- One structural accent (Lineage Blue) plus three that name a kind of content (teal, amber, green).
- One memorable moment, the opening. After it, motion only shows where something came from or went.

## 2. Colors

A dim, near-black slate field on dark; a cool, near-white paper on light. In both, color is rationed: surfaces and ink are quiet, and saturated accent appears only where it carries meaning.

Every color is defined twice — a dark value (canonical, in the frontmatter) and a light value — behind a `--c-*` CSS variable that flips on `html[data-theme="light"]`. Light values are given below in brackets.

### Primary
- **Lineage Blue** (`#5b9dff` dark / `#1a56db` light): The one structural accent. It marks the lines of the graph and the pulses on them, the nav underline, the file-list selection, focus rings, and the résumé button. When something is *the current focus* or *the path between facts*, it is Lineage Blue. The text form darkens on light so labels clear AA; the fill/edge form stays vivid in both.

### Secondary — Kinds of Content
These are not decoration. Each names a kind of content and is used only for it.
- **Staging Teal** (`#2dd4bf` / `#0f766e`): experience and skills.
- **Mart Amber** (`#fbbf24` / `#92610a`): projects, certificates and their numbers.
- **Exposure Green** (`#4ade80` / `#177a3a`): contact and live status, such as the open-to-work line and `PASS=22`.
- About, education and photos have no accent of their own and use Lineage Blue.

### Neutral
- **Field Black** (`base #06090f` / `#eef1f7`): the page behind the window, dusted with a faint radial dot-grid (`--c-grid`).
- **Window / Panel / Chrome / Code / Card / Inset** (`#0a0f1c…#0c1626` / `#ffffff…#f0f4fa`): the layered editor surfaces — window shell, side panels, title chrome and graph boxes, the bars and fields of Ask AI, content cards, photo placeholders. They step in close lightness; the hierarchy is read by hairline, not by heavy contrast.
- **Line ramp** (`line #1c2740`, `line-mid #243049`, `line-soft` / `#d3dbe8…`): hairline borders and dividers. `line-mid` is the interactive/stronger edge; `line-soft` the faintest section rule.
- **Ink ramp** (`ink-bright #f1f5fb` → `ink-lower #7b88a4` / `#0b1220` → `#5e6983`): nine steps from headline ink to quiet scaffolding. `ink`/`ink-soft`/`ink-dim` carry content; `ink-muted` carries secondary metadata; `ink-low`/`ink-lower` carry labels and stamps. Every step clears 4.5:1 on every surface, because even the quietest ones carry words.

### Fixed Signals
- **On-Accent** (`#04101f`): dark navy text sat on any vivid accent fill (buttons, active palette tabs). Theme-independent — it reads on the bright accent in both modes.
- **Window Lights** (`#ff5f57`, `#febc2e`, `#28c840`): the macOS traffic-light dots. Universal; never themed.

### Named Rules
**The Lineage Blue Rule.** Blue is structural, not decorative. It means *active / focused / on the path*. The other accents name a kind of content: never reach for teal or amber to "add color", only when the thing belongs to that kind.

**The Dual-Surface Rule.** No raw hex in components. Every surface/ink color is a `--c-*` variable or a Tailwind token that resolves to one, and both themes must independently clear AA — body ≥4.5:1, large ≥3:1. A value that only passes on dark is a bug, not a style.

**The Rationed-Accent Rule.** Accent text must clear contrast on its own surface. Bright accents are for *fills, dots, borders, and edges* (contrast-exempt); accent *text, numbers, and the status pill* use the darkened `--c-accent-*` text variant. If you're typing an accent hex into a component, you're doing it wrong.

## 3. Typography

**Display / Body Font:** IBM Plex Sans (`var(--font-plex)`, with system-ui fallback) — weights 400 / 500 / 600.
**Label / Code Font:** JetBrains Mono (`var(--font-jetbrains)`, with ui-monospace fallback) — weights 400 / 500 / 700.

**Character:** A clean humanist sans for everything a person reads, paired on a hard contrast axis with a developer-grade mono for everything a machine emits. The two never blur. Plex carries warmth and authority in the names and prose; JetBrains carries the machine: paths, file names, the build line, buttons and small labels.

### Hierarchy
- **Display** (Plex 600, 36–60px, line-height 1.1, letter-spacing −0.02em): the name on the home screen. Its size follows the width of the graph's own area, not the window's.
- **Headline** (Plex 600, 28–42px, line-height 1.1): the title of a page. In a section the name shrinks to 22px and the section's own box carries the title.
- **Figure** (Plex 600, 22–30px on a page, 17–22px on a box): a result, always with its label under it in 12–13px `ink-muted`. The first number of a page takes the page's accent.
- **Title** (Plex 600, 15–20px, 1.3): the name of a box, a card or a block of text.
- **Fields** (JetBrains/Plex 400, 16px on phones, 13px from 640px): text inputs. Phones zoom the page on anything smaller.
- **Body** (Plex 400, 14.5–16px, ~1.6): prose, held to 65–75 characters a line.
- **Label** (JetBrains 500, 11px and never smaller): the quiet mono voice: `EXPLORER · portfolio`, breadcrumbs, file names, tags, `open →`.

### Named Rules
**The Mono-for-Machine Rule.** JetBrains Mono is reserved for what a machine would emit: file names, paths, build output, and the short labels on buttons and tags. IBM Plex Sans is reserved for what a person reads: names, headings, numbers, prose. Never set body prose in mono "for the dev look," and never set a path in sans.

**The Result-First Rule.** A headline is a result in plain words, and its number has a label a stranger understands. No code, model name or stamp comes before it. The proof is the detail underneath, one step away. A number that needs its context to be honest ("on synthetic scans") carries that context in the same view.

## 4. Elevation

A hybrid system. The structural hierarchy is **tonal and hairline** — surfaces step in close lightness and are separated by 1px `line` borders, not shadows. Shadows are reserved for things that genuinely *float above the page*: the window shell and the jump and Ask AI panel. Pages are not floating: they fill the graph's area and have no shadow. All shadow and scrim values are theme variables, so depth is rendered correctly on both surfaces rather than casting black onto pale paper.

### Shadow Vocabulary
- **Window** (`--shadow-window`: `0 28px 90px rgba(0,0,0,.6)` dark / `0 20px 60px rgba(15,23,42,.14)` light): the desktop app window lifting off the dot-grid.
- **Pop** (`--shadow-pop`: `0 30px 90px rgba(0,0,0,.7)` / `0 24px 70px rgba(15,23,42,.20)`): the jump and Ask AI panel.
- **Scrim** (`--c-scrim`: `rgba(3,6,12,.74)` / `rgba(15,23,42,.32)`) + a 3–4px backdrop blur behind that panel, and nowhere else. The blur is fixed and never animates.

### Named Rules
**The Sharp-Edge Rule.** `border-radius` is `0` on every box. The Tailwind radius scale is hard-zeroed so stray `rounded-*` utilities are no-ops. The *only* round things are dots and the window traffic-lights (opt-in via `.dot`, 9999px). A rounded card is a regression.

**The Theme-Tuned Shadow Rule.** Never cast a black shadow on the light surface. Shadows are `--shadow-*` variables — deep black on dark, soft slate-tinted and lower-opacity on light. If a light-mode surface looks muddy underneath, the shadow token is wrong.

## 5. Components

Precise and restrained. Everything is sharp-cornered and hairline-bordered, and quiet at rest, with one accent at a time. Buttons, cards and tags lift 2px when pointed at. Graph boxes never move, because lines are attached to them. No element shouts.

### Buttons
- **Shape:** sharp (`0px`).
- **Primary** (the résumé): Lineage Blue fill, On-Accent (`#04101f`) text, JetBrains 500 bold, `8px 16px`. The one filled element on a surface.
- **Ghost** (`jump to file`, theme, `Email me`): transparent on `line-mid` hairline border, `ink-muted` text, mono; text brightens to `ink` on hover.
- **Hover / Focus:** `translateY(-2px)`; `scale(0.97)` on tap. 150–180ms, ease-out.

### Chips / Tags
- **Style:** `line-mid` hairline border, mono, `ink-muted` on a `chrome` fill.
- **State:** hover lifts 2px and shifts border to `line-hover` with text to `ink-soft`.

### Cards / Containers
- **Corner Style:** sharp (`0px`).
- **Background:** `card`; graph boxes use `chrome` on a `line-mid` border.
- **Shadow Strategy:** none at rest — separated by `line` hairline. (See Elevation.)
- **Border:** 1px `line`. A box that is the parent, or is pointed at, takes a *full* border in its accent, never a side-stripe.
- **Internal Padding:** `15px 17px` typical.

### Inputs / Fields
- **Style:** `line-mid` hairline on `card` (or bare transparent in the palette), mono, `ink` text, sharp.
- **Focus:** a 2px Lineage Blue ring on every control. The exceptions are the jump filter, where the lit row above the field shows where you are, and an open page, which takes focus as a whole.
- **Placeholder:** `ink-low` — kept legible, never decorative-faint.

### Navigation
- A breadcrumb (`src.prajwal / projects / ragnaroq.sql`) and four mono links: experience, projects, about, contact. The current one has a Lineage Blue underline that slides between them. Default `ink-ghost`, active `ink`.
- From 1024px of window width there is a file list on the left. Below that a top bar stays on screen (theme, `ask AI`, `menu`) with 44px targets, and an Ask AI bar at the bottom.
- Every section and page has its own address (`#projects/ragnaroq`), kept in `lib/route.ts`. Back always returns to the place shown before.

### Signature: The Graph
- **Layout.** From 720px of its own width, the name or the section's box is on the left and the boxes are on the right, joined by lines that bend once. Narrower than that everything stacks and the line runs down the left edge. It is one layout, driven by a container query.
- **Boxes** are links, so they work before the scripts arrive and open in a new tab. `chrome` fill, `line-mid` border, an accent dot, a title, a line of detail and a number. Pointing at one turns its border to its accent and sends one pulse down its line. The box itself stays still.
- **Lines.** Dashed `line-hover` while waiting, solid `line-lit` once the data has passed, and a short Lineage Blue pulse on the way. No glow.
- **Waiting.** Before the data arrives a box is readable but quiet: hollow dot, muted title, and room kept for its numbers so that nothing shifts. Screen readers get the numbers at once.

### Signature: The Page
An item opens as a page that fills the graph's area: a bar with the file name and `close ×`, then the title, up to four figures, and the text in two columns when there is room for them. It is laid out from its own width. Leftover facts go in a plain "Details" table.

### Motion
All timings are in `components/motion.tsx`, and one easing (`cubic-bezier(0.22, 1, 0.36, 1)`) settles everything.
- **The opening** plays on a fresh load of the home screen, once per visit, and takes about two seconds. The name, role and buttons can be read and used from the first paint. Any key, click or scroll finishes it. It only starts if it can be done within three seconds: when the scripts take longer than one, the finished state is shown instead. In a background tab it waits until it is looked at.
- **Section:** the chosen box travels to become the parent and the items fill in, in about half a second. Going back is the reverse.
- **Page:** it grows out of its box while its title travels, then its content fades in. Closing is the reverse, and quicker. If the box is not in sight, the page fades in instead.
- **Interrupting** any of these carries on from where things are on screen.
- **What may move:** position, scale, opacity and clipping. Never width, height or blur. Nothing repeats.
- **Moving things that must match** (a page, its outline, its title) all move by sliding. Browsers can run clipping and sliding on different threads, and then they visibly come apart.
- **Reduced motion** shows the finished state, with at most a short fade.

## 6. Do's and Don'ts

### Do:
- **Do** keep `border-radius: 0` on every box. Round only dots and the window traffic-lights via `.dot`.
- **Do** route every color through a `--c-*` variable or Tailwind token, and verify both themes clear AA independently (body ≥4.5:1, large ≥3:1).
- **Do** reserve Lineage Blue for structure (active / lineage / focus) and use the teal/amber/green accents *only* for their kind of content.
- **Do** split type strictly: JetBrains Mono for machine output (paths, file names, build line, labels), IBM Plex Sans for what people read, numbers included.
- **Do** let motion explain: where a thing came from, or where it went. The opening is the one moment for show. Always ship a `prefers-reduced-motion` version.
- **Do** lead with the result and its number, in words a recruiter would use.

### Don't:
- **Don't** let the IDE metaphor become a **busy, dashboard-y** surface — cramped panels, competing data, viz-for-its-own-sake. Restraint is the brief.
- **Don't** reach for **neon dark-mode theatrics** — gamer-RGB glow, saturated cyber gradients, "hacker terminal" costume.
- **Don't** ship **generic SaaS-template / bootcamp-portfolio** moves — stock hero gradients, identical card grids, or a tiny uppercase eyebrow above every section.
- **Don't** make a visitor wait for an animation before they can read or click, and don't let one repeat.
- **Don't** put code, model names or build stamps in front of a fact.
- **Don't** use a `border-left`/`border-right` colored **side-stripe** to emphasize a card. Use a full border in its accent (as the section's own box does).
- **Don't** type an accent hex into a component, and **never** cast a black shadow on the light surface — both are token failures.
- **Don't** set body prose in mono or a file path in sans. The machine/human split is load-bearing.
