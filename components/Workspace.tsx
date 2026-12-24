"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { domAnimation, LazyMotion, MotionConfig } from "framer-motion";
import type { JumpItem, ModalId, ViewId } from "@/lib/types";
import { accentColor, BUILD } from "@/lib/data";
import { modalLabel, modalNav, type NavKey } from "@/lib/graph";
import { closeOf, placeFor } from "@/lib/route";
import {
  WindowChrome,
  FileTree,
  ConsoleDock,
  MobileTopBar,
  MobileAskBar,
} from "./chrome";
import NavHeader from "./nav";
import Lineage from "./lineage";
import PageView from "./page-view";
import { usePlace } from "./use-place";
import CommandPalette from "./palette";

const ACCENT = accentColor.blue;

/* framer-motion only drives the console and keeps a closing page in place, so its
   small feature set is enough; `strict` guards that. Everything else on the site
   moves through play() in motion.tsx.

   The window: bars around the graph, and a page over the graph when one is open.
   Both sets of bars are always here; CSS shows the right one for the width. */
export default function Workspace() {
  const { place, ready, go } = usePlace();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const paletteRef = useRef(false);
  const [paletteMode, setPaletteMode] = useState<"jump" | "ask">("jump");
  const [passed, setPassed] = useState(BUILD.pass);
  const mainRef = useRef<HTMLElement>(null);
  const { view, modal } = place;

  useEffect(() => {
    paletteRef.current = paletteOpen;
  }, [paletteOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteMode("ask"); // ⌘K jumps straight into the AI assistant
        setPaletteOpen((p) => !p);
      } else if (e.key === "Escape") {
        // only the topmost layer closes
        if (paletteRef.current) setPaletteOpen(false);
        else go(closeOf);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  const goHome = useCallback(() => go({ view: "overview", modal: null }), [go]);
  const expand = useCallback((v: ViewId) => go({ view: v, modal: null }), [go]);
  const openPage = useCallback((m: ModalId) => go((at) => placeFor(m, at.view)), [go]);
  const closePage = useCallback(() => go(closeOf), [go]);

  const onNav = useCallback(
    (key: NavKey) => (key === "contact" ? openPage(key) : expand(key)),
    [expand, openPage],
  );
  const activeNav: NavKey | null = modal
    ? modalNav(modal)
    : view === "overview"
      ? null
      : view;

  const openJump = useCallback(() => {
    setPaletteMode("jump");
    setPaletteOpen(true);
  }, []);
  const openAsk = useCallback(() => {
    setPaletteMode("ask");
    setPaletteOpen(true);
  }, []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);
  const onJump = useCallback(
    (item: JumpItem) => {
      openPage(item.modal);
      setPaletteOpen(false);
    },
    [openPage],
  );

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <div
          inert={paletteOpen}
          className="shell mx-auto flex w-full max-w-[1480px] flex-col overflow-hidden border border-line-mid bg-window"
          style={{ boxShadow: "var(--shadow-window)" }}
        >
          <MobileTopBar onHome={goHome} onOpenMenu={openJump} onOpenAsk={openAsk} />
          <header className="hidden flex-none lg:block">
            <button
              onClick={() => mainRef.current?.focus()}
              className="sr-only font-mono text-[12px] text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[950] focus:bg-panel focus:px-3 focus:py-2"
            >
              skip to content
            </button>
            <WindowChrome onOpenPalette={openJump} />
            <NavHeader
              view={view}
              modalLabel={modal ? modalLabel(modal) : null}
              activeNav={activeNav}
              accent={ACCENT}
              onHome={goHome}
              onNav={onNav}
            />
          </header>

          <div className="flex min-h-0 flex-1">
            <FileTree activeModal={modal} accent={ACCENT} onOpenModal={openPage} />
            <main
              ref={mainRef}
              tabIndex={-1}
              className="relative min-w-0 flex-1 overflow-hidden bg-window outline-none"
            >
              <Lineage place={place} ready={ready} onGo={go} onPassed={setPassed} />
              {ready && <PageView place={place} accent={ACCENT} onClose={closePage} />}
            </main>
          </div>

          <MobileAskBar passed={passed} onOpenPalette={openAsk} />
          <ConsoleDock passed={passed} onAsk={openAsk} onJump={openJump} />
        </div>

        <CommandPalette
          open={paletteOpen}
          initialMode={paletteMode}
          accent={ACCENT}
          onClose={closePalette}
          onJump={onJump}
        />
      </MotionConfig>
    </LazyMotion>
  );
}
