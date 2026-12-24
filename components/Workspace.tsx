"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import type { JumpItem, ModalId, SectionId, ViewId } from "@/lib/types";
import { accentColor, profile, PROJECTS } from "@/lib/data";
import { modalLabel, modalNav, type NavKey } from "@/lib/graph";
import { closeOf, fromHash, placeFor, toHash, type Place } from "@/lib/route";
import {
  WindowChrome,
  FileTree,
  ConsoleDock,
  MobileTopBar,
  MobileAskBar,
} from "./chrome";
import NavHeader from "./nav";
import Dag from "./dag";
import PageView from "./page-view";
import { usePlace } from "./use-place";
import { Section } from "./sections";
import CommandPalette from "./palette";
import MobileLineage from "./mobile-lineage";
import BootSequence from "./boot";

const ACCENT = accentColor.blue;
const MOBILE_BELOW = 880;

/* What a recruiter needs first comes first; photography is last. */
const MOBILE_ORDER: SectionId[] = [
  "about",
  "experience",
  ...PROJECTS.map((p) => p.id),
  "skills",
  "certificates",
  "education",
  "contact",
  "gallery",
];

/** Element id of the phone section that holds a place. */
function anchorFor({ view, modal }: Place): string | null {
  if (!modal) {
    if (view === "overview") return null;
    return view === "projects" ? `m-${PROJECTS[0].id}` : `m-${view}`;
  }
  const [kind, n] = modal.split(":");
  if (kind === "proj") return `m-${PROJECTS[Number(n)].id}`;
  if (kind === "exp" || kind === "skill") return `m-${kind}${n}`;
  return `m-${modal}`;
}

function scrollToPlace(place: Place, smooth: boolean) {
  const el = document.getElementById(anchorFor(place) ?? "");
  if (!el) return;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: smooth && !calm ? "smooth" : "auto", block: "start" });
  el.focus({ preventScroll: true });
}

export default function Workspace() {
  const { place, ready, go } = usePlace();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const paletteRef = useRef(false);
  const [paletteMode, setPaletteMode] = useState<"jump" | "ask">("jump");
  const [booted, setBooted] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [vw, setVw] = useState(1200);
  const mainRef = useRef<HTMLElement>(null);

  const { view, modal } = place;
  const mobile = mounted && vw < MOBILE_BELOW;

  useEffect(() => {
    paletteRef.current = paletteOpen;
  }, [paletteOpen]);

  useEffect(() => {
    setMounted(true);
    setVw(window.innerWidth);
    if (document.documentElement.dataset.booted) setBooted(true);
    try {
      sessionStorage.setItem("booted", "1");
    } catch {
      /* private mode — the log simply plays again */
    }

    const arrived = fromHash(window.location.hash);
    if (window.innerWidth < MOBILE_BELOW) {
      // wait for the phone layout to replace the server-rendered one
      setTimeout(() => scrollToPlace(arrived, false), 60);
    }

    const onResize = () => setVw(window.innerWidth);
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
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKey);
    };
  }, [go]);

  const goHome = useCallback(() => go({ view: "overview", modal: null }), [go]);
  const expand = useCallback((v: ViewId) => go({ view: v, modal: null }), [go]);
  const openModal = useCallback(
    (m: ModalId) => go((at) => placeFor(m, at.view)),
    [go],
  );
  const closeModal = useCallback(
    () => go(closeOf),
    [go],
  );

  const onNav = useCallback(
    (key: NavKey) => {
      if (key === "contact") openModal(key);
      else expand(key);
    },
    [expand, openModal],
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

  /* On a phone every section is already on the page, so "open" means "scroll to". */
  const scrollMobile = useCallback((next: Place) => {
    window.history.replaceState(window.history.state, "", toHash(next) || "/");
    scrollToPlace(next, true);
  }, []);

  const pendingJump = useRef<Place | null>(null);
  const handleJump = useCallback(
    (item: JumpItem) => {
      if (window.innerWidth < MOBILE_BELOW) {
        pendingJump.current = { view: "overview", modal: item.modal };
      } else {
        openModal(item.modal);
      }
      setPaletteOpen(false);
    },
    [openModal],
  );

  // Runs after the console has closed; its focus hand-back is queued for the same
  // frame, ahead of this one, so the chosen section ends up with focus.
  useEffect(() => {
    const next = pendingJump.current;
    if (paletteOpen || !next) return;
    pendingJump.current = null;
    requestAnimationFrame(() => scrollMobile(next));
  }, [paletteOpen, scrollMobile]);

  return (
    <>
      <AnimatePresence>
        {!booted && <BootSequence onDone={() => setBooted(true)} />}
      </AnimatePresence>

      <div
        data-ready={mounted || undefined}
        inert={paletteOpen}
        className={
          "shell mx-auto flex w-full max-w-[1480px] flex-col border border-line-mid bg-window " +
          (mobile ? "overflow-clip" : "overflow-hidden")
        }
        style={
          mobile
            ? { maxWidth: 640 }
            : {
                height: "calc(100vh - 32px)",
                boxShadow: "var(--shadow-window)",
              }
        }
      >
        {mobile ? (
          <MobileTopBar onOpenMenu={openJump} onOpenAsk={openAsk} />
        ) : (
          <header className="flex-none">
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
        )}

        <div className={mobile ? "block" : "flex min-h-0 flex-1"}>
          {!mobile && (
            <FileTree activeModal={modal} accent={ACCENT} onOpenModal={openModal} />
          )}

          <main
            ref={mainRef}
            tabIndex={-1}
            className={
              "outline-none " +
              (mobile
                ? "bg-window"
                : "relative min-w-0 flex-1 overflow-hidden bg-window")
            }
          >
            {mobile ? (
              <>
                <MobileLineage accent={ACCENT} onJump={scrollMobile} />
                {MOBILE_ORDER.map((id) => (
                  <div
                    key={id}
                    id={`m-${id}`}
                    tabIndex={-1}
                    className="scroll-mt-[60px] outline-none"
                  >
                    <Section id={id} accent={ACCENT} />
                  </div>
                ))}
              </>
            ) : (
              <>
                <div
                  data-graph
                  inert={modal !== null}
                  className="dot-grid absolute inset-0 overflow-y-auto"
                >
                  <h1 className="sr-only">
                    {profile.name}, {profile.title}
                  </h1>
                  <Dag view={view} onExpand={expand} onModal={openModal} onHome={goHome} />
                </div>
                {ready && <PageView place={place} accent={ACCENT} onClose={closeModal} />}
              </>
            )}
          </main>
        </div>

        {mobile ? (
          <MobileAskBar onOpenPalette={openAsk} />
        ) : (
          <ConsoleDock onAsk={openAsk} onJump={openJump} />
        )}
      </div>

      <CommandPalette
        open={paletteOpen}
        initialMode={paletteMode}
        accent={ACCENT}
        onClose={closePalette}
        onJump={handleJump}
      />
    </>
  );
}
