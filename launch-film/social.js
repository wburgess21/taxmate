// The social cut (0:40). Same voice as the launch film, at 120 BPM: hard cuts on the beat, slams, shakes.
import {
  W, H, CX, CY, SQ, TALL, C, lerp, ramp, out3, io3, rnd, frame, stage, bg, ctx, card, renderCards, backdrop,
  coin, drawCoin, popIn, popOut, sink, sparkles, shadow, starPath, clearCoins, mount, Geometry, markSvg, TAU,
} from "./kit.js";
import {
  FPS, DURATION, PILES, GROUPS, OPEN, HISTORY, STATS, BREATH, DROP, DROPS, PILES_OUT, TOOL_TIMES, TOOLS_OUT,
  PRIVACY, LOCK_OUT, WORDS, SILENCE, REVEAL, TAG, HITS, CUTS,
} from "./social-data.js";

const light = C.cream;
const big = Math.min(250, W * 0.21);
// Portrait is watched on a phone held at arm's length: small type comes up a size.
const TK = TALL ? 1.35 : 1;

// Hook.
card(OPEN + 0.02, 1.5, "31 January.", { size: TALL ? 170 : 150, color: light, mode: "slam", punch: true });
card(1.5, HISTORY, "It is closer than you think.", { size: 64 * TK, color: light, mode: "rise", fo: 0.15 });

// History, at speed.
card(HISTORY, 4.9, "1799.", { size: big, y: -30, mode: "slam", punch: true });
card(HISTORY + 0.1, 4.9, "Income tax is introduced", { cls: "label", size: 22 * TK, color: C.muted, y: 120, mode: "rise" });
card(4.9, 6.4, "“Temporary.”", { cls: "serif italic", size: big * 0.8, y: -30, mode: "slam", punch: true });
card(5.0, 6.4, "The plan at the time", { cls: "label", size: 22 * TK, color: C.muted, y: 110, mode: "rise" });
card(6.4, 8.0, "227 years later.", { size: 120, mode: "rise", fo: 0.1 });

// The figures, on the beat.
STATS.forEach(([t, n, cap], i) => {
  const end = i < STATS.length - 1 ? STATS[i + 1][0] : BREATH;
  card(t, end, n, { size: big, y: -30, mode: "slam", punch: true });
  card(t, end, cap, { cls: "label", size: 20 * TK, color: C.muted, y: 120, mode: "cut" });
});
card(10.95, BREATH, "Yes, really.", { cls: "serif italic", size: 44 * TK, color: C.muted, y: 190, mode: "rise" });

// The drop.
card(DROP, 13.0, "Enough.", { size: TALL ? 210 : 190, color: light, mode: "slam", punch: true });

// £45,000 in coins.
const pileGap = SQ ? 320 : 440, pileS = TALL ? 0.42 : 0.38, pileBase = CY + (TALL ? 330 : 262), titleY = TALL ? -560 : -420;
card(13.0, 16.7, "£45,000 a year.", { size: TALL ? 110 : 92, y: titleY, mode: "slam" });
card(13.15, 16.7, "Take Home Pay · 2026/27 · Each coin is £1,000", { cls: "sans", size: (20) * TK, color: C.muted, y: titleY + (TALL ? 84 : 66), mode: "rise", fo: 0.2 });
PILES.forEach((p, i) => {
  const t = 15.1 + i * 0.25, y0 = pileBase - CY;
  card(t, PILES_OUT + 0.1, p.label, { cls: "label", size: TALL ? 19 : 17, color: C.muted, x: (i - 1) * pileGap, y: y0 + 56, width: pileGap, style: { whiteSpace: "nowrap", letterSpacing: "0.12em" }, mode: "rise", fo: 0.12 });
  card(t + 0.08, PILES_OUT + 0.1, p.amount, { size: TALL ? 64 : 54, color: p.ink, x: (i - 1) * pileGap, y: y0 + 108, width: 340, mode: "slam", fo: 0.12 });
});

// Eleven tools.
const headY = TALL ? -600 : -410, toolSpacing = SQ ? 238 : 300, rowY = TALL ? [-290, 20, 330] : [-150, 75, 300];
card(17.0, 19.0, "Eleven tools.", { size: TALL ? 96 : 80, y: headY, mode: "slam" });
card(19.0, 21.0, "One app.", { size: TALL ? 96 : 80, y: headY, mode: "slam", fo: 0.25 });
const toolPos = [];
GROUPS.forEach((g, r) => {
  card(TOOL_TIMES[toolPos.length], TOOLS_OUT + 0.3, g.title, { cls: "label", size: 15 * TK, color: g.ink, y: rowY[r] - (TALL ? 104 : 84), mode: "rise", fo: 0.2 });
  g.tools.forEach(([name, icon], j) => {
    const k = toolPos.length, x = (j - (g.tools.length - 1) / 2) * toolSpacing;
    toolPos.push({ x: CX + x, y: CY + rowY[r], icon, ink: g.ink, k });
    card(TOOL_TIMES[k] + 0.08, TOOLS_OUT + (10 - k) * 0.03 + 0.12, name, { cls: "sans", size: (SQ ? 18 : 20) * TK, x, y: rowY[r] + (TALL ? 86 : 70), width: toolSpacing - 8, mode: "rise", fo: 0.1 });
  });
});


// Privacy.
const lockY = CY - (TALL ? 250 : 150);
card(PRIVACY + 0.15, 26.85, SQ ? "Your numbers never<br>leave your device." : "Your numbers never leave your device.", { size: TALL ? 96 : SQ ? 76 : 82, color: light, y: TALL ? 40 : 100, width: SQ ? 900 : 1500, mode: "rise", fo: 0.15 });
card(PRIVACY + 0.7, 26.85, "No account. Nothing sent to us.", { cls: "sans", size: (28) * TK, color: "rgba(244,243,238,0.72)", y: TALL ? 190 : 230, mode: "rise", fo: 0.15 });

// The run of words.
WORDS.forEach(([t0, t1, w], i) => card(t0, t1, w, { size: SQ ? 140 : 150, color: i === WORDS.length - 1 ? C.gold : light, mode: "slam", punch: true }));

// Introducing.
const markEl = document.getElementById("mark");
markEl.innerHTML = markSvg(C.brand);
const markH = TALL ? 340 : 300, markW = markH * (1428 / 1457), markY = TALL ? -200 : -120, ry = TALL ? -40 : 0;
Object.assign(markEl.style, { width: markW + "px", height: markH + "px" });
card(32.0, TAG, "Introducing", { cls: "label", size: 22 * TK, color: C.muted, y: 108 + ry, mode: "rise", fo: 0.25 });
card(32.4, TAG, "TaxMate", { size: 160, y: 210 + ry, mode: "slam", fo: 0.25 });
card(33.6, TAG, "On iPhone and iPad.", { cls: "sans", size: (30) * TK, y: 330 + ry, mode: "rise", fo: 0.25 });
card(34.0, TAG, "taxmate-app.com", { cls: "sans", size: (23) * TK, color: C.muted, y: 378 + ry, mode: "rise", fo: 0.25 });

// The tag.
card(TAG + 0.3, 40.0, "Income tax was meant to be temporary.", { size: SQ ? 60 : 66, color: light, y: -44, mode: "rise", fo: 0.6 });
card(38.3, 40.0, "The confusion can be.", { cls: "serif italic", size: SQ ? 66 : 72, color: C.gold, y: 50, mode: "slam", fo: 0.6 });

// ---------- Background, camera, flash ----------
const bgAt = backdrop([
  [0, C.black], [HISTORY, C.black], [HISTORY + 0.001, C.cream], [BREATH, C.cream], [BREATH + 0.001, C.black], [13.0, C.black], [13.001, C.cream],
  [PRIVACY, C.cream], [PRIVACY + 0.001, C.green], [26.9, C.green], [27.0, C.black], [REVEAL, C.black], [REVEAL + 0.001, C.cream],
  [TAG, C.cream], [TAG + 0.001, C.black], [DURATION, C.black],
]);
// The camera holds still: a slow push moves type a fraction of a pixel per frame, and the browser snaps it a whole pixel at a time, so it shakes.
function shake(t) {
  let x = 0, y = 0;
  HITS.forEach((h, i) => {
    const v = t - h;
    if (v < 0 || v > 0.35) return;
    const a = (h === DROP || h === REVEAL || h === OPEN ? 16 : 7) * Math.exp(-14 * v);
    x += a * Math.sin(v * 95 + i * 1.7); y += a * Math.cos(v * 81 + i * 2.3);
  });
  return [x, y];
}
const flash = document.createElement("div");
Object.assign(flash.style, { position: "absolute", inset: "0", background: "#fffdf6", pointerEvents: "none", opacity: "0" });
frame.appendChild(flash);
const flashAt = (t) => Math.max(...[DROP, REVEAL, HISTORY].map((h) => (t >= h ? 0.5 * Math.exp(-16 * (t - h)) : 0)));

// ---------- Coins ----------
function piles(t) {
  if (t < 13.2 || t > 17.2) return;
  const rise = Geometry.stackRise(pileS);
  PILES.forEach((p, i) => {
    const x0 = CX + (i - 1) * pileGap;
    shadow(x0, pileBase + 26, 80, ramp(t, 13.3, 13.8) * (1 - ramp(t, PILES_OUT, PILES_OUT + 0.12)));
    for (const d of DROPS) {
      if (d.pile !== i || t < d.t0) continue;
      const ty = pileBase - d.k * rise, u = ramp(t, d.t0, d.tl), v = t - d.tl;
      const fall = sink(t - (PILES_OUT + i * 0.06 + d.k * 0.005), 5200);
      const y = (v < 0 ? lerp(-110, ty, u * u) : ty - 9 * Math.exp(-10 * v) * Math.abs(Math.sin(18 * v))) + fall;
      if (y - 60 > H) continue;
      const x = x0 + (rnd(d.k, i) - 0.5) * 5;
      const wobble = v < 0 ? 1 - u : 0, tumble = fall / 600;
      drawCoin(ctx, coin(x, y, pileS, { wx: Geometry.lying + 0.5 * wobble + tumble * (rnd(d.k, i + 2) - 0.5), wy: (rnd(d.k, i + 9) - 0.5) * 0.1 + wobble * 0.6, lz: rnd(d.k, i + 4) * TAU, ink: p.ink }), { time: t });
      if (v > 0 && d.k === p.n - 1 && fall === 0) sparkles(t, d.tl, x, ty - 10, 6, 40, 80, 8, C.gold, 20 + i);
    }
  });
}

function tools(t) {
  if (t < 17.1 || t > 21) return;
  for (const p of toolPos) {
    const v = t - TOOL_TIMES[p.k], e = t - (TOOLS_OUT + (10 - p.k) * 0.03);
    const s = (TALL ? 0.56 : 0.46) * popIn(v, 9, 14) * popOut(e, 0.26);
    if (s <= 0) continue;
    drawCoin(ctx, coin(p.x, p.y, s, { wx: 0.45, wy: 0.6 - 3 * Math.exp(-7 * v) + (e > 0 ? 7 * e : 0), face: "@" + p.icon, ink: p.ink, idle: true, phase: p.k * 0.9 }), { time: t });
    sparkles(t, TOOL_TIMES[p.k] + 0.03, p.x, p.y, 5, 40, 80, 7, p.ink, 40 + p.k);
  }
}

function lockCoin(t) {
  if (t < PRIVACY || t > 27) return;
  const v = t - PRIVACY - 0.05, e = t - LOCK_OUT;
  const s = 0.95 * popIn(v, 7, 10) * popOut(e, 0.3);
  if (s <= 0) return;
  drawCoin(ctx, coin(CX, lockY, s, { wx: 0.42, wy: 0.6 - 3.2 * Math.exp(-5 * v) + (e > 0 ? 8 * e : 0), face: "@lock", ink: C.cream, idle: true, phase: 2.1 }), { time: t });
}

function markStars(t) {
  if (t < REVEAL || t > TAG) return;
  sparkles(t, REVEAL + 0.05, CX, CY + markY, 14, markW * 0.4, markW * 1.1, 16, C.gold, 77);
  const pts = [[-0.95, -0.55, 18], [0.9, -0.75, 13], [1.05, 0.35, 16], [-1.1, 0.45, 12], [0.15, -1.0, 10], [-0.7, -1.0, 9]];
  pts.forEach(([dx, dy, r], i) => {
    const t0 = REVEAL + 0.9 + i * 0.3, f = ((t - t0) % 2.4) / 1.1;
    if (t < t0 || f > 1) return;
    ctx.save();
    ctx.translate(CX + dx * markW * 0.9, CY + markY + dy * markH * 0.75);
    ctx.rotate(f * 0.6);
    starPath(ctx, r * Math.sin(Math.PI * f)); ctx.fillStyle = C.gold; ctx.fill();
    ctx.restore();
  });
}

// ---------- Render ----------
function render(t) {
  bg.style.background = bgAt(t);
  const [sx, sy] = shake(t);
  stage.style.transform = `translate(${sx.toFixed(2)}px, ${sy.toFixed(2)}px)`;
  flash.style.opacity = flashAt(t).toFixed(3);
  renderCards(t);


  const ms = popIn(t - REVEAL, 6, 9), mo = 1 - ramp(t, TAG - 0.25, TAG);
  markEl.style.opacity = t > REVEAL && t < TAG ? mo : 0;
  markEl.style.transform = `translate(-50%, calc(-50% + ${markY}px)) scale(${Math.max(0, ms)})`;

  clearCoins();
  piles(t); tools(t); lockCoin(t); markStars(t);
}

mount(render, FPS, DURATION, CUTS);
