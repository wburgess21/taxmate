// Shared pieces for the films: the frame, text cards, backgrounds, coins, sparkles and coin exits.
// Every frame is a pure function of its time, so frames can be rendered in any order, on several pages.
import { Coin, Geometry, drawCoin, starPath, hex, TAU } from "./lib/engine.js";
export { drawCoin, starPath, hex, TAU };
export { Geometry } from "./lib/engine.js";
export { markSvg } from "./lib/markSvg.js";

const q = new URLSearchParams(location.search);
export const W = +q.get("w") || 1920, H = +q.get("h") || 1080;
export const CX = W / 2, CY = H / 2;
/** Square or taller: narrow layouts. */
export const SQ = W / H < 1.3;
/** Portrait (9:16). */
export const TALL = H / W > 1.3;
export const C = { black: "#0a0f0c", cream: "#f4f3ee", ink: "#0f1712", muted: "#5d6761", brand: "#005424", green: "#00431d", gold: "#ddad44" };

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ramp = (t, a, b) => clamp((t - a) / (b - a));
export const out3 = (u) => 1 - Math.pow(1 - clamp(u), 3);
export const io3 = (u) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
export const rnd = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7 + 0.5) * 43758.5453; return x - Math.floor(x); };
export const mix = (c1, c2, u) => { const a = hex(c1), b = hex(c2); return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], u))).join(" ")})`; };

// ---------- Frame ----------
export const frame = document.getElementById("frame");
frame.style.width = W + "px"; frame.style.height = H + "px";
export const stage = document.getElementById("stage");
export const bg = document.getElementById("bg");
const canvas = document.getElementById("coins");
canvas.width = W; canvas.height = H;
export const ctx = canvas.getContext("2d");
const grain = document.getElementById("grain");
grain.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>`)}")`;
grain.style.opacity = "0.10";
document.getElementById("vignette").style.background = "radial-gradient(ellipse 75% 70% at 50% 50%, transparent 62%, rgba(0,0,0,0.07))";
export function grainAt(frameIndex) {
  grain.style.backgroundPosition = `${Math.floor(rnd(frameIndex, 1) * 220)}px ${Math.floor(rnd(frameIndex, 2) * 220)}px`;
}

// ---------- Text cards ----------
// t0/t1: on and off; fi/fo: fade lengths; x/y: offset from centre.
// mode: "fade" (drift up out of a blur), "cut" (hard), "slam" (hard, settling from slightly large), "rise" (quick lift).
const cards = [];
export function card(t0, t1, html, o = {}) {
  const el = document.createElement("div");
  el.className = "card " + (o.cls ?? "serif");
  el.innerHTML = html;
  Object.assign(el.style, { fontSize: (o.size ?? 64) + "px", color: o.color ?? C.ink, width: (o.width ?? Math.min(W * 0.84, 1500)) + "px", ...(o.style ?? {}) });
  stage.appendChild(el);
  const mode = o.mode ?? (o.cut ? "cut" : "fade");
  const hard = mode === "cut" || mode === "slam";
  cards.push({ el, t0, t1, mode, fi: o.fi ?? (hard ? 0.001 : mode === "rise" ? 0.18 : 1.2), fo: o.fo ?? (hard ? 0.001 : 0.7), x: o.x ?? 0, y: o.y ?? 0, punch: !!o.punch, drift: o.drift ?? (mode === "rise" ? 34 : 16) });
  return el;
}
export function renderCards(t) {
  for (const c of cards) {
    // Hard cuts are fully on from their first frame: cut times land exactly on frames, where a ramp would still read 0.
    const hard = c.mode === "cut" || c.mode === "slam";
    const a = Math.min(hard ? 1 : ramp(t, c.t0, c.t0 + c.fi), c.fo > 0.002 ? 1 - ramp(t, c.t1 - c.fo, c.t1) : 1);
    if (t < c.t0 || t >= c.t1 || a <= 0) { c.el.style.display = "none"; continue; }
    c.el.style.display = "block";
    c.el.style.opacity = a.toFixed(3);
    let dy = 0, sc = 1;
    if (c.mode === "fade") dy = (1 - out3(ramp(t, c.t0, c.t0 + c.fi))) * c.drift; // lands while still blurred, so its last pixel step is hidden
    if (c.mode === "rise") dy = (1 - out3(ramp(t, c.t0, c.t0 + 0.4))) * c.drift;
    if (c.mode === "slam") sc = 1 + 0.16 * (1 - out3(ramp(t, c.t0, c.t0 + 0.2)));
    if (c.punch) sc *= 1 + 0.035 * (1 - out3(ramp(t, c.t0, c.t0 + 0.35))); // settles fast: a slow shrink makes type shimmer
    c.el.style.transform = `translate(calc(-50% + ${c.x}px), calc(-50% + ${c.y + dy}px)) scale(${sc})`;
    c.el.style.filter = c.mode === "fade" && a < 0.995 ? `blur(${((1 - a) * 7).toFixed(2)}px)` : c.mode === "rise" && a < 0.995 ? `blur(${((1 - a) * 4).toFixed(2)}px)` : "none";
  }
}

/** A background colour from [time, colour] keyframes, eased between each pair. */
export function backdrop(keys) {
  return (t) => {
    for (let i = 0; i < keys.length - 1; i++) {
      const [a, ca] = keys[i], [b, cb] = keys[i + 1];
      if (t >= a && t < b) return mix(ca, cb, io3((t - a) / (b - a)));
    }
    return keys[keys.length - 1][1];
  };
}

// ---------- Coins ----------
export function coin(x, y, s, o) {
  const c = new Coin();
  c.p = { x, y, s: Math.max(0, s), wx: o.wx ?? 0.5, wy: o.wy ?? 0.6, lz: o.lz ?? 0, g: o.g ?? 1 };
  c.face = o.face ?? null;
  c.ink = hex(o.ink); c.inkTarget = c.ink;
  c.idle = !!o.idle; c.phase = o.phase ?? 0.7; c.opacity = 1; c.tiltOuter = !!o.tilt;
  return c;
}

/** Scale over time for a coin popping in: a spring overshoot from nothing. */
export const popIn = (v, k = 7, w = 11) => (v <= 0 ? 0 : 1 - Math.exp(-k * v) * Math.cos(w * v));
/** Scale over time for a coin popping out: a small anticipation swell, then gone. */
export function popOut(v, len = 0.3) {
  if (v <= 0) return 1;
  if (v < 0.08) return 1 + 0.12 * out3(v / 0.08);
  const u = (v - 0.08) / (len - 0.08);
  return u >= 1 ? 0 : 1.12 * (1 - u * u);
}
/** Distance fallen under gravity since `v` seconds ago. */
export const sink = (v, g = 4200) => (v <= 0 ? 0 : 0.5 * g * v * v);

/** Four-point sparkles, as the engine's Stars.draw, from a fixed seed. */
export function sparkles(t, t0, x, y, n, d0, d1, size, ink, seed) {
  for (let i = 0; i < n; i++) {
    const life = 0.75 + rnd(i, seed) * 0.5, f = (t - t0 - rnd(i, seed + 7) * 0.12) / life;
    if (f <= 0 || f >= 1) continue;
    const a = (i / n) * TAU + (rnd(i, seed + 1) - 0.5) * 0.7, d = lerp(d0, d1 * (0.7 + 0.5 * rnd(i, seed + 2)), out3(f));
    let sc;
    if (f < 0.22) { const u = f / 0.22, c1 = 1.7; sc = 1 + (c1 + 1) * (u - 1) ** 3 + c1 * (u - 1) ** 2; } else sc = 1 - ((f - 0.22) / 0.78) ** 2;
    if (sc <= 0) continue;
    ctx.save();
    ctx.translate(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.9);
    ctx.rotate((rnd(i, seed + 3) + (rnd(i, seed + 4) - 0.5) * 3 * f) * Math.PI / 2);
    starPath(ctx, size * (0.6 + 0.7 * rnd(i, seed + 5)) * sc);
    ctx.fillStyle = ink; ctx.fill();
    ctx.restore();
  }
}

export function shadow(x, y, rx, a) {
  if (a <= 0.001) return;
  ctx.save();
  ctx.translate(x, y); ctx.scale(1, 0.16);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, `rgba(15,23,18,${0.22 * a})`); g.addColorStop(1, "rgba(15,23,18,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill();
  ctx.restore();
}

/**
 * The end-card logo drawn as the app's two 3D coins (posed as the mark, Geometry.artCoins) with the website's logo spin
 * (components/site/SpinCoins.tsx, the "Get the app" hover). The site swaps its flat artwork for the coins and back
 * again; full-screen that swap shows, so here the coins are the logo for the whole end card and there is nothing to swap.
 *
 * From `reveal` the coins pop in like the flat mark did. At `spinAt` the top coin spins a full turn with a hop and the
 * back one follows 0.09 s later the other way, with the site's springs and impulses, stepped at a fixed rate so every
 * frame is reproducible. The mark's two stars stay put and pulse as the coins come round (0.2 s and 0.38 s).
 */
export function coinMark(t, reveal, spinAt, cx, cy, height, inkHex) {
  if (t < reveal) return;
  const s = popIn(t - reveal, 6, 9);
  if (s <= 0) return;
  const k = height / 40, v = t - spinAt;
  const rest = Geometry.artCoins(cx, cy, height * s);
  const front = new Coin(), back = new Coin();
  front.z = 1;
  for (const [c, p, pose] of [[front, rest.front, Geometry.frontRest], [back, rest.back, Geometry.backRest]]) {
    c.idle = false; c.kp = [150, 16]; c.kr = [100, 17];
    c.setInk(hex(inkHex), true);
    c.snap(p.x, p.y, rest.scale);
    c.snapAngles(pose);
  }
  if (v > 0) {
    front.t.wy += TAU; front.v.y -= 70 * k;
    const dt = 1 / 240;
    let backGone = false;
    for (let u = 0; u < Math.min(v, 2.5) - 1e-9; u += dt) {
      if (!backGone && u >= 0.09) { back.t.wy -= TAU; back.v.y -= 55 * k; backGone = true; }
      front.update(dt); back.update(dt);
    }
  }
  drawCoin(ctx, back, { time: t, reduceMotion: true });
  drawCoin(ctx, front, { time: t, reduceMotion: true });
  // The mark's stars (upperStar and lowerStar in lib/coins/paths.ts: radii 135 and 105 in the 1457-high artwork).
  const unit = (height * s) / 1457;
  for (const [at, p, r] of [[0.2, rest.stars.upper, 135 * unit], [0.38, rest.stars.lower, 105 * unit]]) {
    const f = (v - at) / 0.45, pulse = f > 0 && f < 1 ? 0.5 * Math.sin(Math.PI * f) : 0;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(pulse * 0.5); starPath(ctx, r * (1 + pulse)); ctx.fillStyle = inkHex; ctx.fill(); ctx.restore();
  }
}

export function clearCoins() { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); }

/**
 * Exposes the film to the renderer. `cuts` are [start, end) spans of the timeline left out of the finished film: frame
 * times skip over them, so everything after a cut plays that much earlier. `seek` stays in timeline time, for stills.
 */
export function mount(render, FPS, DURATION, cuts = []) {
  const removed = cuts.reduce((s, [a, b]) => s + (b - a), 0);
  const source = (t) => { for (const [a, b] of cuts) if (t >= a) t += b - a; return t; };
  window.FRAMES = Math.round((DURATION - removed) * FPS);
  window.frame = (i) => { grainAt(i); render(source(i / FPS)); };
  window.seek = (t) => { grainAt(Math.round(t * FPS)); render(t); };
  window.ready = document.fonts.ready.then(() => Promise.all([...document.fonts].map((f) => f.load()))).then(() => { render(0); return true; });
}
