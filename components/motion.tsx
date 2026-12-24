import type { Transition } from "framer-motion";

/* One easing for everything that settles: quick to start, slow to finish. */
export const EASE = [0.22, 1, 0.36, 1] as const;
const EASE_CSS = `cubic-bezier(${EASE.join()})`;

export const springSoft: Transition = {
  type: "spring",
  stiffness: 260,
  damping: 30,
};

/* Timings in seconds. `lead` is the pause before the first pulse, `gap` the
   time between two pulses, `fill` how long one box takes to light up. */
export interface Pace {
  lead: number;
  gap: number;
  fill: number;
}
export const OPENING: Pace = { lead: 0.26, gap: 0.19, fill: 0.52 };
export const SECTION = { lead: 0.23, gap: 0.045, fill: 0.3, move: 0.46 };
export const PAGE = { open: 0.52, close: 0.38, fade: 0.18 };

/** How long a pulse takes to run down a line of this many pixels. */
export const pulseTime = (px: number) => Math.max(0.24, px / 1150);

export interface Playing {
  finished: Promise<void>;
  /** ends it at once, in the finished state */
  stop: () => void;
}

export const calm = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The one way to start a scripted animation. With reduced motion it does
 *  nothing and resolves at once. Times are in seconds. */
export function play(
  el: Element,
  keyframes: Keyframe[],
  { duration, delay = 0, easing = EASE_CSS, fill = "backwards" }: {
    duration: number;
    delay?: number;
    easing?: string;
    fill?: FillMode;
  },
): Playing {
  if (calm()) return { finished: Promise.resolve(), stop: () => {} };
  const run = el.animate(keyframes, {
    duration: duration * 1000,
    delay: delay * 1000,
    easing,
    fill,
  });
  const end = () => {};
  return { finished: run.finished.then(end, end), stop: () => run.cancel() };
}
