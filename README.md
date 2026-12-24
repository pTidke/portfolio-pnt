# Portfolio — IDE / dbt-DAG themed

Next.js (App Router) + Tailwind CSS + Framer Motion.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

## Where to edit content

**Everything visible lives in `lib/data.ts`.** The graph, file explorer, jump
list, phone layout, addresses and item counts are all derived from it.

- `profile`: name, title, status, location, links
- `readme`: the About card
- `EXPERIENCE`: one entry per role. `company` is the employer; add `client` when
  the work was delivered to someone else.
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

- **Desktop:** the overview shows `src.prajwal` → About, Experience, Projects. Each
  expands into its own graph (`lib/graph.ts`), and a leaf opens a dialog.
- **Phones** (under 880px): the same content as one scrolling page, in the order set
  by `MOBILE_ORDER` in `components/Workspace.tsx`.
- Every view and dialog has an address, such as `#projects/ragnaroq` or `#contact`
  (`lib/route.ts`). On a phone the same link scrolls to that section.

## Layout map

- `components/Workspace.tsx`: state, history, responsive shell
- `components/nav.tsx`: navigation header + breadcrumb
- `components/dag.tsx`: the lineage graph
- `components/modal.tsx`: dialog shell; `ModalBody` (in `sections.tsx`) fills it
- `components/use-dialog.ts`: focus in and out of dialogs
- `components/chrome.tsx`: title bar, file explorer, console dock, phone bars
- `components/sections.tsx`: content panels
- `components/about-md.tsx`: the About card
- `components/palette.tsx`: jump list and Ask AI
- `components/ui.tsx`: code blocks, section shell, pills, tags

Design rules are in `DESIGN.md`; audience and voice are in `PRODUCT.md`.
