// The launch film (1:50). Picture only; the score is audio.js.
import {
  W, H, CX, CY, SQ, C, clamp, lerp, ramp, out3, io3, rnd, stage, bg, ctx, card, renderCards, backdrop,
  coin, drawCoin, popOut, sink, sparkles, shadow, starPath, clearCoins, mount, Geometry, markSvg, TAU,
} from "./kit.js";
import { FPS, DURATION, PILES, DROPS, GROUPS, TOOL_TIMES, STATS, DEADLINE, WORDS, SILENCE, REVEAL, CUTS } from "./data.js";

const light = C.cream;

// 1 — Black. The opening.
card(1.0, 8.4, "For as long as there have been people,", { size: 62, color: light, y: -42, fi: 1.6, fo: 0.9 });
card(4.6, 8.4, "there have been taxes.", { size: 62, color: light, y: 42, fi: 1.6, fo: 0.9 });

// 2 — 1799.
card(9.9, 18.6, "London, 1799", { cls: "label", size: 20, color: C.muted, y: -150, fi: 1.0 });
card(10.6, 18.6, "Income tax is introduced to pay for a war with Napoleon.", { size: SQ ? 66 : 72, y: -20, width: SQ ? 880 : 1300, fi: 1.6 });
card(14.4, 18.6, "It was meant to be temporary.", { cls: "serif italic", size: 44, color: C.muted, y: SQ ? 140 : 110, fi: 1.4 });

// 3 — 227 years later.
card(19.4, 22.7, "227 years later.", { size: 132, fi: 1.4, fo: 0.4 });

// 4 — The figures. Hard cuts.
STATS.forEach(([t, big, cap], i) => {
  const end = i < STATS.length - 1 ? STATS[i + 1][0] : DEADLINE;
  card(t, end, big, { size: 240, y: -30, mode: "cut", punch: true });
  card(t, end, cap, { cls: "label", size: 22, color: C.muted, y: 130, mode: "cut" });
});
card(DEADLINE + 0.25, 32.7, "31 January.", { size: 150, color: light, fi: 1.0, fo: 0.5, drift: 0 });

// 5 — The problem.
card(33.6, 40.4, "Most people never see it coming.", { size: SQ ? 66 : 76, y: -50, fi: 1.4 });
card(36.6, 40.4, "We decided that was no longer acceptable.", { cls: "serif italic", size: SQ ? 44 : 50, color: C.muted, y: SQ ? 90 : 60, fi: 1.4 });

// 6 — One coin.
card(45.4, 48.6, "It begins with a single coin.", { size: 54, y: 290, fi: 1.2 });

// 7 — £45,000, in coins.
card(49.3, 57.6, "£45,000 a year.", { size: 92, y: SQ ? -420 : -410, fi: 1.0 });
card(49.9, 57.6, "Take Home Pay · Tax year 2026/27 · Each coin is £1,000", { cls: "sans", size: SQ ? 19 : 22, color: C.muted, y: SQ ? -352 : -345, fi: 1.0 });
const pileGap = SQ ? 320 : 440;
PILES.forEach((p, i) => {
  const t = 54.4 + i * 0.3;
  card(t, 57.6, p.label, { cls: "label", size: 17, color: C.muted, x: (i - 1) * pileGap, y: 318, width: 300, fi: 0.8, fo: 0.5 });
  card(t + 0.15, 57.6, p.amount, { size: 54, color: p.ink, x: (i - 1) * pileGap, y: 372, width: 340, fi: 0.8, fo: 0.5 });
});

// 8 — Eleven tools.
card(58.4, 60.0, "Eleven tools.", { size: 76, y: -410, fi: 0.6, fo: 0.25 });
card(60.0, 61.6, "Three disciplines.", { size: 76, y: -410, fi: 0.4, fo: 0.25 });
card(61.6, 66.6, "One purpose.", { size: 76, y: -410, fi: 0.4, fo: 0.5 });
const toolSpacing = SQ ? 238 : 300, rowY = [-150, 75, 300];
const toolPos = [];
GROUPS.forEach((g, r) => {
  card(TOOL_TIMES[toolPos.length], 66.4, g.title, { cls: "label", size: 15, color: g.ink, y: rowY[r] - 84, fi: 0.8, fo: 0.35 });
  g.tools.forEach(([name, icon], j) => {
    const k = toolPos.length, x = (j - (g.tools.length - 1) / 2) * toolSpacing;
    toolPos.push({ x: CX + x, y: CY + rowY[r], icon, ink: g.ink, k });
    // Each name leaves with its coin.
    card(TOOL_TIMES[k] + 0.15, 66.25 + (10 - k) * 0.035, name, { cls: "sans", size: SQ ? 18 : 20, x, y: rowY[r] + 70, width: toolSpacing - 12, fi: 0.7, fo: 0.15 });
  });
});
const TOOLS_OUT = 66.2;

// 10 — Privacy.
card(76.4, 81.4, "Your numbers never leave your device.", { size: SQ ? 70 : 82, color: light, y: SQ ? 110 : 100, width: SQ ? 900 : 1500, fi: 1.4 });
card(78.2, 81.4, "No account. Nothing sent to us.", { cls: "sans", size: 28, color: "rgba(244,243,238,0.72)", y: SQ ? 250 : 200, fi: 1.2 });

// 11 — The crescendo.
WORDS.forEach(([t0, t1, w], i) => card(t0, t1, w, { size: SQ ? 112 : 132, color: i === WORDS.length - 1 ? C.gold : light, mode: "cut", punch: true }));

// 12 — Introducing.
const markEl = document.getElementById("mark");
markEl.innerHTML = markSvg(C.brand);
const markH = 300, markW = markH * (1428 / 1457), markY = -120;
Object.assign(markEl.style, { width: markW + "px", height: markH + "px" });
card(90.7, 102.6, "Introducing", { cls: "label", size: 22, color: C.muted, y: 108, fi: 1.4, fo: 1.0 });
card(91.6, 102.6, "TaxMate", { size: 150, y: 205, fi: 1.8, fo: 1.0 });
card(96.4, 102.6, "Available today on iPhone and iPad.", { cls: "sans", size: 28, color: C.ink, y: 322, fi: 1.2, fo: 1.0 });
card(97.2, 102.6, "taxmate-app.com", { cls: "sans", size: 22, color: C.muted, y: 368, fi: 1.2, fo: 1.0 });

// 13 — The tag.
card(103.8, 109.2, "Income tax was meant to be temporary.", { size: SQ ? 58 : 64, color: light, y: -40, fi: 1.6, fo: 0.8 });
card(106.2, 109.2, "The confusion can be.", { cls: "serif italic", size: SQ ? 58 : 64, color: C.gold, y: 46, fi: 1.6, fo: 0.8 });

// ---------- Background and camera ----------
const bgAt = backdrop([
  [0, C.black], [9.0, C.black], [10.4, C.cream], [DEADLINE, C.cream], [DEADLINE + 0.001, C.black], [32.8, C.black], [33.5, C.cream],
  [75.0, C.cream], [75.7, C.green], [81.6, C.green], [82.0, C.black], [89.0, C.black], [90.4, C.cream], [102.8, C.cream], [103.4, C.black], [DURATION, C.black],
]);
// The camera holds still: a slow push moves type a fraction of a pixel per frame, and the browser snaps it a whole pixel at a time, so it shakes.

// ---------- Coins ----------
const LAND = 44.5, HERO_OUT = 48.15;
function heroCoin(t) {
  if (t < 41.2 || t > 49) return;
  const u = ramp(t, 41.4, LAND), yEnd = CY - 40, v = t - LAND, e = t - HERO_OUT;
  const y = v < 0 ? lerp(-240, yEnd, 1 - Math.pow(1 - u, 2.4)) : yEnd;
  let s = 1.5;
  if (v > 0) s *= 1 + 0.07 * Math.exp(-6 * v) * Math.sin(18 * v);
  // Leaves with a quick spin, a swell and a snap to nothing.
  const out = popOut(e, 0.42);
  const wy = (v < 0 ? lerp(-4.4, 0.6, out3(u)) : 0.6 + 0.4 * io3(ramp(t, 45.4, HERO_OUT))) + (e > 0 ? 9 * e * e : 0);
  const wx = v < 0 ? lerp(1.15, 0.5, out3(u)) : 0.5;
  const g = v > 0 ? 1 - 0.25 * Math.exp(-8 * v) * Math.cos(12 * v) : 1;
  shadow(CX, yEnd + 200, 190 * Math.min(1, out), u * u * Math.min(1, out));
  if (out > 0) drawCoin(ctx, coin(CX, y, s * out, { wx, wy, face: "£", ink: C.brand, g, idle: v > 0, phase: 1.3 }), { time: t });
  if (v > 0) sparkles(t, LAND, CX, yEnd, 12, 150, 300, 15, C.gold, 3);
  if (e > 0.25) sparkles(t, HERO_OUT + 0.3, CX, yEnd, 8, 20, 160, 11, C.gold, 9);
}

const PILES_OUT = 57.15;
function piles(t) {
  if (t < 49.8 || t > 58.2) return;
  const s = 0.38, rise = Geometry.stackRise(s), base = CY + 262;
  PILES.forEach((p, i) => {
    const x0 = CX + (i - 1) * pileGap;
    shadow(x0, base + 26, 80, ramp(t, 50, 51) * (1 - ramp(t, PILES_OUT, PILES_OUT + 0.15)));
    for (const d of DROPS) {
      if (d.pile !== i || t < d.t0) continue;
      const ty = base - d.k * rise, u = ramp(t, d.t0, d.tl), v = t - d.tl;
      // The floor gives way: the stack drops out of frame, bottom first, a pile at a time.
      const fall = sink(t - (PILES_OUT + i * 0.07 + d.k * 0.006));
      const y = (v < 0 ? lerp(-90, ty, u * u) : ty - 9 * Math.exp(-9 * v) * Math.abs(Math.sin(16 * v))) + fall;
      if (y - 60 > H) continue;
      const x = x0 + (rnd(d.k, i) - 0.5) * 5;
      const wobble = v < 0 ? 1 - u : 0, tumble = fall > 0 ? fall / 600 : 0;
      drawCoin(ctx, coin(x, y, s, { wx: Geometry.lying + 0.5 * wobble + tumble * (rnd(d.k, i + 2) - 0.5), wy: (rnd(d.k, i + 9) - 0.5) * 0.1 + wobble * 0.6, lz: rnd(d.k, i + 4) * TAU, ink: p.ink }), { time: t });
      if (v > 0 && d.k === p.n - 1 && fall === 0) sparkles(t, d.tl, x, ty - 10, 6, 40, 80, 8, C.gold, 20 + i);
    }
  });
}

function tools(t) {
  if (t < 58.6 || t > 67) return;
  for (const p of toolPos) {
    const v = t - TOOL_TIMES[p.k], e = t - (TOOLS_OUT + (10 - p.k) * 0.035);
    if (v <= 0) continue;
    const s = 0.44 * (1 - Math.exp(-7 * v) * Math.cos(11 * v)) * popOut(e);
    if (s <= 0) continue;
    drawCoin(ctx, coin(p.x, p.y, s, { wx: 0.45, wy: 0.6 - 2.6 * Math.exp(-5 * v) + (e > 0 ? 6 * e : 0), face: "@" + p.icon, ink: p.ink, idle: true, phase: p.k * 0.9 }), { time: t });
    sparkles(t, TOOL_TIMES[p.k] + 0.05, p.x, p.y, 5, 40, 75, 7, p.ink, 40 + p.k);
  }
}

const LOCK_OUT = 81.15;
function lockCoin(t) {
  if (t < 75.5 || t > 82) return;
  const v = t - 75.7, e = t - LOCK_OUT;
  if (v <= 0) return;
  const s = 0.95 * (1 - Math.exp(-5 * v) * Math.cos(8 * v)) * popOut(e, 0.36);
  if (s <= 0) return;
  drawCoin(ctx, coin(CX, CY - (SQ ? 140 : 150), s, { wx: 0.42, wy: 0.6 - 3.2 * Math.exp(-3.5 * v) + 0.25 * Math.sin(v * 0.7) + (e > 0 ? 7 * e : 0), face: "@lock", ink: C.cream, idle: true, phase: 2.1 }), { time: t });
}

function revealStars(t) {
  if (t < REVEAL || t > 103) return;
  const fade = 1 - ramp(t, 101.8, 102.6);
  const pts = [[-0.95, -0.55, 18], [0.9, -0.75, 13], [1.05, 0.35, 16], [-1.1, 0.45, 12], [0.15, -1.0, 10], [-0.7, -1.0, 9]];
  pts.forEach(([dx, dy, r], i) => {
    const t0 = REVEAL + 0.9 + i * 0.4, f = ((t - t0) % 3.2) / 1.3;
    if (t < t0 || f > 1) return;
    ctx.save();
    ctx.translate(CX + dx * markW * 0.9, CY + markY + dy * markH * 0.75);
    ctx.rotate(f * 0.6);
    starPath(ctx, r * Math.sin(Math.PI * f)); ctx.fillStyle = C.gold; ctx.globalAlpha = fade; ctx.fill();
    ctx.restore();
  });
}

// ---------- Render ----------
function render(t) {
  bg.style.background = bgAt(t);
  renderCards(t);


  const ma = Math.min(ramp(t, REVEAL, REVEAL + 1.8), 1 - ramp(t, 101.8, 102.6));
  markEl.style.opacity = t > REVEAL && t < 102.8 ? ma : 0;
  const mu = out3(ramp(t, REVEAL, REVEAL + 2.6));
  markEl.style.transform = `translate(-50%, calc(-50% + ${markY + (1 - mu) * 14}px)) scale(${0.93 + 0.07 * mu})`;
  markEl.style.filter = ma < 0.995 ? `blur(${(1 - ma) * 10}px)` : "none";

  clearCoins();
  heroCoin(t); piles(t); tools(t); lockCoin(t); revealStars(t);
}

mount(render, FPS, DURATION, CUTS);
