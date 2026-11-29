// Measures text jitter: renders frames without grain, and for each frame finds the text's vertical
// centre of mass in each text card. Smooth motion gives a smooth curve; pixel snapping gives steps
// that reverse direction. Reports the worst frame-to-frame wobble (second difference, in px) per window.
// Usage: node jitter.mjs <w> <h> <t0> <t1> [t0 t1 ...]
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT);
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".png": "image/png" };
const server = createServer(async (req, res) => {
  const p = path.join(ROOT, decodeURIComponent(new URL(req.url, "http://x").pathname));
  try { const b = await readFile(p); res.writeHead(200, { "content-type": TYPES[path.extname(p)] ?? "application/octet-stream" }); res.end(b); } catch { res.writeHead(404); res.end(); }
}).listen(0, "127.0.0.1");
await new Promise((r) => server.on("listening", r));
const [w, h, ...ts] = process.argv.slice(2).map(Number);
const FILM = process.env.FILM || "launch", SPOT = process.env.SPOT;
const browser = await chromium.launch({ executablePath: process.env.CHROME });
const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
await page.goto(`http://127.0.0.1:${server.address().port}/index.html?w=${w}&h=${h}&film=${FILM}${SPOT ? "&spot=" + SPOT : ""}`);
await page.waitForFunction(() => window.ready !== undefined); await page.evaluate(() => window.ready);
let worst = 0;
for (let i = 0; i < ts.length; i += 2) {
  const [a, b] = [ts[i], ts[i + 1]];
  // Per visible card: the row-weighted centroid of its text pixels, read from the composited frame.
  const series = {}, crops = {};
  for (let f = Math.ceil(a * 30); f < b * 30; f++) {
    await page.evaluate((f) => { window.frame(f); document.getElementById("grain").style.display = "none"; document.getElementById("coins").style.visibility = "hidden"; document.getElementById("mark").style.visibility = "hidden"; }, f);
    const keys = await page.evaluate(() => [...document.querySelectorAll(".card")].map((e, i) => [i, e.style.display !== "none" && +e.style.opacity > 0.99 && e.style.filter === "none" ? e.textContent.slice(0, 24) : null]).filter((x) => x[1]));
    for (const [i, k] of keys) {
      // Only this card visible; a fixed crop per card for the whole window.
      const r = await page.evaluate((i) => { const cs = document.querySelectorAll(".card"); cs.forEach((e, j) => (e.style.visibility = j === i ? "visible" : "hidden")); const r = cs[i].getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }, i);
      crops[k] ??= [Math.max(0, r[0] - 40) | 0, Math.max(0, r[1] - 40) | 0, Math.min(w, r[2] + 80) | 0, Math.min(h, r[3] + 80) | 0];
      const [cx, cy, cw, ch] = crops[k];
      const shot = await page.screenshot({ clip: { x: cx, y: cy, width: Math.min(cw, w - cx), height: Math.min(ch, h - cy) } });
      const c = await page.evaluate(async (png) => {
        const img = new Image(); img.src = "data:image/png;base64," + png; await img.decode();
        const cv = new OffscreenCanvas(img.width, img.height), g = cv.getContext("2d"); g.drawImage(img, 0, 0);
        const d = g.getImageData(0, 0, img.width, img.height).data, br = d[0], bg = d[1], bb = d[2];
        let s = 0, sy = 0;
        for (let o = 0, n = 0; o < d.length; o += 4, n++) { const v = Math.abs(d[o] - br) + Math.abs(d[o + 1] - bg) + Math.abs(d[o + 2] - bb); s += v; sy += v * Math.floor(n / img.width); }
        return s ? sy / s : null;
      }, shot.toString("base64"));
      if (c != null) (series[k] ??= []).push([f, c + cy]);
    }
    await page.evaluate(() => document.querySelectorAll(".card").forEach((e) => (e.style.visibility = "visible")));
  }
  for (const [k, s] of Object.entries(series)) {
    let m = 0, at = 0;
    for (let j = 2; j < s.length; j++) if (s[j][0] - s[j - 2][0] === 2) { const v = Math.abs(s[j][1] - 2 * s[j - 1][1] + s[j - 2][1]); if (v > m) { m = v; at = s[j - 1][0] / 30; } }
    if (process.env.DUMP && k.startsWith(process.env.DUMP)) console.log(s.map(([f, c]) => (f / 30).toFixed(2) + ":" + c.toFixed(2)).join(" "));
    if (s.length > 6) { worst = Math.max(worst, m); console.log(`${a}-${b}s  ${k.padEnd(24)} frames ${String(s.length).padStart(3)}  wobble ${m.toFixed(3)} px at ${at.toFixed(2)}s`); }
  }
}
console.log("WORST", worst.toFixed(3));
await browser.close(); server.close();
