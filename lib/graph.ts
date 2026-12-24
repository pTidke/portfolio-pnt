import {
  BUILD,
  CERTIFICATES,
  EXPERIENCE,
  HEADLINES,
  PHOTOS,
  PROJECTS,
  SKILLS,
  readme,
  skillFile,
} from "./data";
import type { AccentKey, Experience, Fact, GNode, ModalId, Project, ViewId } from "./types";

const roleLine = (e: Experience) =>
  e.client ? `${e.role} · client: ${e.client}` : e.role;
const projectLine = (p: Project) => p.status ?? p.stack.slice(0, 3).join(", ");
const isLive = (p: Project) => p.links?.some((l) => l.kind === "live");
const count = (n: number, label: string): Fact => ({ value: String(n), label });

/* Home: the three main boxes, in the order they should be read. */
export const MAINS: GNode[] = [
  {
    id: "experience",
    title: "Experience",
    detail: "TresVista, LTIMindtree and SDSU LINC Lab",
    facts: HEADLINES,
    models: EXPERIENCE.length,
    accent: "teal",
    expandTo: "experience",
  },
  {
    id: "projects",
    title: "Projects",
    detail: `${PROJECTS.slice(0, 3).map((p) => p.name).join(", ")} and more`,
    facts: [
      count(PROJECTS.length, "case studies"),
      count(PROJECTS.filter(isLive).length, "live to try"),
    ],
    models: PROJECTS.length,
    accent: "amber",
    expandTo: "projects",
  },
  {
    id: "about",
    title: "About",
    detail: "Education, skills and certificates",
    facts: [
      { value: "M.S.", label: "Big Data Analytics" },
      count(CERTIFICATES.length, "certificates & awards"),
    ],
    models: BUILD.pass - EXPERIENCE.length - PROJECTS.length,
    accent: "blue",
    expandTo: "about",
  },
];

type SubView = { parentId: string; children: GNode[] };

export const SUB: Record<Exclude<ViewId, "overview">, SubView> = {
  about: {
    parentId: "about",
    children: [
      {
        id: "readme",
        title: "About me",
        detail: "Summary, focus and links",
        facts: [],
        accent: "blue",
        modal: "about",
      },
      {
        id: "education",
        title: "Education",
        detail: "SDSU and IIITDM Jabalpur",
        facts: [{ value: "4.0 / 4.0", label: "master's CGPA" }],
        accent: "blue",
        modal: "education",
      },
      {
        id: "skills",
        title: "Skills",
        detail: SKILLS.slice(0, 3).map((d) => d.name).join(", "),
        facts: [count(SKILLS.length, "domains")],
        accent: "teal",
        modal: "skills",
      },
      {
        id: "certificates",
        title: "Certificates & awards",
        detail: "Microsoft, Databricks, dbt Labs, DataCamp",
        facts: [count(CERTIFICATES.length, "earned")],
        accent: "amber",
        modal: "certificates",
      },
      {
        id: "gallery",
        title: "Photography",
        detail: "Off the clock",
        facts: [count(PHOTOS.length, "photos")],
        accent: "violet",
        modal: "gallery",
      },
    ],
  },
  experience: {
    parentId: "experience",
    children: EXPERIENCE.map((e, i) => ({
      id: `exp${i}`,
      title: e.company,
      detail: roleLine(e),
      facts: [{ value: e.highlight.value, label: e.highlight.label }],
      accent: "teal",
      modal: `exp:${i}` as const,
    })),
  },
  projects: {
    parentId: "projects",
    children: PROJECTS.map((p, i) => ({
      id: p.id,
      title: p.name,
      detail: projectLine(p),
      facts: p.metrics.filter((m) => m.accent).map(({ value, label }) => ({ value, label })),
      accent: "amber",
      modal: `proj:${i}` as const,
    })),
  },
};

/* The main node that owns a given sub-view (for the morph + breadcrumb). */
export function mainFor(view: Exclude<ViewId, "overview">): GNode {
  return MAINS.find((m) => m.id === SUB[view].parentId)!;
}

/* Breadcrumb label for a view. */
export const VIEW_LABEL: Record<ViewId, string> = {
  overview: "home",
  experience: "experience",
  projects: "projects",
  about: "about",
};

/* The file name of a page, for the breadcrumb and its title bar. */
export function modalLabel(id: ModalId): string {
  if (id === "about") return "about.md";
  if (id === "contact") return "contact.md";
  if (id === "education") return "education.sql";
  if (id === "skills") return "skills.yml";
  if (id === "certificates") return "certificates.sql";
  if (id === "gallery") return "gallery.parquet";
  const [kind, nStr] = id.split(":");
  const i = Number(nStr);
  if (kind === "proj") return PROJECTS[i].file;
  if (kind === "exp") return EXPERIENCE[i].file;
  if (kind === "skill") return skillFile(SKILLS[i]);
  return "";
}

/* ── what a page says at its top ───────────────────────────────────────── */
const SHORT = 22; // characters that still read as a headline number

/** The role's highlight, then up to three other results short enough to scan. */
export function roleFacts(e: Experience): Fact[] {
  const rest = e.columns.filter(
    (c) =>
      c.label !== e.highlight.column &&
      c.value.length < SHORT &&
      !c.value.endsWith(c.label),
  );
  return [
    { value: e.highlight.value, label: e.highlight.label },
    ...rest.slice(0, 3).map((c) => ({
      value: c.value,
      label: c.label.replace(/_/g, " ").replace(/^aum\b/, "AUM"),
    })),
  ];
}

const boxFor = (id: ModalId): GNode | undefined =>
  Object.values(SUB)
    .flatMap((v) => v.children)
    .find((c) => c.modal === id);

const indexed = (id: ModalId): [kind: string, i: number] => {
  const [kind, n] = id.split(":");
  return [kind, Number(n)];
};

/** The page's title is its box's title, so the words can travel between them. */
export function pageTitle(id: ModalId): string {
  const box = boxFor(id);
  if (box) return box.title;
  const [kind, i] = indexed(id);
  return kind === "skill" ? SKILLS[i].name : "Contact";
}

/** A page takes its box's colour. */
export function pageAccent(id: ModalId): AccentKey {
  const [kind, i] = indexed(id);
  return boxFor(id)?.accent ?? (kind === "skill" ? SKILLS[i].accent! : "green");
}

/** One line of context under a page's title. */
export function pageContext(id: ModalId): string {
  if (id === "about") return readme.tagline;
  if (id === "contact") return "Let's build something you can trust.";
  const [kind, i] = indexed(id);
  if (kind === "skill") return `${SKILLS[i].tools.length} tools`;
  const line = boxFor(id)!.detail;
  return kind === "exp" ? `${line} · ${EXPERIENCE[i].span}` : line;
}

/** The headline numbers across the top of a project or role page. */
export function pageFacts(id: ModalId): Fact[] {
  const [kind, i] = indexed(id);
  if (kind === "proj") return PROJECTS[i].metrics;
  if (kind === "exp") return roleFacts(EXPERIENCE[i]);
  return [];
}

/* ── main navigation ───────────────────────────────────────────────────── */
export type NavKey = "experience" | "projects" | "about" | "contact";

/** The navigation link that is lit while a page is open. */
export function modalNav(id: ModalId): NavKey {
  if (id === "contact") return "contact";
  const [kind] = indexed(id);
  return kind === "proj" ? "projects" : kind === "exp" ? "experience" : "about";
}
