"use client";

import { Component, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { accentColor, BUILD, profile, readme } from "@/lib/data";
import { MAINS, SUB, mainFor } from "@/lib/graph";
import { closeOf, placeFor, samePlace, toHash, type Place } from "@/lib/route";
import type { ViewId } from "@/lib/types";
import { Lines, type LinesHandle } from "./lines";
import { copyOf, ghost, outline, shift, spotOf, STILL, textSpot, type Copy, type Spot, type TextSpot } from "./morph";
import { calm, OPENING, play, SECTION, type Pace, type Playing } from "./motion";
import { findBox, lightUp, NodeBox } from "./node-box";
import { ResumeButton } from "./ui";

type Section = Exclude<ViewId, "overview">;
const NONE: ReadonlySet<string> = new Set();
const GHOST =
  "inline-flex min-h-[44px] items-center border border-line-mid bg-window px-4 font-mono text-[12.5px] text-ink-soft no-underline transition-colors hover:border-line-hover hover:text-ink-bright";

/** The screen just before a move: what will travel, and copies of what leaves. */
interface Before {
  name: TextSpot;
  role: TextSpot;
  boxes: Map<string, Copy>;
  parent: Spot | null;
  extras: Copy[];
  lines: Copy;
}
const all = (root: HTMLElement, sel: string) => [...root.querySelectorAll<HTMLElement>(sel)];
const NAME = "[data-name]";
const ROLE = "[data-role]";

function lookBefore(root: HTMLElement): Before {
  const parent = root.querySelector("[data-parent]");
  return {
    name: textSpot(root.querySelector(NAME)!),
    role: textSpot(root.querySelector(ROLE)!),
    boxes: new Map(
      all(root, "[data-box]").map((el) => [
        el.dataset.parent === undefined ? el.dataset.box! : "parent",
        copyOf(el),
      ]),
    ),
    parent: parent && spotOf(parent),
    // on a wide window some of these are not shown at all
    extras: all(root, "[data-extra]").filter((el) => el.offsetWidth > 0).map(copyOf),
    lines: copyOf(root.querySelector<SVGSVGElement>("[data-lines]")!),
  };
}

/** Moves the graph from one view to another: the opened box travels to the left
 *  and the name to its corner, or both come back; the rest fades. */
function moveBetween(root: HTMLElement, layer: HTMLElement, from: ViewId, to: ViewId, old: Before) {
  const playing: Playing[] = [];
  const fadeIn = (el: Element, delay: number, duration = 0.2) =>
    playing.push(play(el, [{ opacity: 0 }, { opacity: 1 }], { duration, delay }));
  const goingHome = to === "overview";
  const parent = root.querySelector<HTMLElement>("[data-parent]");
  // the box both screens share; between two sections there is none
  const shared = goingHome ? mainFor(from as Section) : from === "overview" ? mainFor(to) : null;
  const hero = shared && (goingHome ? findBox(shared.id, root) : parent);
  const start = shared && (goingHome ? old.parent : old.boxes.get(shared.id)?.spot);

  const words = shared && old.boxes.get(goingHome ? "parent" : shared.id);

  for (const left of [old.lines, ...old.extras, ...old.boxes.values()])
    if (left !== words) playing.push(ghost(layer, left, 0.15));

  if (hero && start && words) {
    const end = spotOf(hero);
    playing.push(
      play(hero, [{ transform: `translate(${start.x - end.x}px, ${start.y - end.y}px)` }, { transform: "translate(0px, 0px)" }], { duration: SECTION.move }),
      // the outline below stands in for the box's own until it has arrived
      play(hero, Array(2).fill({ zIndex: 2, borderColor: "transparent", backgroundColor: "transparent" }), { duration: SECTION.move }),
      ...outline(layer, start, end, {
        accent: accentColor[shared.accent],
        panel: true,
        duration: SECTION.move,
        fade: { delay: SECTION.move, duration: 0.15 },
      }),
    );
    // what the box said leaves with it, above its background
    words.copy.dataset.ghost = "title dot";
    playing.push(
      ghost(layer, words, 0.15),
      play(words.copy, [{ transform: "translate(0px, 0px)" }, { transform: `translate(${end.x - start.x}px, ${end.y - start.y}px)` }], { duration: SECTION.move }),
    );
    for (const el of all(hero, "[data-detail], [data-go]")) fadeIn(el, 0.16, 0.3);
    for (const pair of [[NAME, old.name], [ROLE, old.role]] as const) {
      const el = root.querySelector<HTMLElement>(pair[0])!;
      playing.push(
        play(el, [{ transform: shift(pair[1], textSpot(el)) }, { transform: STILL }], { duration: SECTION.move }),
      );
    }
  } else if (parent) fadeIn(parent, 0.08);

  all(root, "[data-box]:not([data-parent])")
    .filter((el) => el !== hero)
    .forEach((el, i) => fadeIn(el, 0.12 + i * 0.02));
  for (const el of all(root, "[data-extra]")) fadeIn(el, 0.16, 0.3);
  fadeIn(root.querySelector("[data-lines]")!, 0.2, 0.22);
  return playing;
}

/** Runs `before` while the old screen is still there, and `after` once the new
 *  one is in place but not yet painted. Only a class can do the first. */
class OnMove extends Component<{
  place: Place;
  ready: boolean;
  before: () => Before;
  after: (from: Place, old: Before) => void;
  children: ReactNode;
}> {
  getSnapshotBeforeUpdate(was: { place: Place; ready: boolean }) {
    const { place, before } = this.props;
    // getting to the first place is no move
    return !was.ready || samePlace(was.place, place) ? null : before();
  }
  componentDidUpdate({ place: was }: { place: Place }, _: unknown, old: Before | null) {
    if (old) this.props.after(was, old);
  }
  render() {
    return this.props.children;
  }
}

/** Sends one pulse down each line; a box lights up when its pulse arrives, and
 *  has passed once its numbers are there. Returns what ends it at once. */
function sendData(
  root: HTMLElement,
  lines: LinesHandle,
  ids: string[],
  pace: Pace,
  onArrive: (index: number) => void,
  onLit?: (index: number) => void,
) {
  let ended = false;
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
        if (!box) return;
        const light = lightUp(box, pace.fill);
        playing.push(...light.playing);
        onArrive(i);
        light.shown.then(() => !ended && onLit?.(i));
      });
    }),
  );
  return () => {
    ended = true;
    timers.forEach((t) => window.clearTimeout(t));
    playing.forEach((p) => p.stop());
  };
}

/* The graph: the name with three boxes, or one section with its items. The same
   markup serves every width; app/globals.css arranges it from the space it has. */
export default function Lineage({
  place,
  ready,
  onGo,
  onPassed,
}: {
  place: Place;
  /** false until the address has been read */
  ready: boolean;
  onGo: (move: Place | ((at: Place) => Place)) => void;
  /** how many models the build has passed so far, while the opening plays */
  onPassed: (count: number) => void;
}) {
  const { view, modal } = place;
  const area = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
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

  /** Lets the data arrive at boxes that wait for it. */
  const fill = useCallback(
    (list: string[], pace: Pace, moving: Playing[], onLit?: (index: number) => void) => {
      setWaiting(new Set(list));
      const arrived = (i: number) =>
        setWaiting((w) => new Set([...w].filter((id) => id !== list[i])));
      const end = sendData(root.current!, lines.current!, list, pace, arrived, onLit);
      stop.current = () => {
        end();
        moving.forEach((m) => m.stop());
      };
    },
    [],
  );

  // The opening. The script in app/layout.tsx has decided whether it plays, and
  // the page was painted with its boxes waiting; take over from there.
  useLayoutEffect(() => {
    if (document.documentElement.dataset.first !== "opening") return;
    // a box was already tapped: its address is read in a moment
    if (window.location.hash.length > 1) return;

    const list = MAINS.map((m) => m.id);
    onPassed(0);
    setWaiting(new Set(list));
    stop.current = () => {};
    let started = false;
    let passed = 0;
    // It plays for someone: in a background tab it waits until it is looked at,
    // and looking away finishes it.
    const look = () => {
      if (document.hidden) {
        if (started) end();
        return;
      }
      if (started) return;
      started = true;
      try {
        sessionStorage.setItem("opened", "1");
      } catch {
        /* private mode: it simply plays again */
      }
      fill(list, OPENING, [], (i) => onPassed((passed += MAINS[i].models ?? 0)));
    };

    // The visitor comes first: anything they do ends it, and still does its job.
    const events = ["pointerdown", "keydown", "wheel", "touchmove"] as const;
    const how = { capture: true, passive: true };
    const end = () => {
      events.forEach((e) => window.removeEventListener(e, end, how));
      document.removeEventListener("visibilitychange", look);
      finish();
    };
    events.forEach((e) => window.addEventListener(e, end, how));
    document.addEventListener("visibilitychange", look);
    look();
    return end;
  }, [fill, finish, onPassed]);

  useEffect(() => finish, [finish]);

  const before = useCallback(() => lookBefore(root.current!), []);
  const after = useCallback(
    (from: Place, old: Before) => {
      finish();
      hush(root.current!);
      const to = place.view;
      if (from.view === to) return;

      const scroller = area.current!;
      scroller.scrollTop = 0;
      if (place.modal) return; // a page covers it
      const opened = to === "overview" ? findBox(mainFor(from.view as Section).id) : null;
      if (opened) opened.scrollIntoView({ block: "nearest" });
      // the box that had focus is gone; its other self takes over
      if (document.activeElement === document.body)
        (opened ?? scroller.querySelector<HTMLElement>("[data-parent]"))?.focus({ preventScroll: true });

      if (calm()) return;
      const moving = moveBetween(root.current!, layer.current!, from.view, to, old);
      if (to === "overview") stop.current = () => moving.forEach((m) => m.stop());
      else fill(SUB[to].children.map((n) => n.modal as string), SECTION, moving);
    },
    [place, fill, finish],
  );

  const point = (id: string, by: "pointer" | "keyboard") => {
    if (by === "pointer" && root.current?.dataset.quiet !== undefined) return;
    if (!waiting.has(id)) lines.current?.pulse(id);
  };

  return (
    <OnMove place={place} ready={ready} before={before} after={after}>
      <div ref={area} data-graph inert={modal !== null} className="graph-area dot-grid absolute inset-0 overflow-y-auto">
        <div ref={root} className="graph" data-view={home ? "home" : "section"}>
          <Lines ref={lines} root={root} ids={ids} waiting={waiting} />
          <div ref={layer} data-layer aria-hidden inert className="pointer-events-none absolute inset-0 z-[1]" />

          <div data-lead className="graph-lead">
            <div>
              <h1 data-name className="graph-name w-max max-w-full origin-top-left font-semibold text-ink-bright">
                {profile.name}
              </h1>
              <p data-role className="graph-role w-max max-w-full origin-top-left">{profile.title}</p>
              {home && (
                <>
                  {profile.openToWork && (
                    <p
                      data-extra
                      data-status
                      className="mt-[10px] flex items-center gap-[8px] font-mono text-[12.5px] text-accent-green lg:hidden"
                    >
                      <span className="dot h-[7px] w-[7px] flex-none" style={{ background: accentColor.green }} />
                      Open to work · {profile.location}
                    </p>
                  )}
                  <p data-extra className="mt-[14px] max-w-[40ch] text-[16px] leading-[1.55] text-ink-muted">
                    {readme.tagline}
                  </p>
                  <div data-extra className="mt-[22px] flex flex-wrap gap-[10px]">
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
                href={toHash(b.to)}
                role={home ? "main" : "item"}
                state={waiting.has(b.id) ? "waiting" : "lit"}
                onOpen={() => onGo(b.to)}
                onPoint={(by) => point(b.id, by)}
              />
            ))}
          </div>
        </div>
      </div>
    </OnMove>
  );
}

/** A box that lands under a resting pointer shows no highlight until the pointer
 *  moves. It can be clicked all the same. */
function hush(root: HTMLElement) {
  root.dataset.quiet = "";
  window.addEventListener("pointermove", () => delete root.dataset.quiet, {
    once: true,
    capture: true,
  });
}
