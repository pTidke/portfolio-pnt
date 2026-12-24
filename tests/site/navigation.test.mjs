import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { close, launch, open } from "./open.mjs";

const OPEN = "[data-page]:not([inert])";
const box = (p, id) => p.locator(`[data-box="${id}"]`);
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
  const it = (name, options, run) =>
    test(name, async () => {
      const p = await open(browser, options);
      await run(p);
      assert.deepEqual(p.errors, []);
      await close(p);
    });

  it("a page opened from another section closes to its own, and back returns to the first", { hash: "" }, async (p) => {
    await box(p, "experience").click();
    await at(p, "#experience");
    await files(p).getByRole("button", { name: "ragnaroq.sql" }).click();
    await at(p, "#projects/ragnaroq", "proj:0");
    await p.keyboard.press("Escape");
    await at(p, "#projects");
    await p.goBack();
    await at(p, "#experience");
  });

  it("back from the second of two pages shows the first", { hash: "#projects/ragnaroq" }, async (p) => {
    await files(p).getByRole("button", { name: "medi_vu.sql" }).click();
    await at(p, "#projects/medi-vu", "proj:3");
    await p.goBack();
    await at(p, "#projects/ragnaroq", "proj:0");
  });

  it("back closes a page and forward opens it again", {}, async (p) => {
    await box(p, "projects").click();
    await box(p, "proj:0").click();
    await at(p, "#projects/ragnaroq", "proj:0");
    await p.goBack();
    await at(p, "#projects");
    await p.goForward();
    await at(p, "#projects/ragnaroq", "proj:0");
  });

  it("closing a page opened by a link lands on its section and adds no step", { hash: "#projects/ragnaroq" }, async (p) => {
    await at(p, "#projects/ragnaroq", "proj:0");
    const steps = await p.evaluate(() => history.length);
    await p.getByRole("button", { name: "close" }).click();
    await at(p, "#projects");
    assert.equal(await p.evaluate(() => history.length), steps);
    await p.keyboard.press("Escape");
    await at(p, "");
    assert.equal(await p.evaluate(() => history.length), steps);
  });

  it("about.md closes to the About section", { hash: "#readme" }, async (p) => {
    await at(p, "#readme", "about");
    await p.keyboard.press("Escape");
    await at(p, "#about");
  });

  it("contact closes to where it was opened, also after a reload", {}, async (p) => {
    await box(p, "projects").click();
    await at(p, "#projects");
    await main(p).getByRole("button", { name: "contact" }).click();
    await at(p, "#contact", "contact");
    await p.reload();
    await at(p, "#contact", "contact");
    await p.keyboard.press("Escape");
    await at(p, "#projects");
  });

  it("contact opened by a link closes to home", { hash: "#contact" }, async (p) => {
    await at(p, "#contact", "contact");
    await p.keyboard.press("Escape");
    await at(p, "");
  });

  it("escape twice at once ends at home with the history intact", {}, async (p) => {
    await box(p, "projects").click();
    await box(p, "proj:0").click();
    await at(p, "#projects/ragnaroq", "proj:0");
    await escapeTwice(p);
    await at(p, "");
    await p.waitForTimeout(500);
    await at(p, "");
    assert.equal(await p.locator("[data-page]").count(), 0);
    await p.goForward();
    await at(p, "#projects");
  });

  it("escape with the console open closes only the console", { hash: "#projects/ragnaroq" }, async (p) => {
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

  it("focus enters the page and returns to its box", {}, async (p) => {
    await box(p, "projects").click();
    await box(p, "proj:1").focus();
    await p.keyboard.press("Enter");
    await focused(p, '[data-page="proj:1"]');
    await p.keyboard.press("Escape");
    await focused(p, '[data-box="proj:1"]');
  });

  it("focus goes to the page's box even when the file list opened it", {}, async (p) => {
    await files(p).getByRole("button", { name: "ai_systems.yml" }).click();
    await focused(p, '[data-page="skill:5"]');
    await p.getByRole("button", { name: "close" }).click();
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

  it("Tab never reaches the graph behind a page", { hash: "#projects/ragnaroq" }, async (p) => {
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

  it("an unknown address shows home", { hash: "#projects/wildfire" }, async (p) => {
    await box(p, "projects").waitFor();
    assert.equal(await p.locator("[data-page]").count(), 0);
  });
});
