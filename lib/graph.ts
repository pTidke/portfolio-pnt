import {
  BUILD,
  CERTIFICATES,
  EXPERIENCE,
  HEADLINES,
  PHOTOS,
  PROJECTS,
  SKILLS,
  employer,
  readme,
  skillFile,
} from "./data";
import type { AccentKey, Experience, Fact, GNode, ModalId, Project, ViewId } from "./types";

const roleLine = (e: Experience) =>
  e.client ? `${e.role} · client: ${e.client}` : e.role;
const projectLine = (p: Project) => p.status ?? p.stack.slice(0, 3).join(", ");
const isLive = (p: Project) => p.links?.some((l) => l.kind === "live");
const count = (n: number, label: string): Fact => ({ value: String(n), label });

/* Root source node, anchored on the left of every view. */
export const ROOT: GNode = {
  id: "me",
  kind: "SOURCE",
  title: "Prajwal Tidke",
  label: "src.prajwal",
  sub: "",
  body: "The source everything descends from.",
  detail: "",
  facts: [],
  accent: "blue",
  modal: "about",
};

/* Home: the three main boxes, in the order they should be read. */
export const MAINS: GNode[] = [
  {
    id: "experience",
    kind: "STAGING",
    title: "Experience",
    label: "stg.experience",
    sub: `${EXPERIENCE.length} roles`,
    body: "Roles across finance, enterprise, and research.",
    detail: "TresVista, LTIMindtree and SDSU LINC Lab",
    facts: HEADLINES,
    models: EXPERIENCE.length,
    accent: "teal",
    expandTo: "experience",
  },
  {
    id: "projects",
    kind: "MART",
    title: "Projects",
    label: "mart.projects",
    sub: `${PROJECTS.length} case studies`,
    body: "Things I have built and shipped.",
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
    kind: "SOURCE",
    title: "About",
    label: "src.about",
    sub: "education & skills",
    body: "Who I am and what I work with.",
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
        kind: "SOURCE",
        title: "About me",
        label: "src.about_me",
        sub: "",
        body: "",
        detail: "Summary, focus and links",
        facts: [],
        accent: "blue",
        modal: "about",
      },
      {
        id: "education",
        kind: "SOURCE",
        title: "Education",
        label: "src.education",
        sub: "SDSU",
        body: "Where the fundamentals were forged.",
        detail: "SDSU and IIITDM Jabalpur",
        facts: [{ value: "4.0 / 4.0", label: "master's CGPA" }],
        accent: "blue",
        modal: "education",
      },
      {
        id: "skills",
        kind: "STAGING",
        title: "Skills",
        label: "stg.skills",
        sub: `${SKILLS.length} domains`,
        body: "The full data + AI toolchain.",
        detail: SKILLS.slice(0, 3).map((d) => d.name).join(", "),
        facts: [count(SKILLS.length, "domains")],
        accent: "teal",
        modal: "skills",
      },
      {
        id: "certificates",
        kind: "MART",
        title: "Certificates & awards",
        label: "mart.certificates",
        sub: `${CERTIFICATES.length} certificates & awards`,
        body: "Certifications and awards.",
        detail: "Microsoft, Databricks, dbt Labs, DataCamp",
        facts: [count(CERTIFICATES.length, "earned")],
        accent: "amber",
        modal: "certificates",
      },
      {
        id: "gallery",
        kind: "OUTPUT",
        title: "Photography",
        label: "exp.gallery",
        sub: "off the clock",
        body: "Frames I take away from the keyboard.",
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
      kind: "STAGING",
      title: e.company,
      label: `stg.exp_${i + 1}`,
      sub: e.role,
      body: `${e.role} · ${e.span}`,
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
      kind: "MART",
      title: p.name,
      label: `mart.${p.slug}`,
      sub: p.status ?? "case study",
      body: p.problem,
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
