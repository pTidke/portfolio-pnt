import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { close, launch, open } from "./open.mjs";

const PHONE = { w: 390, h: 844, touch: true };
const PAGE = "[data-page]:not([inert])";
const area = "main";

/** Does something, holds every animation it starts, and measures what is watched
 *  at each of the given times. `act` is a selector to click, or a key. */
const film = (p, act, watch, times) =>
  p.evaluate(
    async ([act, watch, times]) => {
      const measure = (sel) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        const r = el.getBoundingClientRect(), css = getComputedStyle(el);
        // the bars of an outline, seen as one shape
        if (el.matches("[data-frame]")) {
          const [t, ri, b, l] = ["top", "right", "bottom", "left"].map((e) => el.querySelector(`[data-edge=${e}]`).getBoundingClientRect());
          return { x: t.x, y: l.y, w: ri.right - t.x, h: b.bottom - l.y, w2: t.width, h2: l.height };
        }
        let [x, y, x2, y2] = [r.x, r.y, r.right, r.bottom];
        // a page shows what the windows around it let through
        for (let w = el.closest("[data-page]") === el && el.parentElement; w && w.matches("[data-window]"); w = w.parentElement) {
          const c = w.getBoundingClientRect();
          [x, y, x2, y2] = [Math.max(x, c.x), Math.max(y, c.y), Math.min(x2, c.right), Math.min(y2, c.bottom)];
        }
        return { x, y, w: x2 - x, h: y2 - y, rest: [r.x, r.y], o: +css.opacity };
      };
      const shot = () => Object.fromEntries(Object.entries(watch).map(([k, sel]) => [k, measure(sel)]));
      const old = shot();
      const before = new Set(document.getAnimations());
      if (act.length < 7 && /^[A-Z]/.test(act)) document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: act, bubbles: true }));
      else document.querySelector(act).click();
      await new Promise((r) => setTimeout(r));
      const all = document.getAnimations().filter((a) => !before.has(a));
      all.forEach((a) => a.pause());
      const shots = times.map((t) => {
        all.forEach((a) => (a.currentTime = t));
        return { t, ...shot() };
      });
      const changed = new Set();
      for (const a of all) {
        const frames = a.effect.getKeyframes();
        for (const k of Object.keys(frames[0] ?? {}))
          if (!/^(offset|computedOffset|easing|composite)$/.test(k) && frames.some((f) => k in f && f[k] !== frames[0][k])) changed.add(k);
      }
      const words = document.querySelector("[data-layer] .node[data-ghost]"), moving = document.querySelector("[data-frame]");
      const order = words && moving && moving.compareDocumentPosition(words) & Node.DOCUMENT_POSITION_FOLLOWING;
      const end = Math.max(0, ...all.map((a) => a.effect.getComputedTiming().endTime));
      all.forEach((a) => a.play());
      return { old, shots, changed: [...changed], end, order };
    },
    [act, watch, times],
  );

const near = (a, b, keys = ["x", "y", "w", "h"], by = 4) => {
  for (const k of keys) assert.ok(Math.abs(a[k] - b[k]) <= by, `${k}: ${a[k]} is not near ${b[k]}`);
};
const between = (v, a, b) => assert.ok(v > Math.min(a, b) + 1 && v < Math.max(a, b) - 1, `${v} is not between ${a} and ${b}`);
const box = (id) => `[data-box="${id}"]:not([data-parent])`;
const parent = "[data-parent]";
const LEFT = "[data-layer] .node[data-ghost]"; // what a box said before it moved
const rect = (p, sel) => p.locator(sel).first().evaluate((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, r: r.right, b: r.bottom, w: r.width, h: r.height }; });
const settled = (p) => p.waitForFunction(() => !document.getAnimations().length && !document.querySelector('[data-state="waiting"], [inert][data-page], [data-frame]'), null, { timeout: 4000 });
const nothingLeft = async (p) => {
  await settled(p);
  assert.equal(await p.locator("[data-layer] > *").count(), 0);
};
const linesTouch = (p) =>
  p.evaluate(() => {
    const gs = [...document.querySelectorAll("[data-line]")];
    const parent = document.querySelector("button[data-parent]"), from = (parent ?? document.querySelector("h1")).getBoundingClientRect();
    const beside = document.querySelector("[data-box]:not([data-parent])").getBoundingClientRect().x > from.right;
    return gs.length > 0 && gs.every((g) => {
      const path = g.querySelector("path"), at = (l) => path.getPointAtLength(l).matrixTransform(path.getScreenCTM());
      const start = at(0), end = at(path.getTotalLength());
      // side by side, a line leaves from the middle of the name or of the section's box
      if (beside && (Math.abs(start.y - from.y - from.height / 2) > 1.5 || Math.abs(start.x - from.right - (parent ? 0 : 22)) > 1.5)) return false;
      const r = document.querySelector(`[data-box="${g.dataset.line}"]:not([data-parent])`).getBoundingClientRect();
      return Math.abs(end.x - r.left) <= 1 && end.y > r.top && end.y < r.bottom;
    });
  });

describe("movement", { concurrency: 4 }, () => {
  let browser;
  before(async () => { browser = await launch(); });
  after(() => browser.close());
  const it = (name, options, run) =>
    test(name, async () => {
      const p = await open(browser, options);
      await p.locator("[data-line]").first().waitFor({ state: "attached" });
      await settled(p);
      await run(p);
      assert.deepEqual(p.errors, []);
      await close(p);
    });
  const both = (name, options, run) => {
    it(name, options, run);
    it(`phone: ${name}`, { ...PHONE, ...options }, run);
  };

  both("the chosen box travels to become the parent, and back", {}, async (p) => {
    await p.locator(box("projects")).scrollIntoViewIfNeeded();
    const was = await rect(p, box("projects"));
    const there = await film(p, box("projects"), { box: '[data-box="projects"]', top: "[data-frame] [data-edge=top]", left: "[data-frame] [data-edge=left]", old: LEFT, lines: "[data-layer] svg" }, [0, 120, 2000]);
    const [first, mid, last] = there.shots;
    near(first.box, was, ["x", "y"]);
    near(first.top, was, ["x", "y", "w"]);
    near(first.left, was, ["x", "y", "h"]);
    between(mid.box.y, first.box.y, last.box.y);
    // what the box said goes with it, over its new background, and the lines fade
    assert.deepEqual([first.old.o, first.lines.o], [1, 1]);
    near(first.old, was);
    near(mid.old, mid.box, ["x", "y"], 1.5);
    assert.ok(there.order > 0, "the old words are above the travelling background");
    await nothingLeft(p);
    assert.ok(await linesTouch(p));
    const at = await rect(p, parent);
    near(last.box, at);

    const back = await film(p, parent, { box: box("projects"), top: "[data-frame] [data-edge=top]", lines: "[data-layer] svg" }, [0, 2000]);
    assert.equal(back.shots[0].lines.o, 1);
    near(back.shots[0].box, at, ["x", "y"]);
    near(back.shots[0].top, at, ["x", "y", "w"]);
    await nothingLeft(p);
    near(await rect(p, box("projects")), was);
    assert.ok(await linesTouch(p), "the lines are back where they were");
  });

  both("the name shrinks into the corner and stays readable", {}, async (p) => {
    const { old, shots } = await film(p, box("experience"), { name: "h1", role: ".graph-role" }, [0, 100, 200, 300, 2000]);
    near(shots[0].name, old.name, ["x", "y", "w"], 6);
    near(shots[0].role, old.role, ["x"], 4);
    for (const s of shots) assert.equal(s.name.o, 1);
    const a = await rect(p, area);
    const { name } = shots.at(-1);
    assert.ok(name.x - a.x < 60 && name.y - a.y < 60);
    assert.ok(await p.locator("h1").evaluate((e) => parseFloat(getComputedStyle(e).fontSize)) >= 20);
  });

  both("a section's items are all lit within 1.2 s", {}, async (p) => {
    const ms = await p.evaluate(async (sel) => {
      document.querySelector(sel).click();
      const from = performance.now();
      let waited = false;
      for (;;) {
        await new Promise(requestAnimationFrame);
        const left = document.querySelectorAll('[data-state="waiting"]').length;
        if (left) waited = true;
        else if (waited || performance.now() - from > 3000) return waited ? performance.now() - from : -1;
      }
    }, box("projects"));
    assert.ok(ms > 300 && ms < 1200, `${ms} ms`);
  });

  both("a page grows from its box and its title travels", { hash: "#projects" }, async (p) => {
    const was = await rect(p, box("proj:1"));
    const title = await rect(p, `${box("proj:1")} [data-title]`);
    const { shots, changed } = await film(p, box("proj:1"), { page: PAGE, title: `${PAGE} [data-title]`, text: `${PAGE} [data-content]`, ring: "[data-frame]", old: LEFT }, [0, 120, 200, 500]);
    const [first, mid, soon, last] = shots;
    assert.equal(first.old.o, 1);
    near(first.old, was);
    assert.ok(soon.text.o > 0.5, `the text is at ${soon.text.o} after 200 ms`);
    near(first.page, was);
    for (const s of shots) {
      near(s.ring, s.page, undefined, 1.5);
      near({ x: s.page.rest[0], y: s.page.rest[1] }, last.page, ["x", "y"], 0.5); // only the windows move, not the page
    }
    // a browser may run clipping on another thread than sliding, and tear them apart
    assert.deepEqual(changed.filter((k) => !/color/i.test(k)).sort(), ["opacity", "transform"]);
    near(first.title, title, ["x", "h"], 5);
    assert.ok(Math.abs(first.title.y + first.title.h / 2 - title.y - title.h / 2) < 3);
    assert.equal(first.text.o, 0);
    between(mid.page.h, first.page.h, last.page.h);
    near(last.page, await rect(p, area), undefined, 1);
    assert.equal(last.text.o, 1);
    await nothingLeft(p);
  });

  both("closing shrinks back into the box, quicker than opening", { hash: "#projects" }, async (p) => {
    const opening = await film(p, box("proj:1"), { page: PAGE }, [0]);
    await settled(p);
    const shut = await film(p, "Escape", { page: "[data-page]", title: "[data-page] [data-title]", ring: "[data-frame]" }, [0, 100, 290]);
    for (const s of shut.shots) near(s.ring, s.page, undefined, 1.5);
    near(shut.shots[0].page, await rect(p, area), undefined, 1);
    near(shut.shots[2].page, await rect(p, box("proj:1")));
    assert.ok(shut.shots[2].page.o < 0.3, `the page still hides its box: ${shut.shots[2].page.o}`);
    near(shut.shots[2].title, await rect(p, `${box("proj:1")} [data-title]`), ["x"], 5);
    assert.ok(shut.end < opening.end, `${shut.end} < ${opening.end}`);
    await nothingLeft(p);
  });

  it("closing scrolls its box into view first", { w: 390, h: 640, touch: true }, async (p) => {
    await p.getByRole("button", { name: "menu", exact: true }).click();
    await p.getByRole("option").filter({ hasText: "trafficsens_ai.sql" }).click();
    await p.locator('[data-page="proj:6"]').waitFor();
    await settled(p);
    const shut = await film(p, "Escape", { page: "[data-page]", box: box("proj:6") }, [290]);
    near(shut.shots[0].page, shut.shots[0].box);
    const a = await rect(p, area), b = await rect(p, box("proj:6"));
    assert.ok(b.y >= a.y - 1 && b.b <= a.b + 1);
  });

  it("opened from elsewhere, a page fades in instead", {}, async (p) => {
    const { shots, changed } = await film(p, 'nav[aria-label="Files"] button[title="ragnaroq.sql"]', { page: PAGE, text: `${PAGE} [data-content]`, bar: `${PAGE} [data-bar]`, title: `${PAGE} [data-title]` }, [0, 90, 400]);
    near(shots[0].page, await rect(p, area), undefined, 1);
    assert.deepEqual([shots[0].page.o, shots[0].bar.o, shots[0].title.o], [1, 1, 1], "never an empty page");
    assert.equal(shots[0].text.o, 0);
    between(shots[1].text.o * 100, 0, 100);
    assert.equal(shots[2].text.o, 1);
    assert.deepEqual(changed.filter((k) => !/color/i.test(k)), ["opacity"]);
    await nothingLeft(p);
  });

  it("from one page to another the content cross-fades", { hash: "#projects/ragnaroq" }, async (p) => {
    const { shots } = await film(p, 'nav[aria-label="Files"] button[title="medi_vu.sql"]', { one: '[data-page="proj:0"]', two: '[data-page="proj:3"]' }, [0, 90]);
    assert.equal(shots[0].two.o, 0);
    between(shots[1].two.o * 100, 0, 100);
    assert.equal(shots[1].one.o, 1);
    await nothingLeft(p);
    assert.equal(await p.locator("[data-page]").count(), 1);
  });

  both("escape while a page opens starts from where it had got to and leaves nothing behind", { hash: "#projects" }, async (p) => {
    const opening = await film(p, box("proj:0"), { page: PAGE }, [80]);
    // the film let it run on, so stop it there again
    const { at, shut } = await p.evaluate(async () => {
      const shape = () => {
        const [a, b] = [...document.querySelectorAll("[data-window]")].map((w) => w.getBoundingClientRect());
        return { l: Math.max(a.x, b.x), t: Math.max(a.y, b.y), r: Math.min(a.right, b.right), b: Math.min(a.bottom, b.bottom) };
      };
      document.getAnimations().forEach((a) => { a.pause(); a.currentTime = 80; });
      const at = shape();
      document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      await new Promise((r) => setTimeout(r));
      const all = document.getAnimations();
      all.forEach((a) => { a.pause(); a.currentTime = 0; });
      const shut = shape();
      all.forEach((a) => a.play());
      return { at, shut };
    });
    near(shut, at, ["l", "t", "r", "b"], 1);
    near({ l: opening.shots[0].page.x, t: opening.shots[0].page.y }, at, ["l", "t"], 1);
    assert.ok(at.t - (await rect(p, area)).y > 5);
    await nothingLeft(p);
    assert.equal(await p.locator("[data-page]").count(), 0);
    assert.equal(await p.evaluate(() => location.hash + document.activeElement.dataset.box), "#projectsproj:0");
  });

  both("escape twice while a page opens ends at home", { hash: "" }, async (p) => {
    await p.locator(box("projects")).click();
    await p.locator(box("proj:0")).click();
    await p.waitForTimeout(60);
    await p.evaluate(() => { for (let i = 0; i < 2; i++) document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); });
    await p.waitForTimeout(300);
    await nothingLeft(p);
    assert.equal(await p.evaluate(() => location.hash), "");
    assert.equal(await p.locator("[data-page]").count(), 0);
    assert.equal(await p.locator(box("experience")).count(), 1);
    assert.ok(await linesTouch(p));
  });

  for (const [from, to] of [[{ w: 1440, h: 900 }, { width: 900, height: 800 }], [PHONE, { width: 844, height: 390 }]])
    it(`turned or resized from ${from.w} to ${to.width} with a page open, it closes into the new place`, { ...from, hash: "#projects" }, async (p) => {
      await p.locator(box("proj:4")).click();
      await settled(p);
      await p.setViewportSize(to);
      await p.waitForTimeout(200);
      const shut = await film(p, "Escape", { page: "[data-page]" }, [290]);
      near(shut.shots[0].page, await rect(p, box("proj:4")));
      await nothingLeft(p);
      assert.ok(await linesTouch(p));
    });

  it("ten fast clicks across the sections settle correctly", {}, async (p) => {
    const nav = p.getByRole("navigation", { name: "Main" });
    for (const name of ["projects", "about", "src.prajwal", "experience", "projects", "src.prajwal", "about", "experience", "src.prajwal", "projects"]) {
      await nav.getByRole("button", { name, exact: true }).click();
      await p.waitForTimeout(40);
    }
    await nothingLeft(p);
    const ids = await p.locator("[data-box]").evaluateAll((els) => els.map((e) => e.dataset.box + e.dataset.state));
    assert.deepEqual(ids, ["projectslit", ...Array.from({ length: 7 }, (_, i) => `proj:${i}lit`)]);
    assert.ok(await linesTouch(p));
    assert.equal(await p.evaluate(() => location.hash), "#projects");
  });

  const pulsing = (p, id) => p.evaluate((sel) => [...document.querySelectorAll(sel)].some((e) => e.getAnimations().length), `[data-line="${id}"] .line-pulse`);

  it("pointing at a box sends one pulse down its line and does not move it", {}, async (p) => {
    const was = await rect(p, box("projects"));
    await p.mouse.move(was.x + 60, was.y + 40);
    await p.waitForTimeout(60);
    assert.equal(await pulsing(p, "projects"), true);
    assert.equal(await pulsing(p, "about"), false);
    near(await rect(p, box("projects")), was, undefined, 0);
    await settled(p);
    await p.locator('[data-graph] a[href*="github"]').focus();
    await p.keyboard.press("Tab");
    await p.waitForTimeout(60);
    assert.equal(await pulsing(p, "experience"), true);
  });

  it("closing a page by keyboard gives its box the focus but sends no data to it", { hash: "#projects" }, async (p) => {
    await p.locator(box("proj:1")).focus();
    await p.keyboard.press("Enter");
    await p.locator(PAGE).waitFor();
    await settled(p);
    await p.keyboard.press("Escape");
    await p.waitForFunction((s) => document.activeElement?.matches(s), box("proj:1"));
    for (let i = 0; i < 4; i++) {
      assert.equal(await pulsing(p, "proj:1"), false);
      await p.waitForTimeout(30);
    }
  });

  // 9: the title is the first thing to arrive, but never leaves the page
  both("the title stays inside the page while it grows", { hash: "#projects" }, async (p) => {
    for (const id of ["proj:0", "proj:6"]) {
      const { shots } = await film(p, box(id), { page: PAGE, title: `${PAGE} [data-title]` }, Array.from({ length: 27 }, (_, i) => i * 20));
      for (const { t, page, title } of shots)
        assert.ok(title.x >= page.x + 6 && title.y >= page.y + 2 && title.y + title.h <= page.y + page.h, `${id} at ${t} ms: title ${title.x},${title.y} page ${page.x},${page.y}`);
      const [then, end] = [shots.find((s) => s.t === 280), shots.at(-1)];
      near(then.title, end.title, ["x", "y"], 10);
      await settled(p);
      await p.keyboard.press("Escape");
      await settled(p);
    }
  });

  it("a box that lands under a resting pointer stays quiet but can be clicked", {}, async (p) => {
    const spot = await rect(p, box("projects"));
    const [x, y] = [spot.x + spot.w / 2, spot.y + spot.h / 2];
    await p.mouse.click(x, y);
    await p.locator(box("proj:0")).waitFor();
    await settled(p);
    const under = await p.evaluate(([x, y]) => document.elementFromPoint(x, y).closest("[data-box]")?.dataset.box, [x, y]);
    assert.match(under ?? "", /^proj:/);
    const border = (id) => p.locator(box(id)).evaluate((e) => getComputedStyle(e).borderTopColor);
    const other = under === "proj:0" ? "proj:6" : "proj:0";
    assert.equal(await border(under), await border(other));
    assert.equal(await pulsing(p, under), false);
    await p.mouse.move(x + 3, y);
    await p.waitForTimeout(250);
    assert.notEqual(await border(under), await border(other));
    await p.mouse.click(x + 3, y);
    await p.locator(`[data-page="${under}"]`).waitFor();
  });

  both("reduced motion changes screens with at most a fade", { reduce: true }, async (p) => {
    for (const act of [box("projects"), box("proj:0"), "Escape", "Escape"]) {
      const { changed } = await film(p, act, {}, [0]);
      assert.deepEqual(changed.filter((k) => k !== "opacity" && !/color/i.test(k)), []);
      assert.equal(await p.locator('[data-state="waiting"], [data-frame]').count(), 0);
    }
    assert.equal(await p.evaluate(() => location.hash), "");
  });

  it("the line under the navigation slides from one link to the next", { hash: "#projects" }, async (p) => {
    const line = 'nav[aria-label="Main"] [aria-current] span';
    const was = await rect(p, line);
    const { shots, changed } = await film(p, 'nav[aria-label="Main"] [data-link="experience"]', { line }, [0, 60, 1000]);
    near(shots[0].line, was, undefined, 1);
    between(shots[1].line.x, shots[0].line.x, shots[2].line.x);
    const link = await rect(p, '[data-link="experience"]');
    near(shots[2].line, { x: link.x + 8, w: link.w - 16 }, ["x", "w"], 1);
    assert.ok(changed.includes("transform"));
  });

  it("reduced motion: the line under the navigation does not slide", { reduce: true, hash: "#projects" }, async (p) => {
    const moved = await p.evaluate(async () => {
      const nav = document.querySelector('nav[aria-label="Main"]');
      const places = new Set();
      [...nav.querySelectorAll("button")].find((b) => b.textContent === "experience").click();
      for (let i = 0; i < 25; i++) {
        await new Promise(requestAnimationFrame);
        places.add(Math.round(nav.querySelector("[aria-current] span").getBoundingClientRect().x));
      }
      return [...places];
    });
    assert.ok(moved.length <= 2, moved.join()); // where it was, and where it is
  });

  for (const reduce of [false, true])
    it(`buttons, cards and tags ${reduce ? "stay put with reduced motion" : "rise a little when pointed at"}`, { reduce }, async (p) => {
      const rises = async (one) => {
        const y = () => one.evaluate((e) => e.getBoundingClientRect().y);
        await one.scrollIntoViewIfNeeded();
        await p.mouse.move(5, 5);
        await p.waitForTimeout(300);
        const rest = await y();
        await one.hover();
        await p.waitForTimeout(300);
        assert.equal(Math.round(rest - (await y())), reduce ? 0 : 2);
      };
      await rises(p.getByRole("link", { name: "Download résumé" }));
      await p.goto(p.url().split("#")[0] + "#projects/ragnaroq");
      await p.locator(PAGE).waitFor();
      await settled(p);
      await rises(p.locator(`${PAGE} a`).first());
      await rises(p.locator(PAGE).getByText("Python", { exact: true }).locator("xpath=.."));
    });

  both("only position, scale, opacity and clipping are animated", {}, async (p) => {
    const used = new Set();
    for (const act of [box("projects"), box("proj:0"), "Escape", "Escape", box("about"), box("skills")]) {
      (await film(p, act, {}, [0])).changed.forEach((k) => used.add(k));
      await settled(p);
    }
    const allowed = ["transform", "opacity", "clipPath", "strokeDashoffset"];
    assert.deepEqual([...used].filter((k) => !allowed.includes(k) && !/color/i.test(k)), []);
    assert.ok(used.has("transform") && used.has("opacity"));
  });

  it("folding a folder in the file list animates no height", {}, async (p) => {
    const files = p.getByRole("navigation", { name: "Files" });
    await files.getByRole("button", { name: "skills/" }).click();
    await p.waitForTimeout(40);
    const styled = await files.evaluate((n) => [...n.querySelectorAll("[style*=height]")].length);
    assert.equal(styled, 0);
    await files.getByRole("button", { name: "languages.yml" }).waitFor({ state: "detached" });
  });

  it("a section opens at its top, and home comes back to its box", { w: 390, h: 640, touch: true }, async (p) => {
    await p.locator(box("about")).scrollIntoViewIfNeeded();
    await p.locator(box("about")).click();
    await p.locator(parent).waitFor();
    assert.equal(await p.locator("[data-graph]").evaluate((e) => e.scrollTop), 0);
    await p.locator(parent).click();
    await settled(p);
    const a = await rect(p, area), b = await rect(p, box("about"));
    assert.ok(b.y >= a.y - 1 && b.b <= a.b + 1);
  });

  it("the keyboard follows: into the section's box, and back to the one that opened it", {}, async (p) => {
    await p.locator(box("projects")).focus();
    await p.keyboard.press("Enter");
    await p.waitForFunction((s) => document.activeElement?.matches(s), parent);
    await p.keyboard.press("Enter");
    await p.waitForFunction((s) => document.activeElement?.matches(s), box("projects"));
  });

  it("a section reached by a link is finished from the start", { hash: "#projects" }, async (p) => {
    await p.reload();
    await p.locator(box("proj:0")).waitFor();
    assert.equal(await p.locator('[data-state="waiting"]').count(), 0);
    // the link in the navigation may still be fading to its active colour
    const moving = await p.evaluate(() => document.getAnimations().map((a) => a.transitionProperty ?? Object.keys(a.effect.getKeyframes()[0]).join()));
    assert.deepEqual(moving.filter((k) => k !== "color"), []);
  });
});
