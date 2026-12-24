import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { close, launch, open } from "./open.mjs";

const SIZES = [[320, 700], [390, 844], [768, 1024], [1024, 768], [1280, 600], [1440, 900], [1920, 1080]];
const rect = (p, sel) => p.locator(sel).first().evaluate((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, r: r.right, b: r.bottom, w: r.width, h: r.height }; });
const lines = (p) => p.locator("[data-line]").first().waitFor({ state: "attached" });

describe("layout", { concurrency: 4 }, () => {
  let browser;
  before(async () => { browser = await launch(); });
  after(() => browser.close());
  const it = (name, options, run) =>
    test(name, async () => {
      const p = await open(browser, options);
      await run(p);
      assert.deepEqual(p.errors, []);
      await close(p);
    });

  for (const [w, h] of SIZES)
    for (const hash of ["", "#experience", "#projects", "#about"])
      it(`${w}x${h} ${hash || "home"} fits`, { w, h, hash, touch: w < 700 }, async (p) => {
        await lines(p);
        await p.waitForTimeout(500);
        const bad = await p.evaluate(() => {
          const out = [];
          const area = document.querySelector("[data-graph]");
          if (document.documentElement.scrollWidth > innerWidth) out.push("document scrolls sideways");
          if (document.documentElement.scrollHeight > innerHeight) out.push("document scrolls down");
          if (area.scrollWidth > area.clientWidth) out.push("graph scrolls sideways");
          const boxes = [...document.querySelectorAll("[data-box]")];
          if (boxes.length < 3) out.push("boxes missing");
          for (const el of [...boxes, ...area.querySelectorAll("a")]) {
            el.scrollIntoView({ block: "nearest" });
            const r = el.getBoundingClientRect(), a = area.getBoundingClientRect();
            if (r.left < a.left || r.right > a.right || r.top < a.top - 1 || r.bottom > a.bottom + 1) out.push(`cannot be seen whole: ${el.textContent}`);
            for (const t of el.querySelectorAll("*")) if (t.scrollWidth > t.clientWidth + 1 && getComputedStyle(t).display !== "inline") out.push(`text cut off: ${t.textContent}`);
          }
          const rs = boxes.map((b) => b.getBoundingClientRect());
          rs.forEach((a, i) => rs.slice(i + 1).forEach((b) => { if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) out.push(`boxes ${i} overlap`); }));
          const drawn = [...document.querySelectorAll("[data-line]")];
          if (drawn.length !== document.querySelectorAll("[data-box]:not([data-parent])").length) out.push("a line is missing");
          for (const g of drawn) {
            const path = g.querySelector("path"), end = path.getPointAtLength(path.getTotalLength()).matrixTransform(path.getScreenCTM());
            const r = document.querySelector(`[data-box="${g.dataset.line}"]:not([data-parent])`).getBoundingClientRect();
            if (Math.abs(end.x - r.left) > 1 || end.y < r.top || end.y > r.bottom) out.push(`line misses ${g.dataset.line}: ${end.x},${end.y} vs ${r.left},${r.top}`);
          }
          return out;
        });
        assert.deepEqual(bad, []);
      });

  for (const w of [1440, 390]) {
    it(`${w}px: name, role and numbers are readable without scripts running`, { w, blockScripts: true }, async (p) => {
      await p.locator("h1", { hasText: "Prajwal Tidke" }).waitFor();
      assert.ok(await p.getByText("Data Engineer & AI Engineer", { exact: true }).isVisible());
      for (const n of ["5+ years", "$650K", "1.2 TB"]) await p.locator("[data-box]").getByText(n, { exact: true }).waitFor();
    });

    test(`${w}px: nothing jumps when the scripts arrive`, async () => {
      const spots = async (options) => {
        const p = await open(browser, { w, ...options });
        await p.waitForTimeout(900);
        const all = [];
        for (const s of ["h1", '[data-box="experience"]', '[data-box="projects"]', '[data-box="about"]']) all.push(await rect(p, s));
        await close(p);
        return all;
      };
      const [still, live] = await Promise.all([spots({ blockScripts: true }), spots({})]);
      still.forEach((a, i) => { for (const k of ["x", "y", "w", "h"]) assert.ok(Math.abs(a[k] - live[i][k]) <= 1, `${i} ${k}: ${a[k]} → ${live[i][k]}`); });
    });
  }

  it("two columns from 720 px of graph width, not of window width", { w: 1024, h: 768 }, async (p) => {
    const beside = async () => (await rect(p, '[data-box="projects"]')).x > (await rect(p, "h1")).r;
    assert.equal(await beside(), true);
    await p.getByRole("separator").focus();
    for (let i = 0; i < 2; i++) await p.keyboard.press("ArrowRight");
    await p.waitForTimeout(150);
    assert.equal(await beside(), false);
  });

  it("the file list shows from 1024 px, the phone bars below", { w: 1024 }, async (p) => {
    const list = p.getByRole("navigation", { name: "Files" }), menu = p.getByRole("button", { name: "menu", exact: true });
    assert.deepEqual([await list.isVisible(), await menu.isVisible()], [true, false]);
    await p.setViewportSize({ width: 1023, height: 800 });
    assert.deepEqual([await list.isVisible(), await menu.isVisible()], [false, true]);
  });

  for (const theme of ["light", "dark"])
    it(`the theme button is right before the scripts arrive: ${theme}`, { theme, lateScripts: 1200 }, async (p) => {
      const seen = () => p.getByRole("button", { name: /theme/ }).evaluate((b) => b.innerText.replace(/\s+/g, " ").trim());
      const early = await seen();
      assert.equal(early, theme === "light" ? "☀ light" : "☾ dark");
      await p.getByRole("button", { name: new RegExp(`^${theme} theme`) }).waitFor();
      await p.waitForFunction(() => document.querySelector("[data-line]"));
      assert.equal(await seen(), early);
    });

  it("the role keeps its weight and colour when it travels", {}, async (p) => {
    const look = () => p.locator("[data-role]").evaluate((e) => { const c = getComputedStyle(e); return c.fontWeight + c.color; });
    const home = await look();
    await p.locator('[data-box="projects"]').click();
    await p.locator('[data-box="proj:0"]').waitFor();
    assert.equal(await look(), home);
  });

  it("the theme button says the same on both sets of bars", { w: 1100 }, async (p) => {
    await p.getByRole("button", { name: /^dark theme/ }).click();
    await p.getByRole("button", { name: /^light theme/ }).waitFor();
    await p.setViewportSize({ width: 800, height: 800 });
    await p.getByRole("button", { name: /^light theme/ }).waitFor();
  });

  for (const [w, least] of [[390, 44], [1440, 24]])
    for (const hash of ["", "#projects", "#projects/ragnaroq", "#contact", "#certificates"])
      it(`${w}px ${hash || "home"}: targets are at least ${least} px and text at least 11 px`, { w, hash, touch: w < 700 }, async (p) => {
        await p.waitForTimeout(500);
        const [small, tiny] = await p.evaluate((min) => {
          const seen = (e) => e.checkVisibility({ visibilityProperty: true }) && e.getBoundingClientRect().width > 1;
          const targets = [...document.querySelectorAll("button, a")].filter((e) => seen(e) && !e.closest("p, [inert]"));
          const words = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), out = new Set();
          while (words.nextNode()) {
            const e = words.currentNode.parentElement;
            if (words.currentNode.textContent.trim() && !e.closest("script, style, noscript") && seen(e) && parseFloat(getComputedStyle(e).fontSize) < 11) out.add(e.textContent);
          }
          return [targets.filter((e) => e.getBoundingClientRect().height < min - 0.5).map((e) => `${e.textContent.trim()} ${e.getBoundingClientRect().height}`), [...out]];
        }, least);
        assert.deepEqual(small, []);
        assert.deepEqual(tiny, []);
      });

  it("a phone says open to work and where, under the role", { w: 390, touch: true }, async (p) => {
    const y = (await rect(p, "[data-status]")).y;
    assert.match(await p.locator("[data-status]").innerText(), /Open to work · Sunnyvale, CA/);
    assert.ok(y > (await rect(p, "h1")).b && y < (await rect(p, '[data-box="experience"]')).y);
  });

  it("the first screen on a phone has the résumé and email buttons", { w: 390, h: 700, touch: true }, async (p) => {
    for (const s of ['[data-graph] a[href$=".pdf"]', '[data-graph] a[href^="mailto:"]']) assert.ok((await rect(p, s)).b < 700, s);
  });

  test("a shared link never flashes the home screen", async () => {
    const p = await open(browser, { hash: "" });
    await p.addInitScript(() => {
      window.flashes = 0;
      const look = () => {
        const b = document.querySelector('[data-box="experience"]:not([data-parent])');
        if (b?.checkVisibility({ visibilityProperty: true })) window.flashes++;
        requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    });
    await p.goto("about:blank");
    await p.goto(new URL("#projects", process.env.SITE_URL ?? "http://localhost:3100/").href);
    await p.locator('[data-box="proj:0"]').waitFor();
    assert.equal(await p.evaluate(() => window.flashes), 0);
    await close(p);
  });

  it("a shared link still shows the site when scripts never arrive", { hash: "#projects", blockScripts: true }, async (p) => {
    assert.equal(await p.locator("h1").isVisible(), false);
    await p.waitForTimeout(3000);
    assert.equal(await p.locator("h1").isVisible(), true);
  });
});
