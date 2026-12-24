"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import { AnimatePresence, usePresence } from "framer-motion";
import { accentColor } from "@/lib/data";
import { modalLabel, pageAccent } from "@/lib/graph";
import { boxOf, type Place } from "@/lib/route";
import type { ModalId } from "@/lib/types";
import { copyOf, ghost, outline, overlap, sameText, shift, spotOf, STILL, textSpot, windows, type Spot } from "./morph";
import { PAGE, play, type Playing } from "./motion";
import { findBox } from "./node-box";
import { PageBody } from "./sections";

/* One page over the graph. The navigation and file list around it stay usable,
   so it is a region of the site, not a dialog. It grows out of its box and
   shrinks back into it; when there is no box in sight, it fades. */
export default function PageView({
  place,
  accent,
  onClose,
}: {
  place: Place;
  accent: string;
  onClose: () => void;
}) {
  const { modal } = place;
  const opener = useRef<HTMLElement | null>(null);
  const layer = useRef<HTMLDivElement>(null);
  // The place shown before this one, for the pages to read as they come and go:
  // their effects run before the one below.
  const now = useRef(place);
  const last = useRef(place);
  now.current = place;

  useLayoutEffect(() => {
    const was = last.current.modal;
    last.current = place;
    if (!was || modal) return;
    // Closed. If the visitor has already moved on to another control, leave it.
    const at = document.activeElement;
    if (at && at !== document.body && !at.closest("[data-page]")) return;
    const id = boxOf(was);
    const back =
      (id && findBox(id)) || (opener.current?.isConnected ? opener.current : null);
    (back ?? document.querySelector<HTMLElement>("[data-graph] [data-box]"))?.focus({
      preventScroll: true,
    });
  }, [place, modal]);

  return (
    <>
      <AnimatePresence initial={false}>
        {modal && (
          <Page
            key={modal}
            id={modal}
            accent={accent}
            last={last}
            now={now}
            layer={layer}
            onClose={onClose}
            onOpen={(from) => (opener.current = from)}
          />
        )}
      </AnimatePresence>
      <div ref={layer} data-layer aria-hidden className="pointer-events-none absolute inset-0 z-[11]" />
    </>
  );
}

function Page({
  id,
  accent,
  last,
  now,
  layer,
  onClose,
  onOpen,
}: {
  id: ModalId;
  accent: string;
  last: RefObject<Place>;
  now: RefObject<Place>;
  layer: RefObject<HTMLDivElement | null>;
  onClose: () => void;
  onOpen: (from: HTMLElement | null) => void;
}) {
  const ref = useRef<HTMLElement>(null);
  const playing = useRef<Playing[]>([]);
  const [present, remove] = usePresence();
  const dot = accentColor[pageAccent(id)];

  useLayoutEffect(() => {
    const el = ref.current!;
    if (present) {
      const from = document.activeElement as HTMLElement | null;
      // Safari gives a clicked button no focus, and a shared link has no opener
      if (!from?.closest("[data-page], [role=dialog]"))
        onOpen(from === document.body ? null : from);
      el.focus({ preventScroll: true });
    }

    // Whatever was still running stops, and this carries on from there.
    const was = look(el);
    playing.current.forEach((p) => p.stop());
    const stage = { el, was, layer: layer.current!, accent: dot };
    const box = boxOf(id) && findBox(boxOf(id)!);

    if (present) {
      const before = last.current;
      if (before.modal === id) return; // a shared link starts here
      const known = before.modal === null && before.view === now.current.view;
      playing.current = before.modal
        ? [play(el, [{ opacity: 0 }, { opacity: 1 }], { duration: PAGE.fade })]
        : box && known && inSight(box, el)
          ? grow(stage, box)
          : [...el.querySelectorAll("[data-context], [data-content]")].map((part) =>
              play(part, [{ opacity: 0 }, { opacity: 1 }], { duration: PAGE.fade }),
            );
      return;
    }

    // Another page fades in over this one; it only has to stay until then.
    const { modal: next } = now.current;
    if (box && !next) box.scrollIntoView({ block: "nearest" });
    const run = next
      ? [play(el, [{ opacity: was.opacity }, { opacity: was.opacity }], { duration: PAGE.fade })]
      : box
        ? shrink(stage, box)
        : [play(el, [{ opacity: was.opacity }, { opacity: 0 }], { duration: PAGE.fade, fill: "both" })];
    playing.current = run;
    Promise.all(run.map((p) => p.finished)).then(() => {
      if (playing.current === run) remove?.();
    });
    // Only when it comes or goes: the rest is read as it is at that moment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [present]);

  return (
    // two windows for the page to be seen through; see windows() in morph.ts
    <div data-window className="pointer-events-none absolute inset-0 z-[10] overflow-clip">
      <div data-window className="absolute inset-0 overflow-clip">
        <section
          ref={ref}
          data-page={id}
          aria-labelledby={present ? "page-title" : undefined}
          tabIndex={-1}
          inert={!present}
          className="pointer-events-auto absolute inset-0 overflow-y-auto bg-window outline-none"
        >
          <div
            data-bar
            className="sticky top-0 z-[1] flex items-center gap-[10px] border-b border-line bg-chrome pl-5 pr-2 font-mono text-[12px] text-ink-muted"
          >
            <span className="dot inline-block h-[9px] w-[9px] flex-none" style={{ background: dot }} />
            {modalLabel(id)}
            <button
              onClick={onClose}
              className="ml-auto flex min-h-[44px] items-center px-3 text-ink-soft transition-colors hover:text-ink-bright"
            >
              close&nbsp;<span aria-hidden>×</span>
            </button>
          </div>
          <PageBody id={id} accent={accent} />
        </section>
      </div>
    </div>
  );
}

/* ── growing and shrinking ─────────────────────────────────────────────── */

/** The outer window, the inner one, and the page itself. */
const layersOf = (el: HTMLElement) => [el.parentElement!.parentElement!, el.parentElement!, el];
const titleOf = (el: Element) => el.querySelector<HTMLElement>("[data-title]")!;

/** How a page looks at this moment, moves in progress included. */
function look(el: HTMLElement) {
  const [outer, inner] = layersOf(el);
  const parts = [...el.querySelectorAll("[data-bar], [data-title], [data-context], [data-content]")];
  return {
    shape: overlap(spotOf(outer), spotOf(inner)),
    opacity: +getComputedStyle(el).opacity,
    title: textSpot(titleOf(el)),
    parts: parts.map((part) => ({ part, opacity: +getComputedStyle(part).opacity })),
  };
}

interface Stage {
  el: HTMLElement;
  was: ReturnType<typeof look>;
  layer: HTMLElement;
  accent: string;
}

const inSight = (box: Element, area: Element) => {
  const b = box.getBoundingClientRect();
  const a = area.getBoundingClientRect();
  return b.bottom > a.top && b.top < a.bottom;
};

/** Changes the shape in which the page shows. */
function reveal(el: HTMLElement, from: Spot, to: Spot, how: Parameters<typeof play>[2]) {
  const whole = spotOf(el);
  const start = windows(from, whole);
  const end = windows(to, whole);
  return layersOf(el).map((layer, i) => play(layer, [start[i], end[i]], how));
}

function grow({ el, was, layer, accent }: Stage, box: HTMLElement): Playing[] {
  const whole = spotOf(el);
  // opened again while it was closing: carry on from there
  const again = was.shape.w < whole.w - 1;
  const from = again ? was.shape : spotOf(box);
  const title = titleOf(el);
  const rest = textSpot(title);
  const start = again ? was.title : textSpot(titleOf(box));
  const travels = sameText(start, rest);
  const time = { duration: PAGE.open };
  // the box's own words stay a moment, so the page does not start out empty
  const words: Playing[] = [];
  if (!again) {
    const old = copyOf(box);
    old.copy.dataset.ghost = travels ? "title" : "";
    words.push(ghost(layer, old, 0.14));
  }

  return [
    ...words,
    ...reveal(el, from, whole, time),
    ...outline(layer, from, whole, {
      accent,
      ...time,
      fade: { delay: PAGE.open * 0.73, duration: 0.2 },
    }),
    ...was.parts.map(({ part, opacity }) =>
      part === title && travels
        ? play(part, [{ transform: shift(start, rest) }, { transform: STILL }], {
            duration: PAGE.title,
          })
        : play(part, [{ opacity: again ? opacity : 0 }, { opacity: 1 }], {
            duration: 0.24,
            // the title passes over the line below it first
            delay: part.matches("[data-context]") ? 0.18 : 0.12,
          }),
    ),
  ];
}

function shrink({ el, was, layer, accent }: Stage, box: HTMLElement): Playing[] {
  const to = spotOf(box);
  const title = titleOf(el);
  const rest = textSpot(title);
  const end = textSpot(titleOf(box));
  // a title that has been scrolled out of sight has nowhere to come from
  const travels = sameText(rest, end) && inSight(title, el);
  // it lands at three quarters, and starts to uncover its box just before
  const arrive = PAGE.close * 0.75;
  const leave = { duration: PAGE.close - 0.2, delay: 0.2 };
  const hold = "both" as const;

  return [
    ...reveal(el, was.shape, to, { duration: arrive, fill: hold }),
    play(el, [{ opacity: was.opacity }, { opacity: 0 }], { ...leave, fill: hold }),
    ...outline(layer, was.shape, to, { accent, duration: arrive, fade: leave }),
    ...was.parts.map(({ part, opacity }) =>
      part === title && travels
        ? play(part, [{ transform: shift(was.title, rest) }, { transform: shift(end, rest) }], {
            duration: arrive,
            fill: hold,
          })
        : play(part, [{ opacity }, { opacity: 0 }], { duration: 0.16, fill: hold }),
    ),
  ];
}
