import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { close, launch, open } from "./open.mjs";

const OPEN = "[data-page]:not([inert])";
const box = (p, id) => p.locator(`[data-box="${id}"]`);
const PHONE = { w: 390, h: 844, touch: true };
/** Opens a page from outside the graph: the file list, or on a phone the menu. */
async function openFile(p, file) {
  if (p.viewportSize().width >= 1024) return files(p).getByRole("button", { name: file }).click();
  await p.getByRole("button", { name: "menu", exact: true }).click();
  await p.getByRole("option").filter({ hasText: file }).click();
}
const files = (p) => p.getByRole("navigation", { name: "Files" });
const main = (p) => p.getByRole("navigation", { name: "Main" });

/** Waits until the address and the open page are these, or fails saying what they are. */
async function at(p, hash, page = null) {
  const now = () =>
    p.evaluate((sel) => [location.hash, document.querySelector(sel)?.dataset.page ?? null], OPEN);
  for (let i = 0; i < 40; i++) {
    const [h, g] = await now();
    if (h === hash && g === page) return;
    await p.waitForTimeout(50);
  }
  assert.deepEqual(await now(), [hash, page]);
}
const focused = (p, sel) =>
  p.waitForFunction((s) => document.activeElement?.closest(s), sel, { timeout: 2000 });
/** Two presses with nothing in between, as a held or double-tapped key sends them. */
const escapeTwice = (p) =>
  p.evaluate(() => {
    for (let i = 0; i < 2; i++)
      document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  });

describe("navigation", { concurrency: 4 }, () => {
  let browser;
  before(async () => { browser = await launch(); });
  after(() => browser.close());
  /** `both` runs the test on a desktop and on a phone. */
  const it = (name, options, run) =>
    test(name, async () => {
      const p = await open(browser, options);
      await run(p);
      assert.deepEqual(p.errors, []);
      await close(p);
    });
  const both = (name, options, run) => {
    it(name, options, run);
    it(`phone: ${name}`, { ...PHONE, ...options }, run);
  };

  both("a page opened from another section closes to its own, and back returns to the first", { hash: "" }, async (p) => {
    await box(p, "experience").click();
    await at(p, "#experience");
    await openFile(p, "ragnaroq.sql");
    await at(p, "#projects/ragnaroq", "proj:0");
    await p.keyboard.press("Escape");
    await at(p, "#projects");
    await p.goBack();
    await at(p, "#experience");
  });

  both("back from the second of two pages shows the first", { hash: "#projects/ragnaroq" }, async (p) => {
    await openFile(p, "medi_vu.sql");
    await at(p, "#projects/medi-vu", "proj:3");
    await p.goBack();
    await at(p, "#projects/ragnaroq", "proj:0");
  });

  both("back closes a page and forward opens it again", {}, async (p) => {
    await box(p, "projects").click();
    await box(p, "proj:0").click();
    await at(p, "#projects/ragnaroq", "proj:0");
    await p.goBack();
    await at(p, "#projects");
    await p.goForward();
    await at(p, "#projects/ragnaroq", "proj:0");
  });

  both("closing a page opened by a link lands on its section and adds no step", { hash: "#projects/ragnaroq" }, async (p) => {
    await at(p, "#projects/ragnaroq", "proj:0");
    const steps = await p.evaluate(() => history.length);
    await p.locator(OPEN).getByRole("button", { name: "close" }).click();
    await at(p, "#projects");
    assert.equal(await p.evaluate(() => history.length), steps);
    await p.keyboard.press("Escape");
    await at(p, "");
    assert.equal(await p.evaluate(() => history.length), steps);
  });

  both("about.md closes to the About section", { hash: "#readme" }, async (p) => {
    await at(p, "#readme", "about");
    await p.keyboard.press("Escape");
    await at(p, "#about");
    // its own box, not the section's, which has the same name
    await focused(p, '[data-box="about"]:not([data-parent])');
  });

  both("contact closes to where it was opened, also after a reload", {}, async (p) => {
    await box(p, "projects").click();
    await at(p, "#projects");
    await openFile(p, "contact.md");
    await at(p, "#contact", "contact");
    await p.reload();
    await at(p, "#contact", "contact");
    await p.keyboard.press("Escape");
    await at(p, "#projects");
  });

  both("contact opened by a link closes to home", { hash: "#contact" }, async (p) => {
    await at(p, "#contact", "contact");
    await p.keyboard.press("Escape");
    await at(p, "");
    await focused(p, '[data-box="experience"]');
  });

  it("focus has somewhere to go even if the click that opened a page left none", { hash: "#projects" }, async (p) => {
    await at(p, "#projects");
    // as in Safari, where a clicked button does not take the focus
    await p.evaluate(() => {
      document.activeElement.blur();
      [...document.querySelectorAll('nav[aria-label="Main"] button')].find((b) => b.textContent === "contact").click();
    });
    await at(p, "#contact", "contact");
    await p.keyboard.press("Escape");
    await at(p, "#projects");
    await focused(p, "[data-graph] [data-box]");
  });

  it("a box is a link: it can be opened in a new tab", {}, async (p) => {
    for (const [id, hash] of [["projects", "#projects"], ["proj:0", "#projects/ragnaroq"]]) {
      const here = await p.evaluate(() => location.hash);
      const [tab] = await Promise.all([p.context().waitForEvent("page"), box(p, id).click({ modifiers: ["ControlOrMeta"] })]);
      await tab.waitForURL((u) => u.hash === hash);
      await tab.close();
      assert.equal(await p.evaluate(() => location.hash), here);
      if (id === "projects") await box(p, id).click();
    }
  });

  both("escape twice at once ends at home with the history intact", {}, async (p) => {
    await box(p, "projects").click();
    await box(p, "proj:0").click();
    await at(p, "#projects/ragnaroq", "proj:0");
    await escapeTwice(p);
    await at(p, "");
    await p.waitForFunction(() => !document.querySelector("[data-page]"));
    await p.waitForTimeout(300);
    await at(p, "");
    assert.equal(await p.locator("[data-page]").count(), 0);
    await p.goForward();
    await at(p, "#projects");
  });

  both("escape with the console open closes only the console", { hash: "#projects/ragnaroq" }, async (p) => {
    await at(p, "#projects/ragnaroq", "proj:0");
    await p.keyboard.press("Control+k");
    await p.getByRole("dialog").waitFor();
    await p.keyboard.press("Escape");
    await p.getByRole("dialog").waitFor({ state: "detached" });
    await at(p, "#projects/ragnaroq", "proj:0");
    await focused(p, "[data-page]");
  });

  it("the navigation and file list work while a page is open", { hash: "#projects/ragnaroq" }, async (p) => {
    await main(p).getByRole("button", { name: "experience" }).click();
    await at(p, "#experience");
    await files(p).getByRole("button", { name: "education.sql" }).click();
    await at(p, "#education", "education");
    await main(p).getByRole("button", { name: "src.prajwal" }).click();
    await at(p, "");
  });

  both("focus enters the page and returns to its box", {}, async (p) => {
    await box(p, "projects").click();
    await box(p, "proj:1").focus();
    await p.keyboard.press("Enter");
    await focused(p, '[data-page="proj:1"]');
    await p.keyboard.press("Escape");
    await focused(p, '[data-box="proj:1"]');
  });

  both("focus goes to the page's box even when the file list opened it", {}, async (p) => {
    await openFile(p, "ai_systems.yml");
    await focused(p, '[data-page="skill:5"]');
    await p.locator(OPEN).getByRole("button", { name: "close" }).click();
    await focused(p, '[data-box="skills"]');
  });

  it("closing contact returns focus to the link that opened it", {}, async (p) => {
    const link = main(p).getByRole("button", { name: "contact" });
    await link.focus();
    await p.keyboard.press("Enter");
    await focused(p, '[data-page="contact"]');
    await p.keyboard.press("Escape");
    await p.waitForFunction(() => document.activeElement?.textContent === "contact", null, { timeout: 2000 });
  });

  both("Tab never reaches the graph behind a page", { hash: "#projects/ragnaroq" }, async (p) => {
    await focused(p, "[data-page]");
    for (let i = 0; i < 45; i++) {
      await p.keyboard.press("Tab");
      assert.equal(await p.evaluate(() => !!document.activeElement.closest("[data-graph]")), false);
    }
  });

  it("Enter on a jump result puts focus in the page", {}, async (p) => {
    await p.getByRole("button", { name: /jump to file/ }).first().click();
    await p.getByRole("dialog").waitFor();
    await p.waitForFunction(() => document.activeElement.tagName === "INPUT");
    await p.keyboard.type("medi");
    await p.keyboard.press("Enter");
    await at(p, "#projects/medi-vu", "proj:3");
    await p.waitForTimeout(400);
    await focused(p, '[data-page="proj:3"]');
  });

  it("the main navigation is short", {}, async (p) => {
    const names = await main(p).locator("button, a").evaluateAll((els) => els.map((e) => e.textContent.trim()));
    assert.deepEqual(names, ["src.prajwal", "experience", "projects", "about", "contact", "↓ resume.pdf"]);
    await main(p).getByRole("button", { name: "about" }).click();
    await at(p, "#about");
  });

  both("an unknown address shows home", { hash: "#projects/wildfire" }, async (p) => {
    await box(p, "projects").waitFor();
    assert.equal(await p.locator("[data-page]").count(), 0);
  });

  it("phone: the name on the top bar goes home", { ...PHONE, hash: "#projects/ragnaroq" }, async (p) => {
    await at(p, "#projects/ragnaroq", "proj:0");
    await p.getByRole("banner").getByRole("button", { name: /portfolio/ }).click();
    await at(p, "");
  });
});
