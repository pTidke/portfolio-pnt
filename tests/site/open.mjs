/* Opens the built site in a browser for a test. Start it first:
   npx next build && npx next start -p 3100 */
import { chromium } from "playwright";

export const URL = process.env.SITE_URL ?? "http://localhost:3100/";

/** Set CHROMIUM to use a browser that is already on the machine. */
export const launch = () =>
  chromium.launch({ executablePath: process.env.CHROMIUM || undefined });

/** A fresh visitor. `played` marks the opening as already seen this session. */
export async function open(
  browser,
  { w = 1440, h = 900, hash = "", touch = false, reduce = false, played = true, theme, blockScripts = false } = {},
) {
  const context = await browser.newContext({
    viewport: { width: w, height: h },
    hasTouch: touch,
    isMobile: touch,
    reducedMotion: reduce ? "reduce" : "no-preference",
  });
  await context.addInitScript(
    ([seen, colours]) => {
      if (seen) for (const k of ["opened", "booted"]) sessionStorage.setItem(k, "1");
      if (colours) localStorage.setItem("theme", colours);
    },
    [played, theme],
  );
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  page.errors = [];
  page.on("pageerror", (e) => page.errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error" && !(blockScripts && /ERR_FAILED/.test(m.text()))) page.errors.push(m.text());
  });
  if (blockScripts) await page.route("**/_next/static/chunks/**", (r) => r.abort());
  await page.goto(URL + hash);
  return page;
}

export const close = (page) => page.context().close();
