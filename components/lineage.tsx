"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { accentColor, BUILD, profile, readme } from "@/lib/data";
import { MAINS, SUB, mainFor } from "@/lib/graph";
import { closeOf, placeFor, type Place } from "@/lib/route";
import { Lines, type LinesHandle } from "./lines";
import { OPENING, type Pace, type Playing } from "./motion";
import { findBox, lightUp, NodeBox } from "./node-box";
import { ResumeButton } from "./ui";

const NONE: ReadonlySet<string> = new Set();
const GHOST =
  "inline-flex min-h-[44px] items-center border border-line-mid bg-window px-4 font-mono text-[12.5px] text-ink-soft no-underline transition-colors hover:border-line-hover hover:text-ink-bright";

/** Sends one pulse down each line; a box lights up when its pulse arrives.
 *  Returns what ends it at once. */
function sendData(
  root: HTMLElement,
  lines: LinesHandle,
  ids: string[],
  pace: Pace,
  onArrive: (index: number) => void,
) {
  const timers: number[] = [];
  const playing: Playing[] = [];
  const after = (seconds: number, run: () => void) =>
    timers.push(window.setTimeout(run, seconds * 1000));

  ids.forEach((id, i) =>
    after(pace.lead + i * pace.gap, () => {
      const pulse = lines.pulse(id, true);
      playing.push(...pulse.playing);
      after(pulse.arrives, () => {
        const box = findBox(id, root);
        if (box) playing.push(...lightUp(box, pace.fill));
        onArrive(i);
      });
    }),
  );
  return () => {
    timers.forEach((t) => window.clearTimeout(t));
    playing.forEach((p) => p.stop());
  };
}

/* The graph: the name with three boxes, or one section with its items. The same
   markup serves every width; app/globals.css arranges it from the space it has. */
export default function Lineage({
  place,
  onGo,
  onPassed,
}: {
  place: Place;
  onGo: (move: Place | ((at: Place) => Place)) => void;
  /** how many models the build has passed so far, while the opening plays */
  onPassed: (count: number) => void;
}) {
  const { view, modal } = place;
  const root = useRef<HTMLDivElement>(null);
  const lines = useRef<LinesHandle>(null);
  const [waiting, setWaiting] = useState(NONE);
  const stop = useRef<(() => void) | null>(null);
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

  /** Shows everything finished, whatever is still on its way. */
  const finish = useCallback(() => {
    if (!stop.current) return;
    stop.current();
    stop.current = null;
    setWaiting(NONE);
    onPassed(BUILD.pass);
  }, [onPassed]);

  // The opening. The script in app/layout.tsx has decided whether it plays, and
  // the page was painted with its boxes waiting; take over from there.
  useLayoutEffect(() => {
    if (document.documentElement.dataset.first !== "opening") return;
    try {
      sessionStorage.setItem("opened", "1");
    } catch {
      /* private mode: it simply plays again */
    }
    const all = MAINS.map((m) => m.id);
    setWaiting(new Set(all));
    onPassed(0);
    let lit = 0;
    stop.current = sendData(root.current!, lines.current!, all, OPENING, (i) => {
      lit += 1;
      setWaiting((w) => new Set([...w].filter((id) => id !== all[i])));
      onPassed(MAINS.slice(0, i + 1).reduce((n, m) => n + (m.models ?? 0), 0));
      if (lit === all.length) stop.current = null;
    });

    // The visitor comes first: anything they do ends it, and still does its job.
    const events = ["pointerdown", "keydown", "wheel", "touchmove"] as const;
    const how = { capture: true, passive: true };
    events.forEach((e) => window.addEventListener(e, finish, how));
    return () => {
      events.forEach((e) => window.removeEventListener(e, finish, how));
      finish();
    };
  }, [finish, onPassed]);

  // Moving on, by whatever means, ends it too.
  useEffect(() => finish, [view, modal, finish]);

  return (
    <div data-graph inert={modal !== null} className="graph-area dot-grid absolute inset-0 overflow-y-auto">
      <div ref={root} className="graph" data-view={home ? "home" : "section"}>
        <Lines ref={lines} root={root} ids={ids} waiting={waiting} />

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
              state={waiting.has(b.id) ? "waiting" : "lit"}
              onOpen={() => onGo(b.to)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
