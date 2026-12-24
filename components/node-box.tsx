"use client";

import type { CSSProperties, FocusEvent, MouseEvent, PointerEvent } from "react";
import { accentColor } from "@/lib/data";
import type { Fact, GNode } from "@/lib/types";
import { play, type Playing } from "./motion";

/* One box of the graph. `main` boxes sit on the home screen, `item` boxes in a
   section, and `parent` is the section's own box, which leads back home. */
export type BoxRole = "main" | "item" | "parent";

/** The box that opens this. A section's own box can share its name with one of
 *  its items (About, and About me), and is never the one meant. */
export const findBox = (id: string, root: ParentNode = document) =>
  root.querySelector<HTMLElement>(`[data-box="${id}"]:not([data-parent])`);

/** The data arrives: the outline runs out from the line, a wash crosses the box,
 *  and the numbers are uncovered one after another. */
export function lightUp(box: HTMLElement, fill: number) {
  const part = (name: string) => [...box.querySelectorAll(`[data-${name}]`)];
  const whole = "inset(0 0 0 0)";
  const numbers = part("figure").map((el, i) =>
    play(el, [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: whole }], {
      duration: fill * 0.9,
      delay: fill * 0.2 + i * 0.09,
    }),
  );
  const playing: Playing[] = [
    ...numbers,
    ...part("ring").map((el) =>
      play(
        el,
        [
          { clipPath: "inset(50% 100% 50% 0)", opacity: 1 },
          { clipPath: whole, opacity: 1, offset: 0.6 },
          { clipPath: whole, opacity: 0 },
        ],
        { duration: fill * 1.7 },
      ),
    ),
    ...part("wash").map((el) =>
      play(
        el,
        [
          { clipPath: "inset(0 100% 0 0)", opacity: 0.16 },
          { clipPath: whole, opacity: 0 },
        ],
        { duration: fill * 1.2 },
      ),
    ),
  ];
  /** `shown` resolves once the last number is there, or when it is all stopped */
  return { playing, shown: Promise.all(numbers.map((n) => n.finished)) };
}

export function NodeBox({
  node,
  id,
  href,
  role,
  state = "lit",
  onOpen,
  onPoint,
}: {
  node: GNode;
  id: string;
  /** Its address. With one it is a link, so a tap works before the scripts are
   *  there, and it can be opened in a new tab. */
  href?: string;
  role: BoxRole;
  /** `waiting` until the data has reached it */
  state?: "waiting" | "lit";
  onOpen: () => void;
  /** the pointer or the keyboard has come to this box */
  onPoint?: (by: "pointer" | "keyboard") => void;
}) {
  const item = role === "item";
  const Box = href ? "a" : "button";
  return (
    <Box
      href={href}
      draggable={false}
      data-box={id}
      data-state={state}
      data-parent={role === "parent" || undefined}
      onClick={(e: MouseEvent) => {
        if (href && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return;
        e.preventDefault();
        onOpen();
      }}
      onPointerEnter={(e: PointerEvent) => e.pointerType !== "touch" && onPoint?.("pointer")}
      onFocus={(e: FocusEvent<HTMLElement>) => {
        // tabbed to, not handed back by a page or panel that has closed
        const from = e.relatedTarget;
        if (from && !from.closest("[data-page], [role=dialog]") && e.currentTarget.matches(":focus-visible"))
          onPoint?.("keyboard");
      }}
      className={
        "node relative block w-full border bg-chrome text-left no-underline transition-colors duration-150 " +
        (item ? "node-item" : "px-[18px] py-[15px]") +
        (role === "parent" ? " node-parent" : "")
      }
      style={
        {
          "--node": accentColor[node.accent],
          "--node-text": `var(--c-accent-${node.accent})`,
        } as CSSProperties
      }
    >
      <span className="flex items-center gap-[10px]">
        <span aria-hidden className="node-dot dot h-[10px] w-[10px] flex-none" />
        <span
          data-title
          className={
            "node-title min-w-0 origin-top-left font-semibold leading-[1.25] text-ink-bright " +
            (item ? "text-[16px]" : "text-[19px]")
          }
        >
          {node.title}
        </span>
        {!item && (
          <span data-go className="node-go ml-auto flex-none font-mono text-[12px] text-ink-low">
            {role === "parent" ? "← back" : "open →"}
          </span>
        )}
      </span>
      {role !== "parent" && node.detail && (
        <span
          data-detail
          className={
            "block pl-[20px] text-ink-muted " +
            (item ? "text-[13px] leading-[1.45]" : "mt-[3px] text-[14px] leading-[1.5]")
          }
        >
          {node.detail}
        </span>
      )}
      {role === "main" && (
        <span data-detail className="node-facts mt-[11px] flex flex-wrap pl-[20px]">
          {node.facts.map((f) => (
            <Figure key={f.label} fact={f} />
          ))}
        </span>
      )}
      {item && node.facts[0] && <Figure fact={node.facts[0]} aside />}
      <span data-wash aria-hidden className="node-wash" />
      <span data-ring aria-hidden className="node-ring" />
    </Box>
  );
}

/** A number and the words that explain it. */
function Figure({ fact, aside }: { fact: Fact; aside?: boolean }) {
  return (
    <span data-figure className={"block " + (aside ? "node-aside text-right" : "")}>
      <span
        className={
          "block font-semibold leading-[1.2] tabular-nums " +
          (aside
            ? "text-[17px] text-[var(--node-text)]"
            : "text-[22px] tracking-[-0.01em] text-ink-bright")
        }
      >
        {fact.value}
      </span>
      <span className={"block text-ink-muted " + (aside ? "text-[12px] leading-[1.35]" : "text-[13px]")}>
        {fact.label}
      </span>
    </span>
  );
}
