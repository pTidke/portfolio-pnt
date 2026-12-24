# Profile Refresh and UI Fixes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bring the portfolio's content up to date and fix every finding of the 24 December 2026 UI audit.

**Architecture:** All content stays in `lib/data.ts`; the graph, file tree, jump list and phone layout are derived from it, so a new project is one array entry. Dialog behaviour moves into one hook and section addresses into one module.

**Tech Stack:** Next.js 15, React 19, Tailwind 3.4, framer-motion 11, TypeScript. No new runtime dependency.

**Spec:** the content decisions below plus `PRODUCT.md` and `DESIGN.md`.

## Global Constraints

- `DESIGN.md` holds: zero corner radius except `.dot`, no raw hex in components, mono for machine text, sans for prose, path line → code → `COMPILED` → content.
- Text contrast at least 4.5:1 in both themes; no text under 11px; touch targets at least 44px on phones and 24px on desktop.
- Employers read as `LTIMindtree · client: Carrier Global` and `TresVista · client: CPP Investments`.
- The LINC Lab product is named `KALM (MyTrailer)`; its figures stay as published in the résumé.
- Private projects (Allyvation, I-CONNECT Calls) carry no link and are marked private.
- Photo details shown are only those recorded by the camera.

## Review Focus

1. Opening a shared link such as `#projects/ragnaroq` on a phone: land on that project, not the top.
2. Escape with the console open over a dialog: close only the console.
3. A stale or mistyped address such as `#projects/wildfire`: show the home view without an error.
4. The browser's back button after opening and closing a dialog: never leave the site early or reopen the dialog.
5. Ask AI unreachable or rate limited: say which, and keep the question so it can be sent again.

---

### Task 1: Content

**Files:** `lib/data.ts`, `lib/types.ts`, `lib/graph.ts`, `public/Prajwal_Tidke_Resume_DE.pdf`, `README.md`

- [x] Projects in order: RAGnaroq, Allyvation, All About Tax, Medi-Vu, Risk Pulse, I-CONNECT Calls, TrafficSensAI. Remove AI Supremacy Index and Wildfire.
- [x] `Experience` gains `client?: string` and `file: string`; `Project` gains `status?: string`; `employer(e: Experience): string` renders the employer line everywhere.
- [x] Add DP-700, the Business Unit of the Year award, mentoring, the ablation study and the skills in the current résumé.
- [x] Derive the console's model count and every "N items" label from the arrays.
- [x] Verify: `npx tsc --noEmit` is clean and `grep -rn "Supremacy\|Wildfire" lib components` prints nothing.

### Task 2: Navigation, dialogs and phone layout

**Files:** create `lib/route.ts`, `components/use-dialog.ts`; modify `components/Workspace.tsx`, `modal.tsx`, `palette.tsx`, `chrome.tsx`, `nav.tsx`, `dag.tsx`, `mobile-lineage.tsx`, `boot.tsx`, `sections.tsx`, `about-md.tsx`, `ui.tsx`

- [x] `toHash(place: Place): string` and `fromHash(hash: string): Place`; unknown hashes return the overview.
- [x] `useDialog(open: boolean, focusRef: RefObject<HTMLElement | null>)` moves focus in on open and returns it on close; everything behind an open dialog is `inert`.
- [x] Jump menu on phones scrolls to the chosen section, role or skill.
- [x] Résumé and email buttons in the first phone screen; contact before the gallery; gallery starts with eight frames.
- [x] File explorer rows are real buttons; the résumé row is a link; the width handle works from the keyboard.
- [x] The graph lays itself out from the measured width instead of a fixed 960px.
- [x] The start-up log plays once per browser session and never on a direct link.

### Task 3: Theme, photos, metadata and Ask AI

**Files:** `app/globals.css`, `app/layout.tsx`, `app/icon.svg`, `app/opengraph-image.png`, `app/robots.ts`, `app/sitemap.ts`, `app/api/ask/route.ts`, `scripts/optimize-photos.mjs`, `public/photography/thumb/`, `DESIGN.md`, `package-lock.json`

- [x] Raise the faint text colours to 4.5:1 on every surface, both themes.
- [x] Grid images at 1000px WebP; no invented camera details; a written description for every photo.
- [x] Title, description, share image, icon, robots, sitemap and person data.
- [x] Ask AI: labelled input, announced replies, ten questions per five minutes per visitor, clear failure messages.
- [x] `npm audit --omit=dev` reports no known vulnerabilities.

### Task 4: Verify

- [x] `npx tsc --noEmit`, `npm run build`, and a browser pass at 320, 390, 880, 1024 and 1440px in both themes covering each audit finding and each Review Focus line.
