/* Opens the built site in a browser for a test. Start it first:
   npx next build && npx next start -p 3100 */
import { chromium } from "playwright";

export const URL = process.env.SITE_URL ?? "http://localhost:3100/";

/** Set CHROMIUM to use a browser that is already on the machine. */
export const launch = () =>
  chromium.launch({ executablePath: process.env.CHROMIUM || undefined });

/** A fresh visitor. `played` marks the opening as already seen this session.
 *  `init` runs in the page before anything else, `lateScripts` holds the site's
 *  scripts back by that many milliseconds. */
export async function open(
  browser,
  { w = 1440, h = 900, hash = "", touch = false, reduce = false, played = true, theme, init, blockScripts = false, lateScripts = 0 } = {},
) {
  const context = await browser.newContext({
    viewport: { width: w, height: h },
    hasTouch: touch,
    isMobile: touch,
    reducedMotion: reduce ? "reduce" : "no-preference",
  });
  await context.addInitScript(
    ([seen, colours]) => {
      if (seen) sessionStorage.setItem("opened", "1");
      if (colours) localStorage.setItem("theme", colours);
    },
    [played, theme],
  );
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  page.errors = [];
  page.on("pageerror", (e) => page.errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error" && !(blockScripts && /ERR_FAILED/.test(m.text()))) page.errors.push(m.text());
  });
  if (blockScripts) await page.route("**/_next/static/chunks/**", (r) => r.abort());
  if (lateScripts)
    await page.route("**/_next/static/chunks/**", async (r) => {
      await new Promise((done) => setTimeout(done, lateScripts));
      await r.continue();
    });
  await page.goto(URL + hash, { waitUntil: lateScripts ? "commit" : "load" });
  return page;
}

export const close = (page) => page.context().close();
