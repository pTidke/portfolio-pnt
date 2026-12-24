import { calm, play, type Playing } from "./motion";

/* What moves between two screens, measured on the screen itself, so a move that
   is interrupted carries on from where it had got to. */

export interface Spot {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function spotOf(el: Element): Spot {
  const r = el.getBoundingClientRect();
  return { x: r.x, y: r.y, w: r.width, h: r.height };
}

/** The part that both show. */
export function overlap(a: Spot, b: Spot): Spot {
  const x = Math.max(a.x, b.x);
  const y = Math.max(a.y, b.y);
  return {
    x,
    y,
    w: Math.min(a.x + a.w, b.x + b.w) - x,
    h: Math.min(a.y + a.h, b.y + b.h) - y,
  };
}

/** Shows only `part` of a page that fills `whole`. Two windows of that size, one
 *  inside the other, slide so that they overlap in just that part: the outer one
 *  sets its top left corner, the inner one its bottom right. The page slides the
 *  other way and so stays where it is. Sliding alone, with no clipping to animate,
 *  keeps the page, its title and its outline on one thread and in step. */
export function windows(part: Spot, whole: Spot) {
  const near = { x: part.x - whole.x, y: part.y - whole.y };
  const far = {
    x: whole.x + whole.w - part.x - part.w,
    y: whole.y + whole.h - part.y - part.h,
  };
  const slide = (x: number, y: number) => ({ transform: `translate(${x}px, ${y}px)` });
  return [
    slide(near.x, near.y),
    slide(-near.x - far.x, -near.y - far.y),
    slide(far.x, far.y),
  ];
}

export interface TextSpot extends Spot {
  text: string;
  /** size of the letters on screen */
  size: number;
  lines: number;
}

export function textSpot(el: HTMLElement): TextSpot {
  const spot = spotOf(el);
  const css = getComputedStyle(el);
  return {
    ...spot,
    text: el.textContent ?? "",
    size: (parseFloat(css.fontSize) * spot.h) / el.offsetHeight,
    lines: Math.round(el.offsetHeight / parseFloat(css.lineHeight)),
  };
}

/** The same words, broken the same way, can travel from one place to the other. */
export const sameText = (a: TextSpot, b: TextSpot) =>
  a.text === b.text && a.lines === b.lines;

/** Puts text that rests at `rest` where `at` is, keeping it on its middle line.
 *  The element's transform origin is its top left corner. */
export function shift(at: TextSpot, rest: TextSpot) {
  const scale = at.size / rest.size;
  const y = at.y + at.h / 2 - (rest.y + (rest.h * scale) / 2);
  return `translate(${at.x - rest.x}px, ${y}px) scale(${scale})`;
}
export const STILL = "translate(0px, 0px) scale(1)";

interface Fade {
  delay: number;
  duration: number;
}

const EDGES = ["top", "right", "bottom", "left"] as const;

/** An outline that changes from one shape to another, then fades. It is four
 *  thin bars that slide and stretch lengthwise, so its thickness never changes.
 *  With `panel` it also carries the box's background. */
export function outline(
  layer: HTMLElement,
  from: Spot,
  to: Spot,
  {
    accent,
    panel = false,
    duration,
    fade,
  }: { accent: string; panel?: boolean; duration: number; fade: Fade },
): Playing[] {
  if (calm()) return [];
  const origin = layer.getBoundingClientRect();
  const frame = document.createElement("div");
  frame.dataset.frame = "";
  frame.className = "frame";
  frame.style.cssText = `left:${to.x - origin.x}px;top:${to.y - origin.y}px;width:${to.w}px;height:${to.h}px;--node:${accent}`;

  const wide = from.w / to.w;
  const tall = from.h / to.h;
  const near = { x: from.x - to.x, y: from.y - to.y };
  const far = { x: from.x + from.w - to.x - to.w, y: from.y + from.h - to.y - to.h };
  const start = {
    top: `translate(${near.x}px, ${near.y}px) scale(${wide}, 1)`,
    bottom: `translate(${near.x}px, ${far.y}px) scale(${wide}, 1)`,
    left: `translate(${near.x}px, ${near.y}px) scale(1, ${tall})`,
    right: `translate(${far.x}px, ${near.y}px) scale(1, ${tall})`,
  };
  const playing: Playing[] = [];
  const part = (name: string, transform: string) => {
    const el = document.createElement("i");
    el.dataset.edge = name;
    frame.append(el);
    playing.push(
      play(el, [{ transform }, { transform: "translate(0px, 0px) scale(1, 1)" }], { duration }),
    );
  };
  layer.append(frame);
  if (panel) part("panel", `translate(${near.x}px, ${near.y}px) scale(${wide}, ${tall})`);
  for (const edge of EDGES) part(edge, start[edge]);

  const end = play(frame, [{ opacity: 1 }, { opacity: 0 }], { ...fade, fill: "both" });
  end.finished.then(() => frame.remove());
  return [...playing, end];
}

/** A copy of something that has left, fading where it stood. */
export function ghost(layer: HTMLElement, { copy, spot }: Copy, duration: number): Playing {
  const origin = layer.getBoundingClientRect();
  Object.assign(copy.style, {
    position: "absolute",
    margin: "0",
    left: `${spot.x - origin.x}px`,
    top: `${spot.y - origin.y}px`,
    width: `${spot.w}px`,
    height: `${spot.h}px`,
  });
  layer.append(copy);
  const fade = play(copy, [{ opacity: 1 }, { opacity: 0 }], { duration, fill: "both" });
  fade.finished.then(() => copy.remove());
  return fade;
}

type Leaving = HTMLElement | SVGSVGElement;
export interface Copy {
  copy: Leaving;
  spot: Spot;
}
export function copyOf(el: Leaving): Copy {
  const copy = el.cloneNode(true) as Leaving;
  // it must not be taken for the real one while it fades
  for (const { name } of [...copy.attributes])
    if (name.startsWith("data-")) copy.removeAttribute(name);
  return { copy, spot: spotOf(el) };
}
