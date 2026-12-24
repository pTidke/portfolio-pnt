"use client";

import { useLayoutEffect, useRef } from "react";
import { VIEW_LABEL, type NavKey } from "@/lib/graph";
import { RESUME_URL } from "@/lib/data";
import type { ViewId } from "@/lib/types";
import { play } from "./motion";

const LINKS: NavKey[] = ["experience", "projects", "about", "contact"];

export default function NavHeader({
  view,
  modalLabel,
  activeNav,
  accent,
  onHome,
  onNav,
}: {
  view: ViewId;
  modalLabel: string | null;
  activeNav: NavKey | null;
  accent: string;
  onHome: () => void;
  onNav: (key: NavKey) => void;
}) {
  const crumbs: { label: string; onClick?: () => void }[] = [
    { label: "src.prajwal", onClick: onHome },
  ];
  if (view === "overview") {
    crumbs.push({ label: VIEW_LABEL.overview });
  } else {
    crumbs.push({ label: VIEW_LABEL[view], onClick: () => onNav(view as NavKey) });
  }
  if (modalLabel) crumbs.push({ label: modalLabel });

  // the line under the current link slides over from the one before it
  const root = useRef<HTMLElement>(null);
  const last = useRef(activeNav);
  useLayoutEffect(() => {
    const place = (key: NavKey | null) =>
      root.current!.querySelector(`[data-link="${key}"]`)?.getBoundingClientRect();
    const from = place(last.current);
    const to = place(activeNav);
    last.current = activeNav;
    const line = root.current!.querySelector("[data-underline]");
    if (!line || !from || !to?.width || from.x === to.x) return;
    const inset = 16; // the line is this much shorter than its link
    play(
      line,
      [
        { transform: `translateX(${from.x - to.x}px) scaleX(${(from.width - inset) / (to.width - inset)})` },
        { transform: "translateX(0px) scaleX(1)" },
      ],
      { duration: 0.25 },
    );
  }, [activeNav]);

  return (
    <nav
      ref={root}
      aria-label="Main"
      className="flex flex-none flex-wrap items-center gap-x-4 gap-y-2 border-b border-line bg-panel px-4 py-[10px]"
    >
      {/* breadcrumb */}
      <div className="flex items-center gap-2 font-mono text-[12px]">
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1;
          return (
            <span key={i} className="flex items-center gap-2">
              {i > 0 && <span className="text-ink-lower">/</span>}
              {c.onClick && !last ? (
                <button
                  onClick={c.onClick}
                  className="min-h-[24px] text-ink-muted transition-colors hover:text-ink"
                >
                  {c.label}
                </button>
              ) : (
                <span className={last ? "text-ink" : "text-ink-muted"}>
                  {c.label}
                </span>
              )}
            </span>
          );
        })}
      </div>

      {/* nav links + actions */}
      <div className="ml-auto flex items-center gap-1 font-mono text-[12px]">
        {LINKS.map((l) => {
          const on = activeNav === l;
          return (
            <button
              key={l}
              data-link={l}
              onClick={() => onNav(l)}
              aria-current={on || undefined}
              className="relative px-[10px] py-[5px] transition-colors"
              style={{ color: on ? "var(--c-ink)" : "var(--c-ink-ghost)" }}
            >
              {l}
              {on && (
                <span
                  data-underline
                  className="absolute inset-x-[8px] -bottom-[1px] h-[2px] origin-left"
                  style={{ background: accent }}
                />
              )}
            </button>
          );
        })}
        <span className="mx-1 h-4 w-px bg-line-mid" />
        <a
          href={RESUME_URL}
          download
          target="_blank"
          rel="noopener noreferrer"
          className="lift ml-1 flex items-center font-bold"
          style={{ background: accent, color: "var(--c-on-accent)", padding: "5px 12px" }}
        >
          ↓ resume.pdf
        </a>
      </div>
    </nav>
  );
}
