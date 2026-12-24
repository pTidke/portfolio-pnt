import assert from "node:assert/strict";
import { test } from "node:test";
import { load } from "./load.mjs";

const { BUILD, CERTIFICATES, EXPERIENCE, PHOTOS, PROJECTS, SKILLS, readme } = load("lib/data.ts");
const { MAINS, SUB, modalNav, pageContext, pageFacts, pageTitle, roleFacts } = load("lib/graph.ts");

const values = (facts) => facts.map((f) => f.value);
const labels = (facts) => facts.map((f) => f.label);

test("home boxes come in reading order", () => {
  assert.deepEqual(MAINS.map((m) => m.id), ["experience", "projects", "about"]);
});

test("home boxes carry their headline numbers", () => {
  const live = PROJECTS.filter((p) => p.links?.some((l) => l.kind === "live")).length;
  assert.deepEqual(MAINS.map((m) => values(m.facts)), [
    ["5+ years", "$650K", "1.2 TB"],
    [String(PROJECTS.length), String(live)],
    ["M.S.", String(CERTIFICATES.length)],
  ]);
  assert.deepEqual(MAINS.map((m) => labels(m.facts)), [
    ["building pipelines", "saved a year", "moved a day"],
    ["case studies", "live to try"],
    ["Big Data Analytics", "certificates & awards"],
  ]);
});

test("the headline numbers restate facts written elsewhere", () => {
  const columns = EXPERIENCE.flatMap((e) => e.columns.map((c) => c.value));
  assert.ok(readme.summary.join(" ").includes("5+ years"));
  assert.ok(columns.includes("$650K/year"));
  assert.ok(columns.includes("1.2 TB/day"));
});

test("home boxes name what is inside", () => {
  assert.deepEqual(MAINS.map((m) => m.detail), [
    "TresVista, LTIMindtree and SDSU LINC Lab",
    `${PROJECTS.slice(0, 3).map((p) => p.name).join(", ")} and more`,
    "Education, skills and certificates",
  ]);
});

test("the boxes' model counts add up to the build total", () => {
  assert.equal(MAINS.reduce((n, m) => n + m.models, 0), BUILD.pass);
  assert.equal(MAINS[0].models, EXPERIENCE.length);
  assert.equal(MAINS[1].models, PROJECTS.length);
});

test("each role's highlight restates one of its columns", () => {
  for (const e of EXPERIENCE) {
    const column = e.columns.find((c) => c.label === e.highlight.column);
    for (const n of e.highlight.value.match(/[\d.]+/g)) assert.ok(column.value.includes(n), `${e.file}: ${n}`);
  }
});

test("role boxes show employer, role and client, and one result", () => {
  assert.deepEqual(SUB.experience.children.map((c) => [c.title, c.detail, c.facts[0].value, c.facts[0].label]), [
    ["SDSU · LINC Lab", "Graduate AI Data Engineer", "3.8s → 1.7s", "p95 latency"],
    ["TresVista", "Senior Data Engineer · client: CPP Investments", "1.2 TB/day", "ingestion volume"],
    ["LTIMindtree", "Senior Data Engineer · client: Carrier Global", "$650K/year", "operating savings"],
    ["LTIMindtree", "Data Engineer · client: Carrier Global", "-80%", "regulatory reporting timelines"],
  ]);
});

test("project boxes show status or tools, and the accented metric", () => {
  const [ragnaroq, allyvation] = SUB.projects.children;
  assert.equal(ragnaroq.detail, "Python, Tesseract OCR, BM25");
  assert.equal(allyvation.detail, "private · pre-launch");
  SUB.projects.children.forEach((c, i) => {
    const metric = PROJECTS[i].metrics.find((m) => m.accent);
    assert.deepEqual(c.facts, [{ value: metric.value, label: metric.label }]);
  });
});

test("about has five boxes", () => {
  assert.deepEqual(SUB.about.children.map((c) => [c.title, c.detail, ...values(c.facts), ...labels(c.facts), c.accent]), [
    ["About me", "Summary, focus and links", "blue"],
    ["Education", "SDSU and IIITDM Jabalpur", "4.0 / 4.0", "master's CGPA", "blue"],
    ["Skills", SKILLS.slice(0, 3).map((s) => s.name).join(", "), String(SKILLS.length), "domains", "teal"],
    ["Certificates & awards", "Microsoft, Databricks, dbt Labs, DataCamp", String(CERTIFICATES.length), "earned", "amber"],
    ["Photography", "Off the clock", String(PHOTOS.length), "photos", "violet"],
  ]);
});

test("a role page leads with its highlight and up to three other short results", () => {
  assert.deepEqual(roleFacts(EXPERIENCE[1]), [
    { value: "1.2 TB/day", label: "ingestion volume" },
    { value: "$550B+ fund-of-funds", label: "AUM supported" },
    { value: "$42K/year", label: "compute savings" },
    { value: "38% faster", label: "query latency" },
  ]);
  for (const e of EXPERIENCE) assert.ok(roleFacts(e).length >= 2 && roleFacts(e).length <= 4, e.file);
});

test("a page's title is its box's title, so it can travel", () => {
  for (const view of Object.values(SUB)) for (const c of view.children) assert.equal(pageTitle(c.modal), c.title);
  assert.equal(pageTitle("contact"), "Contact");
  assert.equal(pageTitle("skill:0"), SKILLS[0].name);
});

test("a page's context line and numbers", () => {
  assert.equal(pageContext("exp:1"), "Senior Data Engineer · client: CPP Investments · Oct 2023 — Aug 2024");
  assert.equal(pageContext("proj:0"), "Python, Tesseract OCR, BM25");
  assert.equal(pageContext("about"), readme.tagline);
  assert.equal(pageContext("skill:0"), `${SKILLS[0].tools.length} tools`);
  assert.equal(pageContext("contact"), "Let's build something you can trust.");
  assert.deepEqual(values(pageFacts("proj:0")), PROJECTS[0].metrics.map((m) => m.value));
  assert.deepEqual(pageFacts("exp:1"), roleFacts(EXPERIENCE[1]));
  assert.deepEqual(values(pageFacts("gallery")), [String(PHOTOS.length)]);
  assert.deepEqual(pageFacts("contact"), []);
  assert.deepEqual(pageFacts("skill:0"), []);
});

test("the navigation marks the section a page belongs to", () => {
  assert.deepEqual(
    ["exp:0", "proj:0", "about", "education", "skills", "skill:2", "certificates", "gallery", "contact"].map(modalNav),
    ["experience", "projects", "about", "about", "about", "about", "about", "about", "contact"],
  );
});
