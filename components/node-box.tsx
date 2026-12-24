"use client";

import type { CSSProperties } from "react";
import { accentColor } from "@/lib/data";
import type { Fact, GNode } from "@/lib/types";

/* One box of the graph. `main` boxes sit on the home screen, `item` boxes in a
   section, and `parent` is the section's own box, which leads back home. */
export type BoxRole = "main" | "item" | "parent";

/** The box that opens this. A section's own box can share its name with one of
 *  its items (About, and About me), and is never the one meant. */
export const findBox = (id: string, root: ParentNode = document) =>
  root.querySelector<HTMLElement>(`[data-box="${id}"]:not([data-parent])`);

export function NodeBox({
  node,
  id,
  role,
  state = "lit",
  onOpen,
}: {
  node: GNode;
  id: string;
  role: BoxRole;
  /** `waiting` until the data has reached it */
  state?: "waiting" | "lit";
  onOpen: () => void;
}) {
  const item = role === "item";
  return (
    <button
      data-box={id}
      data-state={state}
      data-parent={role === "parent" || undefined}
      onClick={onOpen}
      className={
        "node relative block w-full border bg-chrome text-left transition-colors duration-150 " +
        (item ? "node-item" : "px-[18px] py-[15px]")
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
          <span className="node-go ml-auto flex-none font-mono text-[12px] text-ink-low">
            {role === "parent" ? "← back" : "open →"}
          </span>
        )}
      </span>
      {role !== "parent" && node.detail && (
        <span
          className={
            "block pl-[20px] text-ink-muted " +
            (item ? "text-[13px] leading-[1.45]" : "mt-[3px] text-[14px] leading-[1.5]")
          }
        >
          {node.detail}
        </span>
      )}
      {role === "main" && (
        <span className="node-facts mt-[11px] flex flex-wrap pl-[20px]">
          {node.facts.map((f) => (
            <Figure key={f.label} fact={f} />
          ))}
        </span>
      )}
      {item && node.facts[0] && <Figure fact={node.facts[0]} aside />}
    </button>
  );
}

/** A number and the words that explain it. */
function Figure({ fact, aside }: { fact: Fact; aside?: boolean }) {
  return (
    <span className={"block " + (aside ? "node-aside text-right" : "")}>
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
