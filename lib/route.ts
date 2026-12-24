import { EXPERIENCE, PROJECTS, SKILLS, skillFile } from "./data";
import type { ModalId, ViewId } from "./types";

/* Every place on the site has an address, kept in the URL hash so the page
   stays a single static document: #projects, #projects/ragnaroq, #contact. */

export interface Place {
  view: ViewId;
  modal: ModalId | null;
}

const HOME: Place = { view: "overview", modal: null };

const stem = (file: string) => file.replace(/\.[a-z]+$/, "").replace(/_/g, "-");

/** Pages with a fixed address, and the section that holds each one's box.
 *  Contact has no box: opened from a link, it sits over the home screen. */
const FIXED: { hash: string; modal: ModalId; view: ViewId }[] = [
  { hash: "readme", modal: "about", view: "about" },
  { hash: "contact", modal: "contact", view: "overview" },
  { hash: "education", modal: "education", view: "about" },
  { hash: "skills", modal: "skills", view: "about" },
  { hash: "certificates", modal: "certificates", view: "about" },
  { hash: "photography", modal: "gallery", view: "about" },
];

const LISTS: { prefix: string; view: ViewId; kind: "proj" | "exp" | "skill"; names: string[] }[] = [
  { prefix: "projects", view: "projects", kind: "proj", names: PROJECTS.map((p) => stem(p.file)) },
  { prefix: "experience", view: "experience", kind: "exp", names: EXPERIENCE.map((e) => stem(e.file)) },
  { prefix: "skills", view: "about", kind: "skill", names: SKILLS.map((s) => stem(skillFile(s))) },
];

/** Address for a place, with its leading "#", or "" for the home view. */
export function toHash({ view, modal }: Place): string {
  if (!modal) return view === "overview" ? "" : `#${view}`;
  const fixed = FIXED.find((f) => f.modal === modal);
  if (fixed) return `#${fixed.hash}`;
  const [kind, n] = modal.split(":");
  const list = LISTS.find((l) => l.kind === kind)!;
  return `#${list.prefix}/${list.names[Number(n)]}`;
}

/** Place for an address. Anything unknown is the home view. */
export function fromHash(hash: string): Place {
  const [head, name] = hash.replace(/^#/, "").toLowerCase().split("/");
  if (name) {
    const list = LISTS.find((l) => l.prefix === head);
    const i = list ? list.names.indexOf(name) : -1;
    return list && i >= 0 ? { view: list.view, modal: `${list.kind}:${i}` } : HOME;
  }
  const fixed = FIXED.find((f) => f.hash === head);
  if (fixed) return { view: fixed.view, modal: fixed.modal };
  if (head === "about" || head === "experience" || head === "projects") {
    return { view: head, modal: null };
  }
  return HOME;
}

/** Where a page opens: over the section that holds its box. Contact has none,
 *  so it stays with the section it was opened from. */
export function placeFor(modal: ModalId, from: ViewId): Place {
  if (modal === "contact") return { view: from, modal };
  const fixed = FIXED.find((f) => f.modal === modal);
  const kind = modal.split(":")[0];
  return { view: fixed?.view ?? LISTS.find((l) => l.kind === kind)!.view, modal };
}

/** One level up: a page to its section, a section to home. */
export function closeOf({ view, modal }: Place): Place {
  return modal ? { view, modal: null } : HOME;
}

/** The box a page grows from. One skill domain shares the Skills box. */
export function boxOf(modal: ModalId): ModalId | null {
  if (modal === "contact") return null;
  return modal.startsWith("skill:") ? "skills" : modal;
}

export const samePlace = (a: Place, b: Place) =>
  a.view === b.view && a.modal === b.modal;

/** What the browser history holds for one step. */
export interface Entry {
  place: Place;
  /** addresses of the steps before it, newest last */
  before: string[];
}

export type Step = "none" | "push" | "replace" | "back";

/** What a move does to the browser history. Opening anything adds a step.
 *  Closing never does: it goes back when that lands in the right place, and
 *  otherwise takes over the step it closes. */
export function stepFor(entry: Entry, next: Place): { step: Step; entry: Entry } {
  const { place, before } = entry;
  if (samePlace(place, next)) return { step: "none", entry };
  if (!samePlace(closeOf(place), next)) {
    return { step: "push", entry: { place: next, before: [...before, toHash(place)] } };
  }
  return before.length > 0 && before[before.length - 1] === toHash(next)
    ? { step: "back", entry: { place: next, before: before.slice(0, -1) } }
    : { step: "replace", entry: { place: next, before } };
}
