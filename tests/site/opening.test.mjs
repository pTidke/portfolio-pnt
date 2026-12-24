import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { load } from "../lib/load.mjs";
import { URL, close, launch, open } from "./open.mjs";

const { BUILD } = load("lib/data.ts"), { MAINS } = load("lib/graph.ts");
const ORDER = ["experience", "projects", "about"];

/** Notes on every frame which boxes show their numbers, and the count. */
function record() {
  window.seen = [];
  const look = () => {
    const boxes = [...document.querySelectorAll("[data-box]:not([data-parent])")];
    const now = {
      home: boxes[0]?.dataset.box === "experience",
      lit: boxes
        .filter((b) => [...b.querySelectorAll("[data-figure]")].every((f) => /^none$|^inset\(0px\)$/.test(getComputedStyle(f).clipPath)))
        .map((b) => b.dataset.box),
      pass: [...document.querySelectorAll("[data-pass]")].filter((e) => e.checkVisibility({ visibilityProperty: true })).map((e) => +e.textContent.match(/\d+/)[0])[0] ?? null,
    };
    const last = window.seen.at(-1);
    if (boxes.length && JSON.stringify({ ...last, at: 0 }) !== JSON.stringify({ ...now, at: 0 })) window.seen.push({ ...now, at: performance.now() });
    requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
}
/** Makes the page think it is in a background tab until told otherwise. */
function behind() {
  window.away = true;
  Object.defineProperty(document, "hidden", { get: () => window.away });
  Object.defineProperty(document, "visibilityState", { get: () => (window.away ? "hidden" : "visible") });
}
const turn = (p, away) => p.evaluate((a) => { window.away = a; document.dispatchEvent(new Event("visibilitychange")); }, away);
const seen = (p) => p.evaluate(() => window.seen);
const waiting = (p) => p.locator('[data-state="waiting"]').first().waitFor();
const done = (p) => p.waitForFunction((n) => window.seen.at(-1)?.lit.length === n[0] && [null, n[1]].includes(window.seen.at(-1).pass), [ORDER.length, BUILD.pass], { timeout: 5000 });
const finishedNow = async (p) => {
  await p.waitForTimeout(100);
  const last = (await seen(p)).at(-1);
  assert.deepEqual([last.lit, last.pass], [ORDER, BUILD.pass]);
  assert.equal(await p.locator('[data-state="waiting"]').count(), 0);
};

describe("the opening", { concurrency: 4 }, () => {
  let browser;
  before(async () => { browser = await launch(); });
  after(() => browser.close());
  const it = (name, options, run) =>
    test(name, async () => {
      const p = await open(browser, { played: false, init: record, ...options });
      await run(p);
      assert.deepEqual(p.errors, []);
      await close(p);
    });
  const both = (name, options, run) => {
    it(name, options, run);
    it(`phone: ${name}`, { w: 390, h: 844, touch: true, ...options }, run);
  };

  both("the boxes wait, then light in order while the count climbs", {}, async (p) => {
    await waiting(p);
    const from = await p.evaluate(() => performance.now());
    await done(p);
    const frames = await seen(p);
    assert.deepEqual(frames[0].lit, []);
    assert.ok(frames.at(-1).at - from < 2500, `${frames.at(-1).at - from} ms`);
    for (const f of frames) assert.deepEqual(f.lit, ORDER.slice(0, f.lit.length));
    const counts = frames.map((f) => f.pass).filter((n) => n !== null);
    assert.equal(counts[0], 0);
    assert.equal(counts.at(-1), BUILD.pass);
    assert.deepEqual(counts, [...counts].sort((a, b) => a - b));
    assert.ok(new Set(counts).size > 2);
    // it counts a box once its numbers are there, give or take a frame
    const models = (ids) => MAINS.filter((m) => ids.includes(m.id)).reduce((n, m) => n + (m.models ?? 0), 0);
    frames.forEach((f, i) => {
      const next = frames[i + 1];
      const lit = next && next.at - f.at < 60 ? next.lit : f.lit;
      if (lit.length < ORDER.length) assert.ok(f.pass <= models(lit), `${f.pass} passed with ${lit} lit`);
    });
  });

  it("the numbers are there for screen readers while they wait", {}, async (p) => {
    await waiting(p);
    const heard = await p.locator('[data-box="experience"][data-state="waiting"]').ariaSnapshot();
    assert.match(heard, /\$650K/);
  });

  it("a click finishes it and still does its job", {}, async (p) => {
    await waiting(p);
    await p.locator('[data-box="projects"]').click();
    await p.waitForFunction(() => location.hash === "#projects");
    await p.locator('[data-box="proj:0"]').waitFor();
  });

  it("a first tap on a phone opens the box", { w: 390, touch: true }, async (p) => {
    await waiting(p);
    await p.locator('[data-box="experience"]').tap();
    await p.waitForFunction(() => location.hash === "#experience");
  });

  it("a key finishes it", {}, async (p) => {
    await waiting(p);
    await p.keyboard.press("Shift");
    await finishedNow(p);
  });

  it("a scroll finishes it", {}, async (p) => {
    await waiting(p);
    await p.mouse.move(700, 400);
    await p.mouse.wheel(0, 60);
    await finishedNow(p);
  });

  it("it plays once per session", {}, async (p) => {
    await done(p);
    await p.reload();
    await p.waitForTimeout(600);
    const frames = await seen(p);
    for (const f of frames) assert.deepEqual([f.lit, f.pass], [ORDER, BUILD.pass]);
  });

  it("a visit by a shared link does not use it up", { hash: "#projects" }, async (p) => {
    await p.locator('[data-box="proj:0"]').waitFor();
    await p.goto("about:blank");
    await p.goto(URL);
    await waiting(p);
    await done(p);
  });

  it("home is already finished when reached from a shared link", { hash: "#projects" }, async (p) => {
    await p.locator('[data-box="proj:0"]').waitFor();
    await p.getByRole("button", { name: "src.prajwal" }).click();
    await p.locator('[data-box="experience"]').waitFor();
    await p.waitForTimeout(700);
    for (const f of (await seen(p)).filter((f) => f.home)) assert.deepEqual([f.lit, f.pass], [ORDER, BUILD.pass]);
  });

  it("reduced motion shows the finished screen", { reduce: true }, async (p) => {
    await p.waitForTimeout(700);
    for (const f of await seen(p)) assert.deepEqual([f.lit, f.pass], [ORDER, BUILD.pass]);
  });

  it("without scripts it is finished within 3 seconds", { blockScripts: true }, async (p) => {
    const frames = await seen(p);
    assert.deepEqual(frames[0].lit, []);
    // three seconds from the first paint
    await p.waitForFunction((from) => performance.now() > from + 3000, frames[0].at);
    const last = (await seen(p)).at(-1);
    assert.deepEqual([last.lit, last.pass], [ORDER, BUILD.pass]);
  });

  for (const lateScripts of [700, 1500, 2100])
    it(`scripts held back ${lateScripts} ms: every number is there within 3 seconds, and stays`, { lateScripts }, async (p) => {
      await p.locator("[data-line]").first().waitFor({ state: "attached" });
      await p.waitForFunction(() => performance.now() > window.seen[0].at + 4200);
      const frames = await seen(p), from = frames[0].at;
      const first = frames.findIndex((f) => f.lit.length === ORDER.length);
      assert.ok(frames[first].at - from <= 3000, `${frames[first].at - from} ms`);
      const one = frames.find((f) => f.lit.length > 0);
      assert.ok(one.at - from <= 2200, `the first number after ${one.at - from} ms`);
      for (const f of frames.slice(first)) assert.deepEqual(f.lit, ORDER);
      assert.equal(frames.at(-1).pass, BUILD.pass);
    });

  it("in a background tab it waits until it is looked at", { init: `(${behind})();(${record})()` }, async (p) => {
    await p.waitForTimeout(2800);
    assert.deepEqual((await seen(p)).at(-1).lit, []);
    assert.equal(await p.evaluate(() => sessionStorage.getItem("opened")), null);
    await turn(p, false);
    await done(p);
    const lit = [...new Set((await seen(p)).map((f) => f.lit.length))];
    assert.deepEqual(lit, [0, 1, 2, 3]);
  });

  it("looking away halfway finishes it", { init: `(${behind})();window.away=false;(${record})()` }, async (p) => {
    await waiting(p);
    await p.waitForTimeout(500);
    await turn(p, true);
    await finishedNow(p);
    await turn(p, false);
    await p.waitForTimeout(400);
    await finishedNow(p);
  });

  it("the count is right whatever order the boxes finish in", {}, async (p) => {
    await waiting(p);
    await p.evaluate(async (order) => {
      const numbers = (id) => document.getAnimations().filter((a) => a.effect.target.matches(`[data-box="${id}"] [data-figure]`));
      while (!order.every((id) => numbers(id).length)) await new Promise(requestAnimationFrame);
      for (const id of [...order].reverse()) {
        numbers(id).forEach((a) => a.finish());
        await new Promise((r) => setTimeout(r));
      }
    }, ORDER);
    await p.waitForTimeout(800);
    assert.equal((await seen(p)).at(-1).pass, BUILD.pass);
  });

  both("a tap before the scripts arrive is not lost", { lateScripts: 900 }, async (p) => {
    await p.locator('[data-box="experience"]').click({ noWaitAfter: true });
    assert.equal(await p.locator("[data-line]").count(), 0, "the scripts were not there yet");
    await p.locator('[data-box="exp:0"]').waitFor();
    assert.equal(await p.evaluate(() => location.hash), "#experience");
    await p.waitForTimeout(400);
    assert.equal((await seen(p)).at(-1).pass, BUILD.pass);
    await p.goBack();
    await p.locator('[data-box="projects"]').waitFor();
    await finishedNow(p);
  });

  it("scripts that arrive late do not hide the numbers again", { lateScripts: 3000 }, async (p) => {
    await p.waitForFunction(() => performance.now() > 4500);
    // the scripts did arrive: the lines are drawn by them
    assert.equal(await p.locator("[data-line]").count(), 3);
    const frames = await seen(p);
    const first = frames.findIndex((f) => f.lit.length === 3);
    assert.ok(first > 0);
    for (const f of frames.slice(first)) assert.deepEqual(f.lit, ORDER);
  });

  for (const hash of ["", "#contact"])
    both(`nothing moves afterwards ${hash}`, { hash }, async (p) => {
      await p.waitForFunction(() => performance.now() > 4000);
      const moving = await p.evaluate(() => document.getAnimations().map((a) => a.animationName ?? a.effect?.target?.className));
      assert.deepEqual(moving, []);
    });
});
