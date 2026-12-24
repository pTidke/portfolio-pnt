"use client";

import { useCallback, useEffect, useLayoutEffect, useState, type RefObject } from "react";
import { findBox } from "./node-box";

interface Line {
  id: string;
  d: string;
}

/** Where an element sits inside the graph. Read from the layout rather than the
 *  screen, so an animation in progress cannot bend the lines. */
function spot(el: HTMLElement, root: HTMLElement) {
  let x = 0;
  let y = 0;
  for (let e: HTMLElement | null = el; e && e !== root; e = e.offsetParent as HTMLElement | null) {
    x += e.offsetLeft;
    y += e.offsetTop;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

/** One line per box: from the name on the home screen, or from the section's own
 *  box. Beside each other they bend once; stacked, they branch off a trunk. */
function measure(root: HTMLElement, ids: string[]): Line[] {
  const name = root.querySelector<HTMLElement>("h1");
  const parent = root.querySelector<HTMLElement>("[data-parent]");
  const column = root.querySelector<HTMLElement>("[data-lead]");
  if (!name || !column) return [];
  const from = spot(parent ?? name, root);
  const lead = spot(column, root);

  return ids.flatMap((id) => {
    const el = findBox(id, root);
    if (!el) return [];
    const box = spot(el, root);
    const y = Math.round(box.y + box.h / 2) + 0.5;

    if (box.x < lead.x + lead.w) {
      const x = lead.x + (parent ? 8 : 4) + 0.5;
      const top = lead.y + lead.h + (parent ? 0 : 10);
      return [{ id, d: `M${x} ${top}V${y}H${box.x}` }];
    }
    const x = from.x + from.w + (parent ? 0 : 22);
    const mid = Math.round(from.y + from.h / 2) + 0.5;
    const bend = Math.max(x + 16, lead.x + lead.w);
    const turn = Math.round((bend + box.x) / 2) + 0.5;
    return [{ id, d: `M${x} ${mid}H${turn}V${y}H${box.x}` }];
  });
}

export function Lines({
  root,
  ids,
  waiting,
}: {
  root: RefObject<HTMLElement | null>;
  ids: string[];
  /** boxes the data has not reached yet */
  waiting: ReadonlySet<string>;
}) {
  const [lines, setLines] = useState<Line[]>([]);
  const key = ids.join();

  const draw = useCallback(() => {
    if (root.current) setLines(measure(root.current, key.split(",")));
  }, [root, key]);

  useLayoutEffect(draw, [draw]);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const watch = new ResizeObserver(draw);
    watch.observe(el);
    for (const child of el.querySelectorAll("[data-lead], [data-box]")) watch.observe(child);
    return () => watch.disconnect();
  }, [root, draw]);

  return (
    <svg data-lines aria-hidden className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
      {/* the waiting ones first, so a lit line is never dashed over */}
      <g fill="none" strokeWidth={1.5}>
        {lines.map((l) => waiting.has(l.id) && <path key={l.id} d={l.d} className="line-base" />)}
      </g>
      {lines.map((l) => (
        <g key={l.id} data-line={l.id} data-lit={!waiting.has(l.id) || undefined} fill="none" strokeWidth={1.5}>
          <path d={l.d} className="line-lit" pathLength={1} />
        </g>
      ))}
    </svg>
  );
}
