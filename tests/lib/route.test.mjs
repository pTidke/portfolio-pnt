import assert from "node:assert/strict";
import { test } from "node:test";
import { load } from "./load.mjs";

const { boxOf, closeOf, fromHash, placeFor, stepFor, toHash } = load("lib/route.ts");
const { TREE } = load("lib/data.ts");

const at = (hash, before = []) => ({ place: fromHash(hash), before });
const leaves = (nodes) => nodes.flatMap((n) => (n.children ? leaves(n.children) : n.modal ? [n.modal] : []));

test("opening a section, a page, or one page from another adds a step", () => {
  assert.equal(stepFor(at(""), fromHash("#projects")).step, "push");
  assert.equal(stepFor(at("#projects", [""]), fromHash("#projects/ragnaroq")).step, "push");
  assert.equal(stepFor(at("#projects/ragnaroq", ["", "#projects"]), fromHash("#projects/medi-vu")).step, "push");
});

test("an added step remembers the one before it", () => {
  const { entry } = stepFor(at("#projects", [""]), fromHash("#projects/ragnaroq"));
  assert.deepEqual(entry, { place: fromHash("#projects/ragnaroq"), before: ["", "#projects"] });
});

test("closing goes back when the step before is where it lands", () => {
  const { step, entry } = stepFor(at("#projects/ragnaroq", ["", "#projects"]), fromHash("#projects"));
  assert.equal(step, "back");
  assert.deepEqual(entry, { place: fromHash("#projects"), before: [""] });
});

test("closing replaces the page's step otherwise", () => {
  const { step, entry } = stepFor(at("#projects/ragnaroq", ["", "#experience"]), fromHash("#projects"));
  assert.equal(step, "replace");
  assert.deepEqual(entry, { place: fromHash("#projects"), before: ["", "#experience"] });
  assert.equal(stepFor(at("#projects/ragnaroq"), fromHash("#projects")).step, "replace");
});

test("going up from a section to home counts as closing", () => {
  assert.equal(stepFor(at("#projects", [""]), fromHash("")).step, "back");
  assert.equal(stepFor(at("#projects"), fromHash("")).step, "replace");
});

test("going home straight from a page adds a step", () => {
  assert.equal(stepFor(at("#projects/ragnaroq", ["", "#projects"]), fromHash("")).step, "push");
});

test("staying put does nothing", () => {
  const entry = at("#about", [""]);
  assert.deepEqual(stepFor(entry, fromHash("#about")), { step: "none", entry });
});

test("a page belongs to the section that holds its box", () => {
  assert.equal(fromHash("#readme").view, "about");
  assert.equal(placeFor("proj:0", "experience").view, "projects");
  assert.equal(placeFor("skill:3", "projects").view, "about");
  assert.equal(placeFor("about", "overview").view, "about");
});

test("contact stays with the section it was opened from", () => {
  assert.equal(placeFor("contact", "projects").view, "projects");
  assert.equal(fromHash("#contact").view, "overview");
});

test("closing goes up one level", () => {
  assert.deepEqual(closeOf(fromHash("#projects/ragnaroq")), fromHash("#projects"));
  assert.deepEqual(closeOf(fromHash("#projects")), fromHash(""));
  assert.deepEqual(closeOf(fromHash("")), fromHash(""));
});

test("a skill domain's page closes into the Skills box, and contact has no box", () => {
  assert.equal(boxOf("proj:0"), "proj:0");
  assert.equal(boxOf("skill:3"), "skills");
  assert.equal(boxOf("contact"), null);
});

test("every address survives a round trip", () => {
  const places = [
    ...["overview", "experience", "projects", "about"].map((view) => ({ view, modal: null })),
    ...leaves(TREE).map((modal) => placeFor(modal, "overview")),
    placeFor("skills", "overview"),
  ];
  assert.ok(places.length > 20);
  for (const place of places) assert.deepEqual(fromHash(toHash(place)), place);
});

test("addresses people may already have still work", () => {
  for (const [hash, modal] of [["#projects/ragnaroq", "proj:0"], ["#skills/ai-systems", "skill:5"], ["#readme", "about"], ["#photography", "gallery"]])
    assert.equal(fromHash(hash).modal, modal, hash);
});

test("an unknown address is home", () => {
  assert.deepEqual(fromHash("#projects/wildfire"), { view: "overview", modal: null });
});
