# The graph tells the story: design

Status: waiting for approval. The look and motion follow a throwaway demo that was approved on 24 December 2026. Measurements marked "from the demo" are starting values.

## Why

A recruiter gives the site a few seconds, often on a phone. Today the desktop home screen shows a name in a small box and never says "Data Engineer & AI Engineer". The one looping animation carries no information. The new home screen says who this is at once, then uses motion to show what the work produced.

**Success:** within two seconds a first-time visitor has read the name, the role and at least one real result, and knows what to open next.

## What a visitor sees

### Home

```
 src.prajwal / home                    experience  projects  about  contact  [resume.pdf]
 ─────────────────────────────────────────────────────────────────────────────
                                        ┌ ● Experience ─────────── open → ┐
                                   ┌────│ 5+ years   $650K      1.2 TB     │
                                   │    │ pipelines  saved/yr   moved/day  │
 Prajwal Tidke  ───────────────────┤    └──────────────────────────────────┘
 Data Engineer & AI Engineer       │    ┌ ● Projects ───────────── open → ┐
 I build the ingestion, …          ├────│ 7 case studies    4 live to try  │
 [Download résumé] [Email me]      │    └──────────────────────────────────┘
 [LinkedIn] [GitHub]               │    ┌ ● About ──────────────── open → ┐
                                   └────│ M.S. Big Data  15 certs & awards │
                                        └──────────────────────────────────┘
```

- The name and role are large, on the left, with no box around them. They are visible from the first paint and never animate in.
- Three boxes, in this order: Experience, Projects, About. Each has one line of plain text and its headline numbers.
- Countable numbers come from the content arrays. The three Experience numbers are written once, together, in `lib/data.ts`, with a comment naming the source of each: 5+ years (the About summary), $650K a year (LTIMindtree, Carrier Global) and 1.2 TB a day (TresVista, CPP Investments).
- "Live to try" counts projects that have a link of kind `live`.
- The file list, the Ask AI bar, the jump list and the theme button stay where they are on desktop.

### The opening

1. From the first paint the boxes show their titles and plain text, quietly, with hollow dots and room kept for the numbers.
2. A pulse leaves the name and runs along each line, about 0.2 s apart.
3. When a pulse arrives, the box outline draws outward from that point in the box's own colour, a faint wash crosses it, the dot fills, and the numbers are uncovered from left to right.
4. The `PASS` count climbs as each box finishes, ending on its usual total. It sits in the status bar on desktop and in the Ask AI bar at the bottom on phones.

It takes about two seconds in all, and everything can be clicked throughout.

- It plays only when the page loads on the home screen, once per browser session. Someone who arrives by a link to a specific place and goes home later sees the finished state. Such a visit does not use up the opening: a later fresh load of the home screen in that session still plays it.
- Any click, tap, key or scroll finishes it at once, and that click still does its job.
- It replaces the start-up log, which is removed.
- Afterwards the lines stay lit and still. Nothing on the page loops, so the pulsing dots on the status bar and on the Contact page's status pill, and the pulsing star on the Ask AI bar, also stop.

### Opening a section

The chosen box slides to the left and becomes the parent, the other two fade, and the name and role shrink into the top left corner, where they stay readable. The section's items appear on the right and fill in the same way, faster: about one second for all seven projects. Choosing the parent, the breadcrumb or Escape goes back.

Each item shows a title, a second line and one headline number:

- **Projects:** name; status, or the first three tools; the accented metric.
- **Experience:** employer; role and client; one result per role, as in the demo: 3.8s → 1.7s p95 latency (SDSU), 1.2 TB/day ingestion volume (TresVista), $650K/year operating savings (LTIMindtree, senior role), -80% regulatory reporting timelines (LTIMindtree, first role).
- **About:** five items, each in its existing colour from `lib/graph.ts`.

| Item | Second line | Headline number |
|---|---|---|
| About me | Summary, focus and links | none |
| Education | SDSU and IIITDM Jabalpur | 4.0 / 4.0 master's CGPA |
| Skills | the first three domain names | number of domains |
| Certificates & awards | Microsoft, Databricks, dbt Labs, DataCamp | number earned |
| Photography | Off the clock | number of photos |

### Opening an item

The box grows until it fills the graph area, and its title travels to become the page title. The content follows. Closing reverses this, faster, and the page shrinks back into its box. About 0.5 s to open and 0.4 s to close, from the demo.

- The page fills the graph area only. The navigation, file list and Ask AI bar stay visible and usable, so it is no longer a pop-up window over a blurred site.
- A page reads: file name bar with a close button, title, one line of context, headline numbers, text, tools, links. The SQL snippet, the `models / …` path line, the `depends_on` line and the `COMPILED` stamp go. The file name bar keeps the editor feel.
- Every existing kind of content becomes a page: projects, roles, skills (all, and one domain), education, certificates, photography, About me and Contact. No facts or wording are removed, apart from the code decoration named above.
- Facts that don't fit the headline numbers go in a plain "Details" table under the text. For a role that is its tenure, product, domain and every entry in `columns`, with the labels as they are written today. Coursework, credential links, "At a glance", core stack and the photo page's text and Instagram link keep their present form on their own pages.
- Opening something from the file list, jump list, navigation or a link, when its box is not on screen, shows the page with a short fade instead of growing.
- Going from one page straight to another cross-fades the content.

### Pointing at a box

Its border takes the box's colour and one pulse runs down its line. The box itself does not move. Keyboard focus does the same and also shows the focus ring.

### Phones

The same screens, arranged vertically: name, role, buttons, then the three boxes with the line running down the left edge.

**This replaces today's single long scrolling page.** Sections open by tapping, as in the demo, and the phone's back gesture closes them. The top bar with the theme button, `ask AI` and `menu` stays, and so does the Ask AI bar at the bottom. That bar doesn't say whether the owner is open to work, so "Open to work · Sunnyvale, CA" appears under the role on phones.

## Goals, non-goals, and what would make this a failure

**Goals:** the role readable at first paint on every screen size; one memorable moment; motion that always shows where something came from or went.

**Not in this work:** new content, new colours or fonts, sound, 3D, changes to the Ask AI service, the photo grid itself, or the page shown when scripts are off.

**Failure would be:** a visitor waiting for an animation before they can read or click; glow or neon; an animation that repeats until it annoys; a slower first load than today.

## Rules

- `DESIGN.md` still holds: square corners except dots, no raw hex colours in components, blue for lines and structure, both themes. These parts of it are rewritten to match this document: the overview (every section shown as compiled code), the Headline style, the Compiled-Fact Rule, the lineage graph and code block components, and the two "Do" rules on quiet motion and on compiled source.
- Text contrast at least 4.5:1, touch targets at least 44 px on phones and 24 px on desktop, no text under 11 px.
- With reduced motion switched on, every screen appears in its finished state with at most a short fade.
- The numbers are always present for screen readers, including during the opening.
- If the scripts load slowly or fail, the finished state appears within three seconds.
- Every existing address keeps working, including `#projects/ragnaroq`, `#skills/ai-systems` and `#readme`.
- Closing a page always lands on the section that holds its box, whichever way it was opened. `#readme` therefore closes to About. Contact has no box, so it closes to the section it was opened from, or to home when it was opened by a link.
- The browser's back button, and the phone's back gesture, return to the place shown before. Opening a section, opening a page, and going from one page to another each add one step. Closing a page never adds a step: it goes back when the step before is the section it lands on, and otherwise replaces the page's step. So opening RAGnaroq from Experience, closing it onto Projects and pressing back returns to Experience.
- Opening a page moves focus into it, and closing returns focus to its box. Content hidden behind a page cannot be reached with Tab.
- First-load script size stays at or below today's 169 kB, with no new dependency. Movement uses position, scale, opacity and clipping. Width and height are not animated, although the demo does this in two places, and nothing animates blur, so the present blurred reveal goes.
- Headings use weight 600, the heaviest the site loads. The demo's 700 is not carried over.

## Approaches considered

1. **Rebuild the graph and page pieces inside the existing React components, using the animation library already installed. Chosen.** Addresses, focus handling, the jump list and Ask AI are kept. One layout serves every width, so the separate phone layout is deleted.
2. **Paste in the demo's code.** Quicker at first, but it draws the page itself, outside React, so addresses, focus and Ask AI would have to be rebuilt around it.
3. **The browser's built-in page transitions.** Less code for the growing box, but the screen freezes as a picture while it plays, so it can't be interrupted cleanly, and older browsers would show nothing.

## Decisions made on the owner's behalf

- Navigation is shortened to experience, projects, about, contact and the résumé button. Education and skills are inside About and still in the file list.
- "Email me" is added beside the demo's three buttons, because getting in touch is the point of the site.
- The file list appears from 1024 px of window width. Below that, the top bar and menu are used.
- The graph uses two columns when its own area is at least 720 px wide, and the vertical arrangement when it is narrower.
- The gentle "pulse now and then" option from the demo is left out. The demo starts with it off, and it would repeat for as long as the page is open.
- The opening plays on a fresh load of the home screen only, not on a later visit home from a shared link.
- "About me" has no headline number, and the other About numbers are counts or facts already on the site.

## Left to the builder

Exact timings, easing and spacing within the character of the demo; how items lay out when a window is short; file structure.
