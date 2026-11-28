// Captures the website's app screens (components/story, the CSS iPhone on the home page) as PNGs for the films.
// Needs the site running (npm run start -- -p 3100) and PLAYWRIGHT. Usage: node capture-app.mjs [url]
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT);
const url = process.argv[2] ?? "http://localhost:3100";
const BEATS = [["hero", 0.35], ["morph", 1.6], ["welcome", 1.0], ["q0", 1.5], ["q1", 1.5], ["q2", 1.7], ["personalising", 1.8], ["home", 1.3], ["estimate", 1.6], ["result", 1.3]];
const start = (id) => { let s = 0; for (const [b, l] of BEATS) { if (b === id) return [s, l]; s += l; } };
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 3, reducedMotion: "no-preference" });
await page.goto(url, { waitUntil: "networkidle" });
const top = await page.evaluate(() => document.querySelector(".story-phone").closest("section").getBoundingClientRect().top + scrollY);
for (const id of ["home", "estimate", "result"]) {
  const [s, l] = start(id);
  // Arrive from the beat above, as a visitor would, so the estimate plays its ticks.
  for (const f of [0.0, 0.5]) { await page.evaluate((y) => scrollTo(0, y), top + (s + f * l) * 900); await page.waitForTimeout(400); }
  await page.waitForTimeout(3600);
  await page.locator(".story-phone .phone-screen").screenshot({ path: `assets/app/${id}.png` });
  console.log("captured", id);
}
await browser.close();
