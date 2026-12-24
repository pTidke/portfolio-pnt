import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { load } from "../lib/load.mjs";
import { close, launch, open } from "./open.mjs";

const { CERTIFICATES, EDUCATION, EXPERIENCE, PROJECTS, SKILLS, profile, readme } = load("lib/data.ts");
const { toHash, placeFor } = load("lib/route.ts");
const { pageContext, pageTitle } = load("lib/graph.ts");

/** Every fact the site's content holds for a page: its text, and its links. */
function factsFor(id) {
  const [kind, n] = id.split(":");
  const tidy = (text, links = []) => ({ text: text.filter(Boolean), links: links.filter(Boolean) });
  if (kind === "proj") {
    const p = PROJECTS[n];
    return tidy(
      [p.name, p.status, p.problem, p.approach, p.outcome, ...p.stack, ...p.metrics.flatMap((m) => [m.value, m.label]), ...(p.links ?? []).map((l) => l.label)],
      (p.links ?? []).map((l) => l.href),
    );
  }
  if (kind === "exp") {
    const e = EXPERIENCE[n];
    return tidy(
      [e.role, e.company, e.client, e.span, e.body, ...e.stack, e.tenure, e.product, e.domain, ...e.columns.flatMap((c) => [c.label, c.value]), e.link?.label],
      [e.link?.href],
    );
  }
  if (kind === "skill") return tidy([SKILLS[n].name, ...SKILLS[n].tools]);
  if (id === "skills") return tidy(SKILLS.flatMap((d) => [d.name, ...d.tools]));
  if (id === "education") return tidy(EDUCATION.flatMap((e) => [e.school, e.degree, e.span, e.detail, ...e.coursework]));
  if (id === "certificates")
    return tidy(CERTIFICATES.flatMap((c) => [c.title, c.issuer, c.span]), CERTIFICATES.map((c) => c.href));
  if (id === "about")
    return tidy(
      [readme.tagline, ...readme.summary, ...readme.glance.flat(), ...readme.stack, ...readme.links.map((l) => l.label)],
      readme.links.map((l) => l.href),
    );
  if (id === "contact")
    return tidy(
      [profile.statusOpen, profile.email, profile.github, profile.linkedin],
      [`mailto:${profile.email}`, `https://${profile.github}`, `https://${profile.linkedin}`, ".pdf"],
    );
  return tidy(["What I shoot when I'm away from the keyboard."], ["https://www.instagram.com/clickoftime/"]);
}

const PAGES = [
  ...PROJECTS.map((_, i) => `proj:${i}`),
  ...EXPERIENCE.map((_, i) => `exp:${i}`),
  ...SKILLS.map((_, i) => `skill:${i}`),
  "about", "education", "skills", "certificates", "gallery", "contact",
];
const squash = (s) => s.replace(/\s+/g, " ");

describe("pages", { concurrency: 4 }, () => {
  let browser;
  before(async () => { browser = await launch(); });
  after(() => browser.close());

  for (const w of [1440, 390])
    for (const id of PAGES) {
      const hash = toHash(placeFor(id, "overview"));
      test(`${w}px ${hash} keeps every fact and drops the code`, async () => {
        const p = await open(browser, { w, hash, touch: w < 700 });
        const page = p.locator(`[data-page="${id}"]`);
        await page.waitFor();
        const text = squash(await page.innerText());
        const facts = factsFor(id);
        for (const s of [pageTitle(id), pageContext(id), ...facts.text]) assert.ok(text.includes(squash(s)), `missing: ${s}`);
        const hrefs = await page.locator("a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
        for (const s of facts.links) assert.ok(hrefs.some((h) => h.endsWith(s)), `missing link: ${s}`);
        assert.doesNotMatch(text, /COMPILED|\{\{|select |depends_on|models \//);
        assert.equal(await page.locator("h1").innerText(), pageTitle(id));
        assert.deepEqual(p.errors, []);
        await close(p);
      });
    }

  test("the photo page shows every photo with a description", async () => {
    const { PHOTOS } = load("lib/data.ts");
    const p = await open(browser, { hash: "#photography" });
    await p.locator("[data-page] img").nth(PHOTOS.length - 1).waitFor(); // the grid draws once it knows its width
    const alts = await p.locator("[data-page] img").evaluateAll((is) => is.map((i) => i.alt));
    assert.equal(alts.length, PHOTOS.length);
    assert.ok(alts.every((a) => a.length > 10));
    await close(p);
  });
});
