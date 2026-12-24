"use client";

import { useMemo, useRef } from "react";
import { accentColor, profile, readme } from "@/lib/data";
import { MAINS, SUB, mainFor } from "@/lib/graph";
import { closeOf, placeFor, type Place } from "@/lib/route";
import { Lines } from "./lines";
import { NodeBox } from "./node-box";
import { ResumeButton } from "./ui";

const NONE: ReadonlySet<string> = new Set();
const GHOST =
  "inline-flex min-h-[44px] items-center border border-line-mid bg-window px-4 font-mono text-[12.5px] text-ink-soft no-underline transition-colors hover:border-line-hover hover:text-ink-bright";

/* The graph: the name with three boxes, or one section with its items. The same
   markup serves every width; app/globals.css arranges it from the space it has. */
export default function Lineage({
  place,
  onGo,
}: {
  place: Place;
  onGo: (move: Place | ((at: Place) => Place)) => void;
}) {
  const { view, modal } = place;
  const root = useRef<HTMLDivElement>(null);
  const home = view === "overview";
  const boxes = useMemo(
    () =>
      view === "overview"
        ? MAINS.map((node) => ({ node, id: node.id as string, to: { view: node.expandTo!, modal: null } as Place }))
        : SUB[view].children.map((node) => ({ node, id: node.modal as string, to: placeFor(node.modal!, view) })),
    [view],
  );
  const ids = useMemo(() => boxes.map((b) => b.id), [boxes]);
  const parent = home ? null : mainFor(view);

  return (
    <div data-graph inert={modal !== null} className="graph-area dot-grid absolute inset-0 overflow-y-auto">
      <div ref={root} className="graph" data-view={home ? "home" : "section"}>
        <Lines root={root} ids={ids} waiting={NONE} />

        <div data-lead className="graph-lead">
          <div>
            <h1 className="graph-name w-max max-w-full origin-top-left font-semibold text-ink-bright">
              {profile.name}
            </h1>
            <p className="graph-role w-max max-w-full origin-top-left">{profile.title}</p>
            {home && (
              <>
                {profile.openToWork && (
                  <p
                    data-status
                    className="mt-[10px] flex items-center gap-[8px] font-mono text-[12.5px] text-accent-green lg:hidden"
                  >
                    <span className="dot h-[7px] w-[7px] flex-none" style={{ background: accentColor.green }} />
                    Open to work · {profile.location}
                  </p>
                )}
                <p className="mt-[14px] max-w-[40ch] text-[16px] leading-[1.55] text-ink-muted">
                  {readme.tagline}
                </p>
                <div className="mt-[22px] flex flex-wrap gap-[10px]">
                  <ResumeButton accent={accentColor.blue} label="Download résumé" large />
                  <a href={`mailto:${profile.email}`} className={GHOST}>
                    Email me
                  </a>
                  <a href={`https://${profile.linkedin}`} target="_blank" rel="noopener noreferrer" className={GHOST}>
                    LinkedIn
                  </a>
                  <a href={`https://${profile.github}`} target="_blank" rel="noopener noreferrer" className={GHOST}>
                    GitHub
                  </a>
                </div>
              </>
            )}
          </div>
          {parent && (
            <div className="graph-parent">
              <NodeBox node={parent} id={parent.id} role="parent" onOpen={() => onGo(closeOf)} />
            </div>
          )}
        </div>

        <div className="graph-boxes">
          {boxes.map((b) => (
            <NodeBox
              key={b.id}
              node={b.node}
              id={b.id}
              role={home ? "main" : "item"}
              onOpen={() => onGo(b.to)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
