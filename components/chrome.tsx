"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { TREE, accentColor, BUILD, RESUME_URL, WINDOW_LIGHTS } from "@/lib/data";
import type { ModalId, TreeNode } from "@/lib/types";
import { EASE } from "./motion";
import ThemeToggle from "./theme-toggle";

/* ── window title bar (desktop) ────────────────────────────────────────── */
export function WindowChrome({
  onOpenPalette,
}: {
  onOpenPalette: () => void;
}) {
  return (
    <div className="flex flex-none items-center gap-3 border-b border-line bg-chrome px-4 py-[11px]">
      <div className="flex gap-2">
        {WINDOW_LIGHTS.map((c) => (
          <span
            key={c}
            className="dot inline-block h-3 w-3"
            style={{ background: c }}
          />
        ))}
      </div>
      <div className="flex items-center gap-2 border border-line bg-code px-[14px] py-[5px] font-mono text-[12px] text-ink-ghost">
        <span className="text-ink-lower">~/</span>portfolio
        <span className="text-ink-lower">—</span>
        <span className="text-ink-muted">main</span>
      </div>
      <div className="ml-auto flex items-center gap-2 font-mono text-[11px]">
        <button
          onClick={onOpenPalette}
          className="flex items-center gap-[6px] border border-line-mid px-[11px] py-[5px] text-ink-muted transition-colors hover:text-ink"
        >
          <span className="text-accent-blue">▸</span> jump to file
        </button>
        <ThemeToggle />
      </div>
    </div>
  );
}

const TREE_MIN = 200;
const TREE_MAX = 460;
const clampWidth = (w: number) => Math.min(TREE_MAX, Math.max(TREE_MIN, w));

/* ── file explorer (from 1024px) — collapsible folders ─────────────────────── */
export function FileTree({
  activeModal,
  accent,
  onOpenModal,
}: {
  activeModal: ModalId | null;
  accent: string;
  onOpenModal: (id: ModalId) => void;
}) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const toggle = (k: string) =>
    setCollapsed((c) => ({ ...c, [k]: !c[k] }));

  /* draggable width — long role / skill names are never cropped, the user
     just widens the explorer. Clamped so it can't swallow the canvas. */
  const [width, setWidth] = useState(248);
  const drag = useRef<{ active: boolean; x: number; w: number }>({
    active: false,
    x: 0,
    w: 0,
  });

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (!drag.current.active) return;
      const w = drag.current.w + (e.clientX - drag.current.x);
      setWidth(clampWidth(w));
    };
    const up = () => {
      if (!drag.current.active) return;
      drag.current.active = false;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, []);

  const startDrag = (e: React.PointerEvent) => {
    drag.current = { active: true, x: e.clientX, w: width };
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  };

  const renderNode = (node: TreeNode, depth: number) => {
    const pad = 16 + depth * 16;

    /* folder */
    if (node.children) {
      const open = !collapsed[node.key];
      return (
        <div key={node.key}>
          <button
            onClick={() => toggle(node.key)}
            aria-expanded={open}
            className="flex w-full min-w-0 items-center gap-[6px] font-mono text-[13px] text-ink-ghost transition-colors hover:text-ink-muted"
            style={{ padding: `6px 16px 6px ${pad}px` }}
          >
            <span aria-hidden className="inline-block w-[10px] flex-none text-[11px] text-ink-low">
              {open ? "▾" : "▸"}
            </span>
            <span className="truncate">{node.label}</span>
          </button>
          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2, ease: EASE }}
                className="overflow-hidden"
              >
                {node.children.map((c) => renderNode(c, depth + 1))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      );
    }

    /* leaf — the résumé is a file to open, everything else opens a dialog */
    const active = !!node.modal && activeModal === node.modal;
    const className =
      "flex w-full min-w-0 items-center gap-2 text-left font-mono text-[13px] no-underline transition-colors " +
      (active ? "bg-active text-ink" : "text-ink-dim hover:text-ink");
    const style = {
      padding: `6px 16px 6px ${pad}px`,
      marginTop: node.resume ? 8 : 0,
      borderLeft: `2px solid ${active ? accent : "transparent"}`,
    };

    if (node.resume) {
      return (
        <a
          key={node.key}
          href={RESUME_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={className}
          style={style}
        >
          <FileIcon />
          <span className="truncate">{node.label}</span>
        </a>
      );
    }

    return (
      <button
        key={node.key}
        onClick={() => onOpenModal(node.modal!)}
        aria-current={active || undefined}
        title={node.label}
        className={className}
        style={style}
      >
        {node.dot && (
          <span
            className="dot inline-block h-[7px] w-[7px] flex-none"
            style={{ background: accentColor[node.dot] }}
          />
        )}
        <span className="truncate">{node.label}</span>
      </button>
    );
  };

  return (
    <nav aria-label="Files" className="relative hidden flex-none lg:block" style={{ width }}>
      <div className="h-full overflow-y-auto border-r border-line bg-panel py-[14px]">
        <div className="px-4 pb-[10px] font-mono text-[11px] tracking-[1.5px] text-ink-lower">
          EXPLORER · portfolio
        </div>
        {TREE.map((n) => renderNode(n, 0))}
      </div>
      {/* width handle — drag it, or focus it and use the arrow keys */}
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="explorer width"
        aria-valuenow={width}
        aria-valuemin={TREE_MIN}
        aria-valuemax={TREE_MAX}
        tabIndex={0}
        onPointerDown={startDrag}
        onKeyDown={(e) => {
          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
          e.preventDefault();
          setWidth((w) => clampWidth(w + (e.key === "ArrowRight" ? 20 : -20)));
        }}
        className="group absolute right-0 top-0 z-10 h-full w-[7px] translate-x-1/2 cursor-col-resize"
      >
        <div className="mx-auto h-full w-px bg-transparent transition-colors group-hover:bg-accent-blue group-focus-visible:bg-accent-blue" />
      </div>
    </nav>
  );
}

/* page outline for the résumé row */
function FileIcon() {
  return (
    <svg
      aria-hidden
      width="10"
      height="12"
      viewBox="0 0 10 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      className="flex-none"
    >
      <path d="M.5.5h5.5l3.5 3.5v7.5h-9zM6 .5V4h3.5" />
    </svg>
  );
}

/** The build count. It climbs during the opening, and keeps its width. */
function Passed({ count }: { count: number }) {
  return (
    <span
      data-pass
      className="inline-block text-accent-green"
      style={{ minWidth: `${`PASS=${BUILD.pass}`.length}ch` }}
    >
      PASS={count}
    </span>
  );
}

/* ── console dock (desktop) ────────────────────────────────────────────── */
export function ConsoleDock({
  passed,
  onAsk,
  onJump,
}: {
  passed: number;
  onAsk: () => void;
  onJump: () => void;
}) {
  return (
    <aside aria-label="Assistant" className="hidden flex-none border-t border-line bg-code px-4 py-[9px] lg:block">
      <div className="flex items-center gap-3 font-mono text-[11px]">
        <span className="flex items-center gap-[6px] text-accent-teal font-medium">
          <span className="dot inline-block h-[5px] w-[5px] bg-accent-teal" />
          Bay Area - Open to Work
        </span>
        <span className="hidden text-ink-lower sm:inline">|</span>
        <span className="hidden text-ink-ghost sm:inline">
          <Passed count={passed} />{" "}
          <span className="text-ink-low">
            WARN={BUILD.warn} ERROR={BUILD.error}
          </span>{" "}
          · last run just now
        </span>
        {/* secondary: plain file jump */}
        <button
          onClick={onJump}
          className="ml-auto border border-line-mid px-[10px] py-[4px] text-ink-muted transition-colors hover:text-ink"
        >
          jump to file
        </button>
      </div>

      {/* HERO — the AI assistant, made impossible to miss */}
      <button
        onClick={onAsk}
        className="group relative mt-2 flex w-full items-center gap-[11px] overflow-hidden border px-3 py-[11px] text-left transition-[box-shadow,border-color]"
        style={{
          borderColor: "var(--c-accent-teal)",
          background:
            "linear-gradient(90deg, color-mix(in srgb, var(--c-accent-teal) 14%, var(--c-card)) 0%, var(--c-card) 70%)",
          boxShadow: "0 0 24px -12px var(--c-accent-teal)",
        }}
      >
        {/* shimmer sweep on hover */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 opacity-0 transition-all duration-700 ease-out group-hover:left-[110%] group-hover:opacity-100"
          style={{
            background:
              "linear-gradient(90deg, transparent, color-mix(in srgb, var(--c-accent-teal) 22%, transparent), transparent)",
          }}
        />
        <span className="font-mono text-[15px] text-accent-teal" aria-hidden>
          ✦
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="font-mono text-[12.5px] font-semibold text-ink">
            Ask my AI anything about my work
          </span>
          <span className="truncate font-mono text-[11px] text-ink-low">
            projects · stack · experience — answered in seconds
          </span>
        </span>
        <span className="ml-auto flex flex-none items-center gap-[2px] border border-line-mid bg-panel px-[7px] py-[3px] font-mono text-[11px] text-ink-muted transition-colors group-hover:border-accent-teal group-hover:text-accent-teal">
          ⌘K
        </span>
      </button>
    </aside>
  );
}

/* ── mobile bars ───────────────────────────────────────────────────────── */
const MOBILE_BUTTON =
  "flex h-11 flex-none items-center border border-line-mid px-[13px] font-mono text-[12.5px] text-ink-muted";

/* Stays on screen, so the menu is always one tap away on a long page. */
export function MobileTopBar({
  onHome,
  onOpenMenu,
  onOpenAsk,
}: {
  onHome: () => void;
  onOpenMenu: () => void;
  onOpenAsk: () => void;
}) {
  return (
    <header className="flex flex-none items-center gap-2 border-b border-line bg-chrome py-[6px] pl-[18px] pr-[10px] lg:hidden">
      <button
        onClick={onHome}
        className="hidden min-h-[44px] items-center font-mono text-[12px] text-ink-muted min-[360px]:flex"
      >
        ~/portfolio
      </button>
      <div className="ml-auto flex items-center gap-2">
        <ThemeToggle compact />
        <button onClick={onOpenAsk} className={MOBILE_BUTTON}>
          ask AI
        </button>
        <button onClick={onOpenMenu} className={MOBILE_BUTTON}>
          menu
        </button>
      </div>
    </header>
  );
}

export function MobileAskBar({
  passed,
  onOpenPalette,
}: {
  passed: number;
  onOpenPalette: () => void;
}) {
  return (
    <aside aria-label="Assistant" className="flex-none border-t border-line lg:hidden">
      <button
        onClick={onOpenPalette}
        className="flex min-h-[52px] w-full items-center gap-[9px] bg-code px-[14px] text-left"
      >
        <span aria-hidden className="font-mono text-accent-blue">▸</span>
        <span className="font-mono text-[12.5px] text-ink-muted">
          ask my AI anything about my work
        </span>
        <span className="ml-auto font-mono text-[11px]">
          <Passed count={passed} />
        </span>
      </button>
    </aside>
  );
}
