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

/** Dialogs with a fixed address. The graph view behind each one is what a
 *  visitor sees when they arrive by link and then close the dialog. */
const FIXED: { hash: string; modal: ModalId; view: ViewId }[] = [
  { hash: "readme", modal: "about", view: "overview" },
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
