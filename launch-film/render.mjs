// Renders the films: the launch film by default, or the social cut with FILM=social, the 15-second cut with FILM=bumper. Usage:
//   node render.mjs stills <w> <h> <t1,t2,...> <outdir>   — PNG stills for review
//   node render.mjs audio                                 — the score (out/score.wav, or out/social-score.wav)
//   node render.mjs video <w> <h> <out.mp4>               — frames + score → H.264/AAC
// Needs PLAYWRIGHT (path to a playwright package) and FFMPEG (path to an ffmpeg binary) in the environment.
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT);
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".png": "image/png" };

const server = createServer(async (req, res) => {
  const p = path.join(ROOT, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!p.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  try { const body = await readFile(p); res.writeHead(200, { "content-type": TYPES[path.extname(p)] ?? "application/octet-stream" }); res.end(body); }
  catch { res.writeHead(404); res.end(); }
}).listen(0, "127.0.0.1");
await new Promise((r) => server.on("listening", r));
const base = `http://127.0.0.1:${server.address().port}`;
const FILM = process.env.FILM || "launch";
// A spot (FILM=spot SPOT=<name>) is a script in spots/, scored by spot-audio.js.
const SPOT = process.env.SPOT;
const WAV = FILM === "spot" ? `out/spot-${SPOT}.wav` : { social: "out/social-score.wav", bumper: "out/bumper-score.wav", accountantless: "out/accountantless-score.wav" }[FILM] ?? "out/score.wav";
const AUDIO = { social: "social-audio.js", bumper: "bumper-audio.js", spot: "spot-audio.js", accountantless: "accountantless-audio.js" }[FILM] ?? "audio.js";
// 3D films (WebGL) render on the GPU: CHROME_ARGS="--use-angle=metal --enable-gpu --ignore-gpu-blocklist".
const browser = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: (process.env.CHROME_ARGS ?? "").split(" ").filter(Boolean) });

async function open(w, h) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => console.error("page error:", e.message));
  // QUERY passes extra options to the page, e.g. QUERY=end=green.
  await page.goto(`${base}/index.html?w=${w}&h=${h}&film=${FILM}${SPOT ? "&spot=" + SPOT : ""}${process.env.QUERY ? "&" + process.env.QUERY : ""}`);
  await page.waitForFunction(() => window.ready !== undefined);
  await page.evaluate(() => window.ready);
  return page;
}

const [mode, ...args] = process.argv.slice(2);
try {
  if (mode === "stills") {
    const [w, h, times, out] = args;
    await mkdir(out, { recursive: true });
    const page = await open(+w, +h);
    for (const t of times.split(",").map(Number)) {
      await page.evaluate((t) => window.seek(t), t);
      await page.screenshot({ path: path.join(out, `t${String(t).padStart(6, "0")}.png`) });
    }
  } else if (mode === "audio") {
    const page = await open(640, 360);
    await page.addScriptTag({ type: "module", url: `${base}/${AUDIO}` });
    const n = await page.evaluate(async () => { while (!window.renderScore) await new Promise((r) => setTimeout(r, 50)); return window.renderScore(); });
    const chunks = [];
    for (let i = 0; i < n; i++) chunks.push(Buffer.from(await page.evaluate((i) => window.scoreChunk(i), i), "base64"));
    await mkdir(path.join(ROOT, "out"), { recursive: true });
    await writeFile(path.join(ROOT, WAV), Buffer.concat(chunks));
    console.log("wrote", WAV);
  } else if (mode === "video") {
    const [w, h, out] = args;
    const pages = await Promise.all(Array.from({ length: 5 }, () => open(+w, +h)));
    const frames = await pages[0].evaluate(() => window.FRAMES);
    const ff = spawn(process.env.FFMPEG, ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", "30", "-c:v", "mjpeg", "-i", "-",
      "-i", path.join(ROOT, WAV), "-map", "0:v", "-map", "1:a",
      "-c:v", "libx264", "-preset", "slow", "-crf", "15", "-tune", "film", "-vf", "scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-r", "30",
      "-c:a", "aac", "-b:a", "320k", "-shortest", "-movflags", "+faststart", out], { stdio: ["pipe", "inherit", "inherit"] });
    const done = new Promise((r, j) => ff.on("close", (c) => (c === 0 ? r() : j(new Error("ffmpeg exited " + c)))));
    const shoot = async (page, i) => { await page.evaluate((i) => window.frame(i), i); return page.screenshot({ type: "jpeg", quality: 95 }); };
    const started = Date.now();
    for (let i = 0; i < frames; i += pages.length) {
      const shots = await Promise.all(pages.map((p, k) => (i + k < frames ? shoot(p, i + k) : null)));
      for (const s of shots) if (s && !ff.stdin.write(s)) await new Promise((r) => ff.stdin.once("drain", r));
      if (i % 300 === 0) console.log(`${out}: frame ${i}/${frames} (${Math.round((Date.now() - started) / 1000)}s)`);
    }
    ff.stdin.end();
    await done;
    console.log("wrote", out);
  }
} finally {
  await browser.close();
  server.close();
}
