# Portfolio, drawn as a lineage graph in an editor window

Next.js (App Router) + Tailwind CSS + Framer Motion.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

## Where to edit content

**Everything visible lives in `lib/data.ts`.** The graph, file list, jump
list, addresses and item counts are all derived from it.

- `profile`: name, title, status, location, links
- `readme`: the About me page; its `tagline` is the sentence under the name
- `EXPERIENCE`: one entry per role. `company` is the employer; add `client` when
  the work was delivered to someone else. `highlight` is the number on its box.
- `HEADLINES`: the three numbers on the Experience box on the home screen
- `SKILLS`: domains and tools
- `PROJECTS`: case studies, in reading order. Give each a unique `id` (`p1`, `p2`…);
  set `status` when the work is private, and leave out `links`.
- `EDUCATION`, `CERTIFICATES` (an award has no `href`)
- `PHOTO_META`: a written description of each photo

To replace the résumé, overwrite `public/Prajwal_Tidke_Resume_DE.pdf`, so links
people already have keep working.

## Photos

Put originals in `photo-src/` (not committed) and run:

```bash
node scripts/optimize-photos.mjs
```

It writes the full-size and grid images and `lib/photos.generated.ts`. Then add a
description for each new photo to `PHOTO_META`.

## Ask AI (⌘K)

`app/api/ask/route.ts` relays questions to an Azure AI Foundry agent. The agent's
instructions and knowledge live in the Foundry portal, so **update them there when
the content here changes**. Settings:

- `AZURE_AI_PROJECT_ENDPOINT`, `AZURE_AI_AGENT_NAME` (required)
- `AZURE_AI_AGENT_VERSION` (optional)
- `AZURE_AI_API_KEY`; without it the route signs in with Entra ID

Each visitor can ask 10 questions in 5 minutes. The count is kept in memory per
server instance.

## Navigation

- **Home** shows the name and three boxes: Experience, Projects and About. A box
  opens its section, and an item there opens a page. The graph is described in
  `lib/graph.ts`.
- **One layout for every screen.** The graph goes side by side when its own area is
  at least 720px wide and stacks when it is narrower. The file list appears from
  1024px of window width; below that there is a top bar with a menu.
- Every section and page has an address, such as `#projects/ragnaroq` or `#contact`
  (`lib/route.ts`), and the back button works through them.
- The opening animation plays once per visit, on the home screen. To see it again,
  open the site in a new tab.

## Layout map

- `components/Workspace.tsx`: puts the window together
- `components/use-place.ts`: the current section and page, in step with the address
- `components/lineage.tsx`: the graph, its opening and the move between sections
- `components/node-box.tsx`, `components/lines.tsx`: one box; the lines and pulses
- `components/page-view.tsx`: an open page, growing from its box and back
- `components/sections.tsx`: what each page contains
- `components/motion.tsx`: every timing, and the one function that starts animations
- `components/morph.ts`: moving a box, a title or a page from one shape to another
- `components/nav.tsx`, `components/chrome.tsx`: links and breadcrumb; title bar,
  file list, build line and phone bars
- `components/palette.tsx`, `components/use-dialog.ts`: jump list and Ask AI; focus
- `components/about-md.tsx`: the About me page
- `components/ui.tsx`: figures, tables, pills, tags

## Tests

```bash
npm test             # content and addresses, a second or two
```

```bash
npm run build && npm start -- -p 3100
```

```bash
npm run test:site    # in a second terminal: every screen in a real browser
```

The second set uses Playwright. Install its browser once with
`npx playwright install chromium`, or point `CHROMIUM` at one you already have. To
test another address, set `SITE_URL`.

Design rules are in `DESIGN.md`; audience and voice are in `PRODUCT.md`.
