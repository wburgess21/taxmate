// "The Accountantless": a horror-trailer parody, drawn as a flat 2D cartoon on canvas, then the same house on a sunny
// day with TaxMate. Every frame is a pure function of t: swings, rain, lightning, receipts and taps come from the clock.
// Each illustration is drawn in its own 1920×1080 world; a shot frames it with a focus point and zoom (with parallax).
// Text, the end card and the tag use the house kit (kit.js). Timeline: accountantless-data.js.
import { W, H, CX, CY, SQ, TALL, C, clamp, lerp, ramp, out3, rnd, frame, stage, bg, ctx, card, renderCards, popIn, sparkles, starPath, clearCoins, mount, markSvg, TAU } from "./kit.js";
import * as D from "./accountantless-data.js";

await Promise.all(['72px "Instrument Serif"', 'italic 72px "Instrument Serif"', '400 40px "Geist"', '500 40px "Geist"', '600 40px "Geist"'].map((f) => document.fonts.load(f)));

const TK = TALL ? 1.35 : 1;

// ---------- Canvas and overlays ----------
const art = document.createElement("canvas");
art.width = W; art.height = H;
Object.assign(art.style, { position: "absolute", left: "0", top: "0", width: W + "px", height: H + "px" });
frame.insertBefore(art, stage);
let g = art.getContext("2d");
const overlay = (bgCss, blend) => { const d = document.createElement("div"); Object.assign(d.style, { position: "absolute", inset: "0", pointerEvents: "none", background: bgCss, opacity: "0", ...(blend ? { mixBlendMode: blend } : {}) }); frame.insertBefore(d, stage); return d; };
const dread = overlay("radial-gradient(ellipse 72% 68% at 50% 50%, transparent 42%, rgba(2,4,9,0.78))");
const sunny = overlay("radial-gradient(ellipse 80% 75% at 50% 45%, transparent 55%, rgba(60,40,0,0.10))");
const bolt = overlay("#dfe7ff", "screen");
const flash = document.createElement("div");
Object.assign(flash.style, { position: "absolute", inset: "0", background: "#fffdf6", pointerEvents: "none", opacity: "0" });
frame.appendChild(flash);

// ---------- Drawing helpers (all draw on `g`) ----------
const lin = (x0, y0, x1, y1, stops) => { const r = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => r.addColorStop(o, c)); return r; };
const rad = (x, y, r0, r1, stops) => { const r = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => r.addColorStop(o, c)); return r; };
function poly(pts, fill) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } }
function ell(x, y, rx, ry, fill, rot = 0) { g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } }
function rect(x, y, w, h, fill) { g.fillStyle = fill; g.fillRect(x, y, w, h); }
function rrect(x, y, w, h, r, fill) { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } }
/** A limb: a stroked path through points with round caps and joins (a curve through three points). */
function limb(pts, w, color, curve = true) {
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  if (curve && pts.length === 3) g.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
  else for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = color; g.stroke();
}
function offscreen(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); return c; }
const jag = (x0, y0, x1, y1, n, amp, seed) => { const p = [[x0, y0]]; for (let i = 1; i < n; i++) { const u = i / n; p.push([lerp(x0, x1, u) + (rnd(i, seed) - 0.5) * amp, lerp(y0, y1, u) + (rnd(i, seed + 1) - 0.5) * amp * 0.3]); } p.push([x1, y1]); return p; };
const FLOWERS = ["#ff6f91", "#ffd23f", "#ffffff", "#ff8f5a", "#c9a7ff"];

// ---------- Camera ----------
// The world is 1920×1080. A shot's focus point sits at the frame centre; `p` is a layer's parallax (0 far, 1 near).
let CAM = { fx: 960, fy: 540, z: 1, k: 1, sx: 0, sy: 0 };
const base = Math.max(W / 1920, H / 1080);
function camFor(shot, t, sh) {
  const u = (t - shot.t) / (D.shotEnd(shot) - shot.t), e = shot.scare ? out3(ramp(t, shot.t, shot.t + 0.15)) : u;
  const k = TALL ? shot.tz ?? 0.62 : SQ ? shot.sz ?? 0.85 : 1;
  const f0 = TALL && shot.tf ? [shot.tf, shot.tf] : shot.f;
  return { fx: lerp(f0[0][0], f0[1][0], e), fy: lerp(f0[0][1], f0[1][1], e), z: lerp(shot.z[0], shot.z[1], e), k, sx: sh[0], sy: sh[1] };
}
function layer(p = 1) {
  const s = base * lerp(1, CAM.z, p) * CAM.k, fx = lerp(960, CAM.fx, p), fy = lerp(540, CAM.fy, p);
  g.setTransform(s, 0, 0, s, W / 2 - fx * s + CAM.sx * p, H / 2 - fy * s + CAM.sy * p);
  return s;
}
const toScreen = (x, y) => { const s = base * CAM.z * CAM.k; return [W / 2 + (x - CAM.fx) * s + CAM.sx, H / 2 + (y - CAM.fy) * s + CAM.sy, s]; };
const screen = () => g.setTransform(1, 0, 0, 1, 0, 0);
let TT = 0; // the current time, for helpers

// ---------- Weather ----------
function rain(n, alpha, speed = 1700, len = 34) {
  g.save(); g.strokeStyle = `rgba(200,215,255,${alpha})`; g.lineWidth = 1.6 * Math.max(1, base * 0.9); g.lineCap = "round";
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const x = rnd(i, 71) * (W + 200) - 100, sp = speed * (0.8 + rnd(i, 72) * 0.4) * Math.max(1, H / 1080), y = ((rnd(i, 73) * (H + 200) + sp * TT) % (H + 200)) - 100;
    g.moveTo(x, y); g.lineTo(x - len * 0.22, y + len * Math.max(1, H / 1080));
  }
  g.stroke(); g.restore();
}
function lightningBolt(x0, y0, x1, y1, seed) {
  const main = jag(x0, y0, x1, y1, 14, 120, seed);
  g.save(); g.globalCompositeOperation = "lighter";
  const draw = (pts, w) => { g.beginPath(); g.moveTo(...pts[0]); pts.slice(1).forEach((p) => g.lineTo(...p)); g.lineWidth = w; g.lineJoin = "miter"; g.stroke(); };
  g.strokeStyle = "rgba(140,165,255,0.35)"; draw(main, 26);
  g.strokeStyle = "rgba(190,205,255,0.6)"; draw(main, 10);
  g.strokeStyle = "#ffffff"; draw(main, 3.5);
  [4, 8].forEach((k, j) => { const b = jag(...main[k], main[k][0] + (j ? -160 : 190), main[k][1] + 260, 5, 60, seed + 9 + j); g.strokeStyle = "rgba(190,205,255,0.5)"; draw(b, 6); g.strokeStyle = "#fff"; draw(b, 2); });
  g.restore();
}
const boltOn = (t, at) => { const u = t - at; return u >= 0 && (u < 0.05 || (u >= 0.1 && u < 0.18)); };

// ---------- The estate: hill, house, tree, fence (night and sun share the drawing) ----------
const hillY = (x) => 650 + 0.00026 * (x - 960) ** 2;
const NIGHT = { sky: ["#05080f", "#101829", "#1d2840"], far: "#0e1524", far2: "#0b111d", hill: "#080c14", house: "#0d121c", side: "#0a0e16", rim: "#33415f", roof: "#080b11", roofSide: "#06080d", trim: "#0a0e16", win: "#121a28", door: "#1c1310", tree: "#04060b", fence: "#06080e", path: "#0e131c", stone: "#141a25" };
const SUN = { sky: ["#3e98e6", "#86c8f3", "#d4eeff"], far: "#a3d580", far2: "#8bc867", hill: "#78c452", hill2: "#64b146", house: "#f4ebd7", side: "#e0d2b5", rim: "#ffffff", roof: "#5b6e7d", roofSide: "#4a5b69", trim: "#ffffff", win: "#a6d3ef", door: "#005424", tree: "#7a5236", fence: "#ffffff", path: "#e6dbc1" };

// The tree: one seeded set of branches, bare at night and in leaf in the sun.
const BRANCHES = [], TIPS = [];
(function grow(x, y, ang, len, w, depth, k) {
  const x1 = x + Math.cos(ang) * len, y1 = y + Math.sin(ang) * len;
  BRANCHES.push([x, y, x1, y1, w, (x + x1) / 2 + (rnd(k, 3) - 0.5) * len * 0.3, (y + y1) / 2 + (rnd(k, 4) - 0.5) * len * 0.2]);
  if (depth === 0) { TIPS.push([x1, y1]); return; }
  const n = depth > 3 ? 2 : 2 + (rnd(k, 5) > 0.5 ? 1 : 0);
  for (let i = 0; i < n; i++) grow(x1, y1, ang + (i - (n - 1) / 2) * (0.55 + rnd(k + i, 6) * 0.35) + (rnd(k + i, 7) - 0.5) * 0.3, len * (0.68 + rnd(k + i, 8) * 0.12), w * 0.62, depth - 1, k * 4 + i + 1);
})(560, hillY(560) + 4, -Math.PI / 2 - 0.06, 150, 30, 5, 1);

function tree(P, leaves, sway) {
  g.lineCap = "round"; g.strokeStyle = P.tree;
  for (const [x0, y0, x1, y1, w, cx, cy] of BRANCHES) {
    const wob = sway * Math.max(0, 700 - y1) * 0.02;
    g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx + wob * 0.5, cy, x1 + wob, y1); g.lineWidth = w; g.stroke();
  }
  if (!leaves) return;
  ["#3d8533", "#52a23d", "#72bd52"].forEach((c, j) => TIPS.forEach(([x, y], i) => {
    if (i % 2 && j === 0) return;
    const r = 46 + rnd(i, 30) * 30 - j * 10, wob = sway * Math.max(0, 700 - y) * 0.02;
    ell(x + wob - j * 10 + (rnd(i, 31) - 0.5) * 20, y - j * 12 + 10, r, r * 0.86, c);
  }));
}
function windowAt(P, x, y, w, h, lit, night, t) {
  rect(x - 7, y - 7, w + 14, h + 14, P.trim);
  if (lit) {
    g.fillStyle = lin(x, y, x, y + h, [[0, "#ffd892"], [1, "#ffae4a"]]); g.fillRect(x, y, w, h);
    // The taxpayer, rocking, seen through the glass.
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.translate(x + w * 0.55, y + h + 2); g.rotate(D.rock(t) * 1.2);
    g.fillStyle = "#3a2410"; ell(0, -22, 20, 24); g.fill(); ell(-2, -48, 11, 12); g.fill();
    g.restore();
  } else {
    g.fillStyle = night ? P.win : lin(x, y, x + w, y + h, [[0, "#d9f0ff"], [0.45, P.win], [1, "#7fb6da"]]); g.fillRect(x, y, w, h);
    if (!night) { g.fillStyle = "rgba(255,255,255,0.55)"; g.beginPath(); g.moveTo(x + w * 0.15, y + h); g.lineTo(x + w * 0.55, y); g.lineTo(x + w * 0.75, y); g.lineTo(x + w * 0.35, y + h); g.fill(); }
  }
  rect(x + w / 2 - 2.5, y, 5, h, P.trim); rect(x, y + h * 0.48, w, 5, P.trim);
  rect(x - 12, y + h + 5, w + 24, 9, P.trim);
  if (!night) { rect(x - 6, y + h + 14, w + 12, 16, "#b9654a"); [0, 1, 2, 3, 4].forEach((i) => ell(x + 4 + i * (w - 8) / 4, y + h + 12, 8, 7, FLOWERS[i])); }
}
function house(P, night, t) {
  rect(828, 250, 44, 110, P.side); rect(822, 242, 56, 14, P.trim);
  rect(760, 398, 400, 254, P.house);
  if (!night) { g.fillStyle = lin(0, 398, 0, 440, [[0, "rgba(120,90,50,0.22)"], [1, "rgba(120,90,50,0)"]]); g.fillRect(760, 398, 400, 42); }
  g.strokeStyle = night ? "rgba(60,75,105,0.18)" : "rgba(150,120,80,0.16)"; g.lineWidth = 2;
  for (let y = 412; y < 650; y += 16) { g.beginPath(); g.moveTo(760, y); g.lineTo(1160, y); g.stroke(); }
  poly([[732, 404], [960, 202], [1188, 404]], P.roof);
  poly([[960, 202], [1188, 404], [1000, 404]], P.roofSide);
  rect(726, 398, 468, 10, P.trim);
  // The tower: a cylinder, lit from the left.
  g.fillStyle = lin(1148, 0, 1262, 0, [[0, P.house], [0.55, P.house], [1, P.side]]); g.fillRect(1148, 296, 114, 356);
  poly([[1136, 300], [1205, 138], [1274, 300]], P.roof); poly([[1205, 138], [1274, 300], [1222, 300]], P.roofSide);
  rect(1132, 294, 146, 10, P.trim);
  g.strokeStyle = P.trim; g.lineWidth = 4; g.beginPath(); g.moveTo(1205, 140); g.lineTo(1205, 104); g.stroke(); ell(1205, 102, 6, 6, P.trim);
  windowAt(P, 795, 430, 64, 88, night, night, t); windowAt(P, 1061, 430, 64, 88, false, night, t);
  windowAt(P, 795, 548, 64, 88, false, night, t); windowAt(P, 1184, 338, 42, 66, false, night, t); windowAt(P, 1184, 470, 42, 66, false, night, t);
  g.beginPath(); g.moveTo(924, 652); g.lineTo(924, 578); g.arc(960, 578, 36, Math.PI, 0); g.lineTo(996, 652); g.closePath(); g.fillStyle = P.trim; g.fill();
  g.beginPath(); g.moveTo(931, 652); g.lineTo(931, 580); g.arc(960, 580, 29, Math.PI, 0); g.lineTo(989, 652); g.closePath(); g.fillStyle = P.door; g.fill();
  ell(978, 612, 4.5, 4.5, night ? "#5a4a2a" : "#ddad44");
  rect(906, 650, 108, 12, night ? "#121721" : "#d8ccb4"); rect(896, 661, 128, 12, night ? "#0f141d" : "#cbbfa6");
  if (night) {
    g.strokeStyle = P.rim; g.lineWidth = 3;
    g.beginPath(); g.moveTo(760, 652); g.lineTo(760, 404); g.lineTo(960, 204); g.moveTo(1148, 652); g.lineTo(1148, 300); g.lineTo(1205, 140); g.moveTo(828, 360); g.lineTo(828, 250); g.stroke();
    g.save(); g.globalCompositeOperation = "lighter";
    g.fillStyle = rad(827, 474, 10, 190, [[0, "rgba(255,180,90,0.32)"], [1, "rgba(255,180,90,0)"]]); g.fillRect(620, 280, 420, 400);
    g.restore();
  }
}
function fence(P, night) {
  g.lineCap = "butt";
  for (let x = 236, i = 0; x <= 1690; x += 34, i++) {
    if (Math.abs(x - 960) < 70) continue;
    if (night && rnd(i, 41) > 0.8) continue;
    const y = hillY(x) + 128;
    g.save(); g.translate(x, y); if (night) g.rotate((rnd(i, 42) - 0.5) * 0.4);
    if (night) rect(-5, -78, 10, 82, P.fence);
    else { poly([[-9, 0], [-9, -70], [0, -84], [9, -70], [9, 0]], P.fence); rect(4, -70, 5, 70, "#dfe5ea"); }
    g.restore();
  }
  [[236, 890], [1030, 1690]].forEach(([a, b], j) => [-26, -56].forEach((dy, k) => {
    g.strokeStyle = night ? P.fence : "#f3f5f7"; g.lineWidth = night ? 7 : 9; g.beginPath();
    for (let x = a; x <= b; x += 20) { const y = hillY(x) + 128 + dy + (night && j === 0 && k === 0 && x > 500 && x < 600 ? 26 : 0); x === a ? g.moveTo(x, y) : g.lineTo(x, y); }
    g.stroke();
  }));
}
const YARD = [[392, 1], [482, 0.5], [1500, -0.5], [1590, 0.8]];
function yard(P, night) {
  for (const [x, r] of YARD) {
    const y = hillY(x) + 78;
    if (night) {
      g.save(); g.translate(x, y); g.rotate(r * 0.12);
      g.beginPath(); g.moveTo(-24, 0); g.lineTo(-24, -52); g.arc(0, -52, 24, Math.PI, 0); g.lineTo(24, 0); g.closePath(); g.fillStyle = P.stone; g.fill();
      g.strokeStyle = P.rim; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-24, 0); g.lineTo(-24, -52); g.arc(0, -52, 24, Math.PI, Math.PI * 1.5); g.stroke();
      g.fillStyle = "rgba(90,105,135,0.55)"; g.font = '15px "Instrument Serif"'; g.textAlign = "center"; g.fillText("R.I.P.", 0, -44);
      g.restore();
    } else {
      ell(x, y - 18, 58, 30, "#3f8f3a"); ell(x - 14, y - 26, 34, 22, "#57a843");
      for (let i = 0; i < 9; i++) ell(x + (rnd(i, x) - 0.5) * 100, y - 30 - rnd(i, x + 1) * 26, 9, 8, FLOWERS[i % 5]);
    }
  }
}
function cloudPuff(x, y, sc, shade, fill) {
  const P = [[0, 0, 60], [55, -28, 66], [115, -6, 54], [40, 14, 52], [92, 16, 50]];
  P.forEach(([dx, dy, r]) => ell(x + dx * sc, y + dy * sc + 8, r * sc, r * sc * 0.8, shade));
  P.forEach(([dx, dy, r]) => ell(x + dx * sc, y + dy * sc, r * sc, r * sc * 0.8, fill));
}
function birds(t, n, y0) {
  for (let i = 0; i < n; i++) {
    const u = ((t - 26) * 0.06 + i * 0.13) % 1, x = lerp(-100, 2000, u), y = y0 + Math.sin(u * 12 + i) * 30 + i * 22, f = Math.sin(t * 14 + i * 1.7);
    g.strokeStyle = "#2b3a48"; g.lineWidth = 3.5; g.lineCap = "round"; g.beginPath(); g.moveTo(x - 16, y - 8 * f); g.quadraticCurveTo(x - 7, y - 10 * f - 3, x, y); g.quadraticCurveTo(x + 7, y - 10 * f - 3, x + 16, y - 8 * f); g.stroke();
  }
}
function estate(t, night) {
  const P = night ? NIGHT : SUN, L = night ? D.lightning(t) : 0;
  layer(0.15);
  g.fillStyle = lin(0, -500, 0, 900, [[0, P.sky[0]], [0.55, P.sky[1]], [1, P.sky[2]]]); g.fillRect(-1200, -900, 4320, 2500);
  if (night) {
    for (let i = 0; i < 160; i++) { const a = 0.35 + 0.65 * Math.abs(Math.sin(t * (1 + rnd(i, 2) * 2) + i)), r = 1.3 + rnd(i, 5) * 1.2; ell(rnd(i, 3) * 2600 - 340, rnd(i, 4) * 700 - 300, r, r, `rgba(210,220,255,${0.6 * a})`); }
    g.fillStyle = rad(420, 170, 40, 300, [[0, "rgba(180,195,255,0.35)"], [1, "rgba(180,195,255,0)"]]); g.fillRect(100, -150, 640, 640);
    ell(420, 170, 82, 82, "#ece8d4"); ell(392, 150, 16, 14, "rgba(150,150,135,0.35)"); ell(445, 195, 22, 18, "rgba(150,150,135,0.3)"); ell(450, 140, 9, 8, "rgba(150,150,135,0.3)");
    // Bats across the moon.
    for (let i = 0; i < 4; i++) {
      const u = (t * 0.18 + i * 0.27) % 1, x = lerp(-100, 1900, u), y = 150 + Math.sin(u * 9 + i) * 50 + i * 26, f = Math.sin(t * 22 + i * 2);
      g.fillStyle = "#020306"; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 14, y - 14 * f - 4, x - 28, y - 10 * f); g.quadraticCurveTo(x - 16, y + 2, x, y + 5); g.quadraticCurveTo(x + 16, y + 2, x + 28, y - 10 * f); g.quadraticCurveTo(x + 14, y - 14 * f - 4, x, y); g.fill();
    }
    // Clouds, moonlit along their tops.
    for (let i = 0; i < 6; i++) {
      const x = ((i * 470 + t * (14 + i * 4)) % 2900) - 600, y = 40 + rnd(i, 61) * 260;
      for (let k = 0; k < 5; k++) { const cx = x + k * 70, s = Math.sin((k / 4) * Math.PI), cy = y - s * 26, r = 40 + s * 26; ell(cx, cy - 4, r + 3, r * 0.55 + 3, "rgba(70,85,120,0.55)"); ell(cx, cy, r, r * 0.55, "#141b2b"); }
    }
    if (L > 0) { g.fillStyle = `rgba(190,205,255,${0.55 * L})`; g.fillRect(-1200, -900, 4320, 2500); }
    if (boltOn(t, 1.5)) lightningBolt(1500, -300, 1380, 600, 3);
    if (boltOn(t, 22.5)) lightningBolt(300, -320, 545, 430, 8);
  } else {
    g.fillStyle = rad(1560, 140, 20, 420, [[0, "rgba(255,248,215,0.9)"], [0.25, "rgba(255,240,190,0.35)"], [1, "rgba(255,240,190,0)"]]); g.fillRect(1100, -300, 920, 900);
    ell(1560, 140, 62, 62, "#fffbe8");
    for (let i = 0; i < 6; i++) cloudPuff(((i * 520 + t * (10 + i * 3)) % 3000) - 600, 70 + rnd(i, 61) * 210, 0.8 + rnd(i, 62) * 0.6, "rgba(180,210,235,0.6)", "#ffffff");
    birds(t, 5, 260);
  }
  layer(0.45);
  const ridge = (y0, amp, f, ph, col) => { g.beginPath(); g.moveTo(-1200, 1600); for (let x = -1200; x <= 3200; x += 40) g.lineTo(x, y0 + Math.sin(x * f + ph) * amp + Math.sin(x * f * 2.7 + ph) * amp * 0.3); g.lineTo(3200, 1600); g.closePath(); g.fillStyle = col; g.fill(); };
  ridge(640, 40, 0.004, 1, P.far); ridge(700, 30, 0.006, 3, P.far2);
  if (L > 0) { g.fillStyle = `rgba(150,170,230,${0.12 * L})`; g.fillRect(-1200, 500, 4400, 1200); }
  layer(1);
  g.beginPath(); g.moveTo(-1200, 1800); for (let x = -1200; x <= 3200; x += 30) g.lineTo(x, hillY(x)); g.lineTo(3200, 1800); g.closePath();
  g.fillStyle = night ? P.hill : lin(0, 640, 0, 1200, [[0, P.hill], [1, P.hill2]]); g.fill();
  if (night) { g.strokeStyle = "rgba(70,90,130,0.5)"; g.lineWidth = 2.5; g.beginPath(); for (let x = -400; x <= 960; x += 30) x === -400 ? g.moveTo(x, hillY(x)) : g.lineTo(x, hillY(x)); g.stroke(); }
  else for (let i = 0; i < 70; i++) { const x = rnd(i, 81) * 2600 - 340, y = Math.max(hillY(x) + 30, 700 + rnd(i, 82) * 600); g.strokeStyle = "rgba(60,140,50,0.55)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 4, y - 14); g.moveTo(x + 5, y); g.lineTo(x + 8, y - 12); g.stroke(); }
  poly([[925, 662], [995, 662], [1090, 1300], [830, 1300]], P.path);
  if (!night) { g.fillStyle = "rgba(40,90,30,0.18)"; ell(960, 668, 260, 18); g.fill(); ell(570, hillY(560) + 6, 150, 16); g.fill(); }
  tree(P, !night, night ? 0 : Math.sin(t * 1.3) * 0.3);
  house(P, night, t);
  yard(P, night);
  fence(P, night);
  if (night) {
    for (let i = 0; i < 4; i++) { const x = ((i * 700 + t * 40) % 2800) - 700; g.fillStyle = rad(x, 790 + i * 40, 10, 420, [[0, "rgba(120,140,190,0.12)"], [1, "rgba(120,140,190,0)"]]); g.fillRect(x - 420, 600, 840, 500); }
    if (L > 0) { g.fillStyle = `rgba(160,180,240,${0.1 * L})`; g.fillRect(-1200, 0, 4400, 2000); }
    screen(); rain(420, 0.32);
  }
}

// ---------- The room: a corner, drawn in parallel projection ----------
// Floor point a metres along the left wall and b along the right, at 300 px a metre; wall points add a height.
const CORNER = [960, 700], DL = [-0.927, 0.375], DR = [0.927, 0.375], PX = 300;
const fl = (a, b) => [CORNER[0] + (DL[0] * a + DR[0] * b) * PX, CORNER[1] + (DL[1] * a + DR[1] * b) * PX];
const wl = (u, h) => { const [x, y] = fl(u, 0); return [x, y - h * PX]; };
const wr = (u, h) => { const [x, y] = fl(0, u); return [x, y - h * PX]; };
/** A rectangle lying on the floor: centre (a, b), size w×d metres, turned by r. */
function floorRect(a, b, w, d, r) { const c = Math.cos(r), s = Math.sin(r); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => fl(a + (i * w * c - j * d * s) / 2, b + (i * w * s + j * d * c) / 2)); }
const PAPERS = Array.from({ length: 44 }, (_, i) => { const ang = rnd(i, 81) * Math.PI / 2, d = 0.55 + rnd(i, 82) * 2.2; return [0.15 + Math.cos(ang) * d, 0.15 + Math.sin(ang) * d, rnd(i, 83) * 6.28, i % 4 === 3]; }).filter(([a, b]) => a > 0.12 && b > 0.12);
const BULB_FLOOR = [0.85, 2.05], CORD = 0.95;
const bulbAt = (t) => { const th = 0.2 * Math.sin((2 * Math.PI * t) / 2.4); const [x, y] = fl(...BULB_FLOOR); const ay = y - 2.8 * PX; return { ax: x, ay, x: x + Math.sin(th) * CORD * PX, y: ay + Math.cos(th) * CORD * PX }; };
const sobAt = (t) => { let v = 0; for (const [t0, n] of D.SOBS) { const u = t - t0; if (u > 0 && u < n * 0.24 + 0.4) v = Math.max(v, Math.sin(Math.min(1, u / 0.15) * Math.PI / 2) * (1 - ramp(u, n * 0.24, n * 0.24 + 0.4))); } return v; };

const JUMPER = "#c39a4e", JUMPER_D = "#9c7a3a", NAVY = "#2c3a58", NAVY_D = "#1f2a42", SKIN = "#e3ae8c", SKIN_D = "#c48d6c", HAIR = "#3a281c", SHOE = "#231c18";
/** The taxpayer huddled in the corner, front view, feet at (0, 0). mono: one colour for everything (the shadow). */
function huddle(t, mono) {
  const c = (col) => mono ?? col, sob = sobAt(t), shake = sob * Math.sin(t * 34) * 3;
  if (!mono) ell(0, 4, 165, 30, "rgba(0,0,0,0.45)");
  ell(-60, -6, 54, 22, c(SHOE)); ell(60, -6, 54, 22, c(SHOE));
  g.beginPath(); g.moveTo(-128, -40); g.bezierCurveTo(-150, -170, -120, -246 + shake, 0, -252 + shake); g.bezierCurveTo(120, -246 + shake, 150, -170, 128, -40); g.closePath(); g.fillStyle = c(JUMPER_D); g.fill();
  const hy = -232 + shake * 1.4;
  ell(-62, hy + 4, 14, 20, c(SKIN_D)); ell(62, hy + 4, 14, 20, c(SKIN_D));
  ell(0, hy, 64, 60, c(SKIN));
  g.beginPath(); g.moveTo(-66, hy + 10); g.bezierCurveTo(-74, hy - 70, 74, hy - 78, 66, hy + 10); g.bezierCurveTo(40, hy - 14, -40, hy - 14, -66, hy + 10); g.fillStyle = c(HAIR); g.fill();
  for (let i = 0; i < 7; i++) { const a = -2.6 + i * 0.36; g.beginPath(); g.moveTo(Math.cos(a) * 52, hy - 6 + Math.sin(a) * 52); g.lineTo(Math.cos(a + 0.08) * 80, hy - 6 + Math.sin(a + 0.08) * 76); g.lineTo(Math.cos(a + 0.22) * 52, hy - 6 + Math.sin(a + 0.22) * 52); g.fill(); }
  [-48, 48].forEach((x) => { rrect(x - 42, -228, 84, 222, 42, c(NAVY)); if (!mono) rrect(x + 14, -222, 22, 200, 11, "rgba(255,255,255,0.06)"); });
  if (!mono) rect(-4, -200, 8, 190, NAVY_D);
  limb([[-112, -205 + shake], [-138, -128], [-30, -132]], 46, c(JUMPER));
  limb([[112, -205 + shake], [138, -128], [30, -132]], 46, c(JUMPER));
  ell(-16, -134, 26, 21, c(SKIN)); ell(16, -136, 26, 21, c(SKIN_D));
  if (!mono) { g.strokeStyle = "rgba(255,215,160,0.35)"; g.lineWidth = 3; g.beginPath(); g.arc(48, -186, 40, -1.3, 0.1); g.stroke(); g.beginPath(); g.arc(0, hy, 64, -1.2, 0.3); g.stroke(); }
}
const figShadow = document.createElement("canvas"); figShadow.width = 520; figShadow.height = 420;
/** A box on the floor at (a, b), w×d metres, h tall: top and two faces. lift raises it (for a lid). */
function isoBox(a, b, w, d, h, top, left, right, lift = 0) {
  const P = (i, j, z) => { const [x, y] = fl(a + i * w / 2, b + j * d / 2); return [x, y - (z + lift) * PX]; };
  poly([P(-1, 1, 0), P(1, 1, 0), P(1, 1, h), P(-1, 1, h)], right);
  poly([P(1, -1, 0), P(1, 1, 0), P(1, 1, h), P(1, -1, h)], left);
  poly([P(-1, -1, h), P(1, -1, h), P(1, 1, h), P(-1, 1, h)], top);
}
function room(t, shot) {
  const L = D.lightning(t), B = bulbAt(t);
  layer(1);
  poly([wl(0, 4), wl(0, 0), wl(6, 0), wl(6, 4)], "#2a3630");
  poly([wr(0, 4), wr(0, 0), wr(6, 0), wr(6, 4)], "#25302b");
  poly([fl(0, 0), fl(0, 6), fl(6, 6), fl(6, 0)], "#3b2a1e");
  // Wallpaper stripes and a damask dot; a few stains.
  for (let u = 0.1; u < 6; u += 0.2) {
    poly([wl(u, 0), wl(u + 0.08, 0), wl(u + 0.08, 4), wl(u, 4)], "rgba(255,255,255,0.035)");
    poly([wr(u, 0), wr(u + 0.08, 0), wr(u + 0.08, 4), wr(u, 4)], "rgba(255,255,255,0.03)");
    for (let h = 0.3; h < 3; h += 0.4) { const o = (Math.round(u * 5) % 2) * 0.2, [x, y] = wl(u + 0.14, h + o), [x2, y2] = wr(u + 0.14, h + o); ell(x, y, 5, 7, "rgba(255,255,255,0.04)"); ell(x2, y2, 5, 7, "rgba(255,255,255,0.035)"); }
  }
  for (let i = 0; i < 6; i++) { const [x, y] = (i % 2 ? wr : wl)(0.6 + rnd(i, 7) * 3, 0.6 + rnd(i, 8) * 1.8); g.fillStyle = rad(x, y, 5, 120, [[0, "rgba(10,12,8,0.35)"], [1, "rgba(10,12,8,0)"]]); g.fillRect(x - 120, y - 120, 240, 240); }
  // Floorboards.
  g.strokeStyle = "rgba(0,0,0,0.38)"; g.lineWidth = 2;
  for (let a = 0.18; a < 6; a += 0.18) { g.beginPath(); g.moveTo(...fl(a, 0)); g.lineTo(...fl(a, 6)); g.stroke(); }
  for (let i = 0; i < 60; i++) { const a = Math.floor(rnd(i, 9) * 32) * 0.18, b = rnd(i, 10) * 5; g.beginPath(); g.moveTo(...fl(a, b)); g.lineTo(...fl(a + 0.18, b)); g.stroke(); }
  poly([wl(0, 0), wl(6, 0), wl(6, 0.12), wl(0, 0.12)], "#1a1410"); poly([wr(0, 0), wr(6, 0), wr(6, 0.12), wr(0, 0.12)], "#16110d");
  // The window on the left wall: night outside, rain, lightning.
  const W0 = 1.55, W1 = 2.55, H0 = 1.0, H1 = 2.15;
  const winPts = [wl(W0, H0), wl(W1, H0), wl(W1, H1), wl(W0, H1)];
  const winPath = () => { g.beginPath(); winPts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); };
  g.save(); winPath(); g.clip();
  g.fillStyle = lin(0, winPts[2][1], 0, winPts[0][1], [[0, "#0b1222"], [1, "#1b2742"]]); g.fillRect(-200, -200, 2400, 1800);
  if (L > 0) { g.fillStyle = `rgba(215,225,255,${L})`; g.fillRect(-200, -200, 2400, 1800); }
  g.strokeStyle = "rgba(170,190,240,0.5)"; g.lineWidth = 1.5; g.beginPath();
  for (let i = 0; i < 70; i++) { const x = winPts[1][0] + rnd(i, 3) * (winPts[0][0] - winPts[1][0] + 40), y = ((rnd(i, 4) * 560 + t * 900) % 560) + winPts[2][1] - 40; g.moveTo(x, y); g.lineTo(x - 5, y + 22); }
  g.stroke(); g.restore();
  g.strokeStyle = "#1e1813"; g.lineCap = "butt"; g.lineJoin = "miter"; g.lineWidth = 14; winPath(); g.stroke();
  g.lineWidth = 8; g.beginPath(); g.moveTo(...wl((W0 + W1) / 2, H0)); g.lineTo(...wl((W0 + W1) / 2, H1)); g.moveTo(...wl(W0, (H0 + H1) / 2)); g.lineTo(...wl(W1, (H0 + H1) / 2)); g.stroke();
  poly([wl(W0 - 0.08, H0 - 0.02), wl(W1 + 0.08, H0 - 0.02), wl(W1 + 0.08, H0 - 0.08), wl(W0 - 0.08, H0 - 0.08)], "#2a2019");
  // The taxpayer's shadow, thrown huge onto the walls by the swinging bulb.
  const fx = fl(0.42, 0.42);
  {
    const sc = figShadow.getContext("2d"), keep = g;
    sc.setTransform(1, 0, 0, 1, 0, 0); sc.clearRect(0, 0, 520, 420);
    g = sc; g.setTransform(1, 0, 0, 1, 260, 400); g.rotate(D.rock(t) * 0.7); huddle(t, "#000"); g = keep;
    const dx = B.x - fx[0];
    g.save(); g.globalAlpha = 0.6; g.filter = `blur(${7 * base}px)`;
    g.translate(fx[0] - dx * 0.75, fx[1] - 30); g.transform(1, 0, -dx * 0.0016, 1, 0, 0); g.scale(1.75, 1.75);
    g.drawImage(figShadow, -260, -400); g.restore();
  }
  // Paper on the floor, a cold cup of tea, a calculator that has given up, the shoebox.
  for (const [a, b, r, rec] of PAPERS) {
    const pts = rec ? floorRect(a, b, 0.07, 0.3, r) : floorRect(a, b, 0.21, 0.3, r);
    poly(pts, rec ? "#ebe6d8" : "#e4ddcc");
    if (!rec) { g.strokeStyle = "rgba(60,60,60,0.35)"; g.lineWidth = 2; for (let k = 1; k < 6; k++) { const p = (u) => [lerp(lerp(pts[0][0], pts[3][0], k / 6), lerp(pts[1][0], pts[2][0], k / 6), u), lerp(lerp(pts[0][1], pts[3][1], k / 6), lerp(pts[1][1], pts[2][1], k / 6), u)]; g.beginPath(); g.moveTo(...p(0.15)); g.lineTo(...p(0.65)); g.stroke(); } }
  }
  isoBox(0.25, 1.35, 0.09, 0.09, 0.1, "#d8d2c4", "#bdb6a6", "#cfc8b8");
  poly(floorRect(1.55, 1.12, 0.09, 0.15, 0.4), "#1e2023");
  { const [x, y] = fl(1.55, 1.12); g.fillStyle = "#8f9a7c"; g.fillRect(x - 12, y - 12, 24, 8); }
  isoBox(1.95, 0.55, 0.34, 0.2, 0.13, "#8a6844", "#6e5236", "#7d5d3c");
  if (t < D.BOX_BURST) isoBox(1.95, 0.55, 0.36, 0.22, 0.035, "#a07a50", "#7a5a3a", "#8c6a44", 0.13);
  // The taxpayer, rocking.
  g.save(); g.translate(fx[0], fx[1]); g.rotate(D.rock(t) * 0.7); huddle(t); g.restore();
  // Papers lifted by the draught (after the shoebox).
  if (t >= 14.5 && t < 18.5) for (let i = 0; i < 14; i++) {
    const w = t - 14.5, a = rnd(i, 141) * 6.28 + w * (0.7 + rnd(i, 142) * 0.6), r = 220 + rnd(i, 143) * 380;
    const x = 960 + Math.cos(a) * r * 1.3, y = 560 + Math.sin(a) * r * 0.35 - rnd(i, 144) * 300 + Math.sin(w * 1.7 + i) * 30, flip = Math.cos(w * (2 + rnd(i, 145) * 2) + i);
    g.save(); g.translate(x, y); g.rotate(w * (1 + rnd(i, 146)) + i); g.scale(1, flip); rect(-32, -44, 64, 88, "#e4ddcc"); g.fillStyle = "rgba(60,60,60,0.3)"; for (let k = 0; k < 6; k++) g.fillRect(-24, -34 + k * 12, 40, 3); g.restore();
  }
  // The bulb's cord.
  g.strokeStyle = "#0c0c0c"; g.lineWidth = 3; g.beginPath(); g.moveTo(B.ax, B.ay - 400); g.lineTo(B.ax, B.ay); g.lineTo(B.x, B.y); g.stroke();
  const f_ = rnd(Math.floor(t * 20), 5), dip = f_ > 0.93 ? 0.25 : f_ > 0.86 ? 0.65 : 1;
  // Light: everything multiplied by a warm pool around the bulb, falling off into blue-black.
  g.save(); screen(); g.globalCompositeOperation = "multiply";
  const [bx, by, bs] = toScreen(B.x, B.y);
  g.fillStyle = rad(bx, by + 140 * bs, 0, 1250 * bs, [[0, `rgb(${255 * dip},${238 * dip},${205 * dip})`], [0.32, `rgb(${210 * dip},${170 * dip},${130 * dip})`], [0.7, "#3b3f55"], [1, "#12151f"]]);
  g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = "lighter";
  g.fillStyle = rad(bx, by, 0, 220 * bs, [[0, `rgba(255,200,120,${0.55 * dip})`], [1, "rgba(255,200,120,0)"]]); g.fillRect(bx - 230 * bs, by - 230 * bs, 460 * bs, 460 * bs);
  g.restore();
  layer(1);
  rrect(B.x - 6, B.y - 16, 12, 18, 3, "#1a1a1a"); ell(B.x, B.y + 12, 15, 18, dip > 0.5 ? "#fff6dc" : "#9a8c70");
  // Moonlight and lightning through the window, falling across the floor, mullions and all.
  const patch = (a0, a1, b0, b1) => poly([fl(a0, b0), fl(a1, b0), fl(a1, b1), fl(a0, b1)]);
  g.save(); g.globalCompositeOperation = "lighter"; g.fillStyle = `rgba(150,175,255,${0.05 + L * 0.5})`;
  const k = 0.75, mA = (W0 + W1) / 2, mB = ((H0 + H1) / 2) * k;
  [[W0, mA - 0.03, H0 * k, mB - 0.03], [mA + 0.03, W1, H0 * k, mB - 0.03], [W0, mA - 0.03, mB + 0.03, H1 * k], [mA + 0.03, W1, mB + 0.03, H1 * k]].forEach(([a0, a1, b0, b1]) => { patch(a0 - b0 * 0.25, a1 - b0 * 0.25, b0, b1); g.fill(); });
  g.restore();
}

// ---------- Close-up: eyes over the knees (and the scare) ----------
function eyes(t, shot) {
  const L = D.lightning(t), scare = !!shot.scare, up = scare ? out3(ramp(t, shot.t, shot.t + 0.08)) : 0, sob = sobAt(t);
  layer(1);
  g.fillStyle = "#26312b"; g.fillRect(-600, -600, 3120, 2400);
  for (let x = -600; x < 2600; x += 90) rect(x, -600, 40, 2400, "rgba(255,255,255,0.03)");
  g.save(); g.translate(960, 1400); g.rotate(scare ? 0 : D.rock(t) * 0.35); g.translate(-960, -1400);
  const hy = lerp(760, 560, up) + (scare ? 0 : sob * Math.sin(t * 34) * 5);
  ell(960 - 262, hy + 30, 42, 64, SKIN_D); ell(960 + 262, hy + 30, 42, 64, SKIN_D);
  g.fillStyle = lin(700, 0, 1220, 0, [[0, SKIN_D], [0.6, SKIN], [1, "#f0c2a2"]]); ell(960, hy, 262, 290); g.fill();
  g.beginPath(); g.moveTo(690, hy - 20); g.bezierCurveTo(660, hy - 360, 1260, hy - 380, 1230, hy - 20); g.bezierCurveTo(1150, hy - 150, 770, hy - 150, 690, hy - 20); g.fillStyle = HAIR; g.fill();
  for (let i = 0; i < 11; i++) { const a = -2.75 + i * 0.24, r = 250; g.beginPath(); g.moveTo(960 + Math.cos(a) * r * 0.8, hy - 90 + Math.sin(a) * r * 0.8); g.lineTo(960 + Math.cos(a + 0.1) * (r + 60 + rnd(i, 3) * 50), hy - 90 + Math.sin(a + 0.1) * (r + 40 + rnd(i, 4) * 50)); g.lineTo(960 + Math.cos(a + 0.22) * r * 0.8, hy - 90 + Math.sin(a + 0.22) * r * 0.8); g.fill(); }
  const ex = 108, ey = hy - 10, dart = scare ? Math.sin(t * 60) * 2 : Math.round(Math.sin(t * 1.7)) * 14;
  [-1, 1].forEach((s) => {
    g.strokeStyle = "rgba(120,70,90,0.35)"; g.lineWidth = 9; g.beginPath(); g.arc(960 + s * ex, ey + 22, 62, 0.35, Math.PI - 0.35); g.stroke();
    ell(960 + s * ex, ey, scare ? 74 : 56, scare ? 88 : 64, "#fbf8f1");
    ell(960 + s * ex + dart, ey + (scare ? 0 : 10), scare ? 11 : 17, scare ? 11 : 19, "#14100e");
    ell(960 + s * ex + dart + 5, ey + (scare ? -4 : 4), 4, 4, "#ffffff");
    g.strokeStyle = HAIR; g.lineWidth = 16; g.lineCap = "round"; g.beginPath();
    if (scare) { g.moveTo(960 + s * 50, ey - 128); g.quadraticCurveTo(960 + s * 110, ey - 160, 960 + s * 170, ey - 120); }
    else { g.moveTo(960 + s * 40, ey - 78); g.lineTo(960 + s * 165, ey - 100); }
    g.stroke();
  });
  if (scare) {
    ell(960, hy + 70, 26, 30, SKIN_D);
    ell(960, hy + 190, 78 * up + 10, 100 * up + 8, "#3a1212"); ell(960, hy + 240, 50 * up, 34 * up, "#a8434a");
    rect(915, hy + 98, 90 * up, 18 * up, "#f4efe6");
  } else [-1, 1].forEach((s) => {
    const x = 960 + s * ex + s * 24;
    g.strokeStyle = "rgba(200,225,255,0.55)"; g.lineWidth = 7; g.beginPath(); g.moveTo(x, ey + 56); g.quadraticCurveTo(x + s * 8, ey + 110, x + s * 4, ey + 150); g.stroke();
    const ph = (t * 1.3 + (s > 0 ? 0.4 : 0)) % 1; ell(x + s * 4, ey + 150 + ph * ph * 200, 7, 10, `rgba(210,232,255,${0.9 * (1 - ph)})`);
  });
  g.restore();
  g.fillStyle = lin(0, 850, 0, 1500, [[0, NAVY], [1, NAVY_D]]);
  ell(640, 1210, 380, 360); g.fill(); ell(1280, 1210, 380, 360); g.fill();
  g.strokeStyle = "rgba(255,255,255,0.07)"; g.lineWidth = 18; g.beginPath(); g.arc(1280, 1210, 330, -2.2, -1.2); g.stroke(); g.beginPath(); g.arc(640, 1210, 330, -2.2, -1.2); g.stroke();
  if (scare) [-1, 1].forEach((s) => { limb([[960 + s * 520, 1500], [960 + s * 420, hy + 360], [960 + s * 250, hy + 120]], 120, JUMPER); ell(960 + s * 232, hy + 90, 62, 80, SKIN, s * 0.3); });
  else { limb([[-80, 1060], [500, 960], [930, 1040]], 130, JUMPER); limb([[2000, 1060], [1420, 960], [990, 1040]], 130, JUMPER_D); ell(920, 1035, 70, 56, SKIN); ell(1000, 1042, 70, 56, SKIN_D); }
  screen(); g.save(); g.globalCompositeOperation = "multiply";
  g.fillStyle = scare ? lin(0, 0, W, H, [[0, "#e8ecff"], [0.6, "#8c96c8"], [1, "#2a3050"]]) : lin(0, 0, W, 0, [[0, "#2c3044"], [0.6, "#b39878"], [1, "#ffe6c4"]]);
  g.fillRect(0, 0, W, H); g.restore();
  if (L > 0) { g.save(); g.globalCompositeOperation = "screen"; g.fillStyle = `rgba(170,190,255,${(scare ? 0.18 : 0.45) * L})`; g.fillRect(0, 0, W, H); g.restore(); }
}

// ---------- Close-up: the shoebox ----------
const RECEIPTS = Array.from({ length: 56 }, (_, i) => ({ x: 760 + rnd(i, 1) * 400, a: -Math.PI / 2 + (rnd(i, 2) - 0.5) * 2.6, sp: 700 + rnd(i, 3) * 1700, spin: (rnd(i, 4) - 0.5) * 14, grow: 0.6 + rnd(i, 5) * 3.2, len: 120 + rnd(i, 6) * 120 }));
function receipt(x, y, rot, s, len) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  rect(-26, -len / 2, 52, len, "#f3efe4"); g.fillStyle = "rgba(70,70,70,0.4)";
  for (let k = 0; k < len / 16 - 2; k++) { g.fillRect(-18, -len / 2 + 12 + k * 15, 18 + (k * 7) % 12, 4); g.fillRect(8, -len / 2 + 12 + k * 15, 10, 4); }
  g.restore();
}
function shoebox(t) {
  const v = t - D.BOX_BURST, rat = ramp(t, D.BOX_RATTLE[0], D.BOX_RATTLE[1]), k = rat * rat, jit = Math.sin(t * 61) * Math.sin(t * 13.3);
  layer(0.5);
  g.fillStyle = "#26302b"; g.fillRect(-800, -800, 3520, 1250); for (let x = -800; x < 2800; x += 70) rect(x, -800, 30, 1250, "rgba(255,255,255,0.03)");
  rect(-800, 420, 3520, 40, "#16110d");
  layer(1);
  g.fillStyle = "#3b2a1e"; g.fillRect(-800, 455, 3520, 1600);
  g.strokeStyle = "rgba(0,0,0,0.4)"; g.lineWidth = 2.5;
  for (let i = 0; i < 26; i++) { const y = 455 + Math.pow(i, 1.55) * 11; g.beginPath(); g.moveTo(-800, y); g.lineTo(2720, y); g.stroke(); }
  for (let i = 0; i < 40; i++) { const row = Math.floor(rnd(i, 9) * 24), y0 = 455 + Math.pow(row, 1.55) * 11, y1 = 455 + Math.pow(row + 1, 1.55) * 11, x = rnd(i, 10) * 3000 - 500; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke(); }
  for (let i = 0; i < 10; i++) { const x = rnd(i, 21) * 2200 - 140, y = 720 + rnd(i, 22) * 500; if (Math.abs(x - 960) < 380 && y < 940) continue; g.save(); g.translate(x, y); g.rotate((rnd(i, 23) - 0.5) * 1.2); g.scale(1, 0.45); rect(-90, -125, 180, 250, "#e4ddcc"); g.fillStyle = "rgba(60,60,60,0.3)"; for (let r = 0; r < 8; r++) g.fillRect(-70, -100 + r * 26, 110, 7); g.restore(); }
  ell(970, 905, 380, 50, "rgba(0,0,0,0.45)");
  const shake = v < 0 && t >= D.BOX_RATTLE[0] ? Math.sin(t * 47) * 3 * k : 0;
  g.save(); g.translate(shake, 0);
  poly([[640, 640], [1280, 640], [1280, 900], [640, 900]], "#8a6844");
  poly([[1280, 640], [1340, 590], [1340, 840], [1280, 900]], "#6e5236");
  g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(640, 640, 640, 26);
  g.strokeStyle = "rgba(60,40,20,0.35)"; g.lineWidth = 3; g.strokeRect(900, 720, 120, 70);
  if (v < 0) for (let i = 0; i < 7; i++) receipt(690 + i * 88, 640, (rnd(i, 31) - 0.5) * 0.9, 0.9, 140);
  g.restore();
  // The lid: it rattles, then it goes.
  g.save();
  if (v < 0) { g.translate(shake + jit * 4 * k, -Math.max(0, jit) * 22 * k); g.rotate(jit * 0.03 * k); }
  else { g.translate(260 * v, -(1500 * v - 1400 * v * v)); g.translate(960, 600); g.rotate(-5 * v); g.translate(-960, -600); }
  poly([[626, 668], [1294, 668], [1294, 612], [626, 612]], "#7a5a3a");
  poly([[626, 612], [1294, 612], [1356, 560], [688, 560]], "#a07a50");
  poly([[1294, 668], [1356, 616], [1356, 560], [1294, 612]], "#5e4630");
  g.fillStyle = "#e4dccb"; g.beginPath(); g.moveTo(860, 600); g.lineTo(1060, 600); g.lineTo(1084, 578); g.lineTo(884, 578); g.fill();
  g.fillStyle = "rgba(40,40,40,0.5)"; g.font = '600 15px "Geist"'; g.textAlign = "center"; g.fillText("2025–26", 972, 595);
  g.restore();
  // The burst: receipts everywhere, coming at the camera.
  if (v >= 0) RECEIPTS.forEach((r, i) => {
    const s = 0.9 + r.grow * v * 1.6;
    if (s < 9) receipt(r.x + Math.cos(r.a) * r.sp * v, 640 + Math.sin(r.a) * r.sp * v + 900 * v * v, r.spin * v + i, s, r.len);
  });
  screen(); g.save(); g.globalCompositeOperation = "multiply";
  g.fillStyle = rad(W * 0.62, H * 0.1, 0, Math.max(W, H) * 1.1, [[0, "#ffe9c8"], [0.45, "#a88a6a"], [1, "#1a1e2a"]]); g.fillRect(0, 0, W, H); g.restore();
}

// ---------- Sun: the garden, the deckchair, the phone ----------
function garden(t) {
  layer(0.15);
  g.fillStyle = lin(0, -600, 0, 700, [[0, SUN.sky[0]], [0.6, SUN.sky[1]], [1, SUN.sky[2]]]); g.fillRect(-1200, -1200, 4320, 2400);
  g.fillStyle = rad(1640, 120, 20, 460, [[0, "rgba(255,248,215,0.95)"], [0.3, "rgba(255,240,190,0.35)"], [1, "rgba(255,240,190,0)"]]); g.fillRect(1100, -400, 1100, 1000);
  ell(1640, 120, 60, 60, "#fffbe8");
  for (let i = 0; i < 5; i++) cloudPuff(((i * 560 + t * (12 + i * 3)) % 3000) - 600, 40 + rnd(i, 61) * 220, 0.9 + rnd(i, 62) * 0.5, "rgba(180,210,235,0.6)", "#ffffff");
  birds(t, 4, 200);
  layer(0.45);
  const ridge = (y0, amp, f, ph, col) => { g.beginPath(); g.moveTo(-1200, 1800); for (let x = -1200; x <= 3200; x += 40) g.lineTo(x, y0 + Math.sin(x * f + ph) * amp); g.lineTo(3200, 1800); g.closePath(); g.fillStyle = col; g.fill(); };
  ridge(560, 40, 0.004, 2, "#a3d580"); ridge(610, 26, 0.007, 5, "#8bc867");
  layer(0.8);
  g.save(); g.translate(-640, 2); g.scale(0.9, 0.9); house(SUN, false, t); g.restore();
  g.fillStyle = lin(0, 580, 0, 1500, [[0, "#78c452"], [1, "#5aa83f"]]); g.fillRect(-1200, 588, 4320, 1500);
  g.fillStyle = "rgba(40,90,30,0.16)"; ell(224, 594, 260, 14); g.fill();
  for (let x = 280; x < 2600; x += 34) { poly([[x - 9, 660], [x - 9, 590], [x, 576], [x + 9, 590], [x + 9, 660]], "#ffffff"); rect(x + 4, 590, 5, 70, "#dfe5ea"); }
  rect(270, 608, 2400, 9, "#f3f5f7"); rect(270, 638, 2400, 9, "#f3f5f7");
  for (let i = 0; i < 46; i++) { const x = 300 + i * 52 + rnd(i, 5) * 20, y = 662 + rnd(i, 6) * 12; ell(x, y, 30, 18, "#3f8f3a"); ell(x + (rnd(i, 7) - 0.5) * 20, y - 16 - rnd(i, 8) * 10, 9, 8, FLOWERS[i % 5]); }
  layer(1);
  for (let i = 0; i < 90; i++) { const x = rnd(i, 81) * 2600 - 340, y = 700 + rnd(i, 82) * 700; g.strokeStyle = "rgba(60,140,50,0.5)"; g.lineWidth = 3; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 4, y - 14); g.moveTo(x + 5, y); g.lineTo(x + 8, y - 12); g.stroke(); }
  for (let i = 0; i < 3; i++) { const x = 520 + i * 520 + Math.sin(t * 0.9 + i) * 120, y = 560 + Math.cos(t * 1.3 + i * 2) * 60, f = Math.abs(Math.sin(t * 16 + i)), c = ["#ffd23f", "#ff8fab", "#ffffff"][i]; ell(x - 9 * f, y, 10 * f + 1, 8, c); ell(x + 9 * f, y, 10 * f + 1, 8, c); }
}
const G = 905;
function deckchair(t) {
  const wood = "#c38f55", woodD = "#9d6f3d";
  ell(860, G + 6, 300, 26, "rgba(30,80,20,0.25)");
  // The frame sits behind the sitter: the far side, the striped sling, then the near side.
  const rails = (dx, col, w) => { limb([[1000 + dx, G], [598 + dx, 384]], w, col, false); limb([[594 + dx, 380], [604 + dx, 378]], w + 6, col, false); limb([[700 + dx, G], [982 + dx, 744]], w - 2, col, false); ell(982 + dx, 744, w * 0.65, w * 0.65, col); ell(812 + dx, 795, w * 0.45, w * 0.45, "#7d5630"); };
  rails(16, woodD, 16);
  for (let s = 0; s < 7; s++) { g.beginPath(); g.moveTo(606 + s * 2, 398 + s * 9); g.quadraticCurveTo(700 + s * 2, 975 + s * 4, 982, 738 + s * 3); g.lineWidth = 10; g.strokeStyle = s % 2 ? "#f4f3ee" : "#005424"; g.lineCap = "butt"; g.stroke(); }
  rails(0, wood, 18);
  // The taxpayer, reclining, shades on, phone up, one foot keeping time.
  const bob = Math.sin(t * Math.PI * 2) * 8, nod = Math.sin(t * Math.PI) * 0.04;
  limb([[835, 778], [960, 700], [1085, 880]], 52, NAVY_D);
  g.beginPath(); g.moveTo(690, 560); g.bezierCurveTo(640, 640, 760, 830, 860, 800); g.bezierCurveTo(900, 760, 820, 590, 760, 560); g.closePath(); g.fillStyle = JUMPER; g.fill();
  g.strokeStyle = "rgba(255,255,255,0.18)"; g.lineWidth = 5; g.beginPath(); g.moveTo(770, 575); g.bezierCurveTo(820, 620, 870, 720, 858, 790); g.stroke();
  limb([[840, 784], [985, 690], [1100, 860 + bob]], 56, NAVY);
  ell(1090, 892, 44, 20, SHOE, 0.1); ell(1104, 888 + bob, 44, 20, SHOE, 0.15);
  g.save(); g.translate(690, 500); g.rotate(-0.35 + nod);
  ell(0, 0, 62, 66, SKIN);
  g.beginPath(); g.moveTo(-60, 10); g.bezierCurveTo(-80, -70, 30, -100, 60, -40); g.bezierCurveTo(20, -50, -10, -30, -60, 10); g.fillStyle = HAIR; g.fill();
  ell(-14, 6, 16, 20, SKIN_D);
  rrect(18, -16, 46, 24, 9, "#0e1214"); rect(-6, -10, 30, 5, "#0e1214");
  g.strokeStyle = "#7a3b2e"; g.lineWidth = 4; g.lineCap = "round"; g.beginPath(); g.arc(46, 26, 14, 0.3, 1.9); g.stroke();
  ell(62, 4, 10, 12, SKIN);
  g.restore();
  limb([[745, 600], [850, 690], [880, 560]], 44, JUMPER);
  g.save(); g.translate(884, 540); g.rotate(-0.45); rrect(-26, -52, 52, 104, 9, "#1b1e22"); rrect(-22, -48, 44, 96, 6, "#2a3a44"); g.restore();
  ell(880, 568, 24, 20, SKIN);
  rect(1176, 742, 10, 165, "#b07c45"); ell(1181, 740, 70, 13, "#c38f55");
  g.fillStyle = "rgba(255,240,150,0.85)"; g.beginPath(); g.moveTo(1158, 668); g.lineTo(1204, 668); g.lineTo(1198, 736); g.lineTo(1164, 736); g.fill();
  rect(1158, 664, 46, 6, "rgba(255,255,255,0.8)"); limb([[1192, 690], [1214, 630]], 5, "#ff6f91", false); ell(1166, 670, 15, 15, "#ffd23f");
}
// The website's app screens (components/story on the home page), captured at 3× by capture-app.mjs.
const loadImg = (src) => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = src; });
const APP = Object.fromEntries(await Promise.all(["home", "estimate", "result"].map(async (n) => [n, await loadImg(`assets/app/${n}.png`)])));
const bokeh = offscreen(1200, 900, (s, w, h) => {
  const gr = s.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#5fb0ee"); gr.addColorStop(0.5, "#bfe6ff"); gr.addColorStop(0.62, "#86c45a"); gr.addColorStop(1, "#4f9a3c"); s.fillStyle = gr; s.fillRect(0, 0, w, h);
  s.filter = "blur(22px)";
  for (let i = 0; i < 40; i++) { s.fillStyle = ["#ffffff", "#ffd23f", "#ff8fab", "#f4ebd7", "#3d8533"][i % 5]; s.globalAlpha = 0.5; s.beginPath(); s.arc(rnd(i, 1) * w, h * 0.45 + rnd(i, 2) * h * 0.5, 14 + rnd(i, 3) * 40, 0, 7); s.fill(); }
  s.globalAlpha = 1; s.fillStyle = "#fffbe8"; s.beginPath(); s.arc(w * 0.85, h * 0.12, 70, 0, 7); s.fill();
});
// The phone at the site's proportions (components/story/Phone.tsx: 393 × 852 points, radius 55, bezel 11), 940 px tall.
const PK = 940 / 874, SW = 393 * PK, SH = 852 * PK, BZ = 11 * PK, PR = 55 * PK;
// Where the thumb taps, in screen coordinates from the centre: Self-employed Tax on Home, then Calculate.
const TAP_AT = [[-0.3 * SW, 0.19 * SH], [0.02 * SW, 0.415 * SH]], THUMB_REST = [-0.62 * SW, 0.5 * SH];
function thumbAt(t) {
  let p = THUMB_REST, press = 0;
  D.PHONE_TAPS.forEach((T, i) => {
    const a = out3(ramp(t, T - 0.4, T - 0.05)), b = out3(ramp(t, T + 0.08, T + 0.45)), u = a * (1 - b);
    if (u > 0) p = [lerp(THUMB_REST[0], TAP_AT[i][0], u), lerp(THUMB_REST[1], TAP_AT[i][1], u)];
    press = Math.max(press, Math.exp(-((t - T) ** 2) / 0.004));
  });
  return { p, press };
}
function phone(t) {
  layer(0.3); g.drawImage(bokeh, -560 + (t - 30) * 20, -560, 3040, 2280);
  layer(1);
  g.save(); g.translate(1000, 560); g.rotate(-0.04 + Math.sin(t * 1.4) * 0.005);
  g.fillStyle = "rgba(20,40,20,0.25)"; g.filter = `blur(${30 * base}px)`; rrect(-SW / 2 - 10, -SH / 2 + 10, SW + 50, SH + 30, PR); g.fill(); g.filter = "none";
  [-0.13, -0.01, 0.11, 0.23].forEach((y, i) => ell(SW / 2 + 22, y * SH, 46, 40, i % 2 ? SKIN_D : SKIN));
  g.fillStyle = lin(-SW / 2, 0, SW / 2, 0, [[0, "#3a3f46"], [0.5, "#5c636b"], [1, "#2e3238"]]); rrect(-SW / 2 - BZ, -SH / 2 - BZ, SW + 2 * BZ, SH + 2 * BZ, PR + BZ); g.fill();
  rrect(-SW / 2 - BZ * 0.55, -SH / 2 - BZ * 0.55, SW + BZ * 1.1, SH + BZ * 1.1, PR + BZ * 0.55, "#0c0d0f");
  // The screen: Home, then Self-employed Tax pushed in from the right, then the result sheet sliding up.
  g.save(); g.beginPath(); g.roundRect(-SW / 2, -SH / 2, SW, SH, PR); g.clip();
  const push = out3(ramp(t, D.PHONE_PUSH, D.PHONE_PUSH + 0.42)), sheet = out3(ramp(t, D.PHONE_SHEET, D.PHONE_SHEET + 0.5));
  if (push < 1) { g.drawImage(APP.home, -SW / 2 - push * SW * 0.3, -SH / 2, SW, SH); if (push > 0) rect(-SW / 2, -SH / 2, SW, SH, `rgba(0,0,0,${0.12 * push})`); }
  if (push > 0) { g.save(); g.shadowColor = "rgba(0,0,0,0.18)"; g.shadowBlur = 30; g.drawImage(APP.estimate, -SW / 2 + (1 - push) * SW, -SH / 2, SW, SH); g.restore(); }
  if (sheet > 0) { rect(-SW / 2, -SH / 2, SW, SH, `rgba(0,0,0,${0.25 * sheet})`); g.drawImage(APP.result, -SW / 2, -SH / 2 + (1 - sheet) * SH, SW, SH); }
  // A tap ripple under the thumb.
  D.PHONE_TAPS.forEach((T, i) => { const u = (t - T) / 0.4; if (u > 0 && u < 1) { g.strokeStyle = `rgba(255,255,255,${0.6 * (1 - u)})`; g.lineWidth = 4; g.beginPath(); g.arc(...TAP_AT[i], 18 + 50 * u, 0, TAU); g.stroke(); } });
  g.restore();
  // The thumb.
  const { p, press } = thumbAt(t), tip = [p[0], p[1] + 40];
  limb([[-SW * 0.2, SH * 1.05], [lerp(-SW * 0.55, tip[0], 0.4), lerp(SH * 0.75, tip[1], 0.5)], tip], 120 - press * 6, SKIN);
  ell(tip[0], tip[1] - 30, 56 - press * 3, 44, SKIN, -0.4); ell(tip[0] + 8, tip[1] - 46, 26, 18, "#efc3a6", -0.4);
  limb([[-SW * 0.9, SH * 1.25], [-SW * 0.35, SH * 0.95]], 230, JUMPER);
  g.restore();
}
function chairShot(t) { garden(t); deckchair(t); }

// ---------- Sun: the same corner, sorted ----------
/** The taxpayer, sitting easy in the same corner: legs crossed, tea in one hand, phone in the other, shades on. */
function chill(t) {
  const sway = Math.sin(t * Math.PI) * 4;
  ell(0, 4, 175, 30, "rgba(60,40,20,0.22)");
  g.beginPath(); g.moveTo(-118, -36); g.bezierCurveTo(-130, -170, -100, -258, 0, -262); g.bezierCurveTo(100, -258, 130, -170, 118, -36); g.closePath(); g.fillStyle = JUMPER; g.fill();
  g.strokeStyle = "rgba(255,255,255,0.18)"; g.lineWidth = 5; g.beginPath(); g.moveTo(-60, -240); g.bezierCurveTo(-90, -180, -95, -110, -90, -50); g.stroke();
  limb([[-150, -20], [0, -70], [150, -30]], 64, NAVY_D); limb([[150, -8], [0, -50], [-150, -16]], 64, NAVY);
  ell(-168, -10, 40, 22, SHOE, 0.3); ell(170, -2, 40, 22, SHOE, -0.3);
  const hy = -322 + sway * 0.4;
  ell(-62, hy + 6, 14, 20, SKIN_D); ell(62, hy + 6, 14, 20, SKIN_D);
  ell(0, hy, 64, 68, SKIN);
  g.beginPath(); g.moveTo(-66, hy - 4); g.bezierCurveTo(-74, hy - 92, 74, hy - 96, 66, hy - 4); g.bezierCurveTo(40, hy - 44, -40, hy - 44, -66, hy - 4); g.fillStyle = HAIR; g.fill();
  rrect(-52, hy - 12, 44, 26, 10, "#0e1214"); rrect(8, hy - 12, 44, 26, 10, "#0e1214"); rect(-10, hy - 6, 20, 5, "#0e1214");
  g.strokeStyle = "#7a3b2e"; g.lineWidth = 5; g.lineCap = "round"; g.beginPath(); g.arc(0, hy + 26, 20, 0.35, Math.PI - 0.35); g.stroke();
  // Tea in the right hand (screen left), with steam; the phone in the other.
  limb([[-100, -236], [-150, -120], [-78, -156]], 44, JUMPER);
  rrect(-82, -214, 48, 60, 8, "#f4f1ea"); g.strokeStyle = "#f4f1ea"; g.lineWidth = 8; g.beginPath(); g.arc(-30, -186, 14, -1.2, 1.2); g.stroke();
  ell(-70, -160, 22, 18, SKIN);
  for (let i = 0; i < 3; i++) { const ph = ((t * 0.6 + i / 3) % 1); g.strokeStyle = `rgba(255,255,255,${0.5 * Math.sin(ph * Math.PI)})`; g.lineWidth = 4; g.beginPath(); const x0 = -64 + i * 10, y0 = -224 - ph * 80; g.moveTo(x0, y0); g.bezierCurveTo(x0 + 12, y0 - 14, x0 - 12, y0 - 26, x0, y0 - 40); g.stroke(); }
  limb([[100, -236], [150, -120], [82, -126]], 44, JUMPER_D);
  g.save(); g.translate(70, -136); g.rotate(-0.3); rrect(-20, -38, 40, 76, 7, "#1b1e22"); rrect(-16, -34, 32, 68, 5, "#e9efe9"); rect(-12, -22, 24, 14, "#005424"); g.restore();
  ell(78, -120, 22, 18, SKIN_D);
}
function roomSun(t) {
  layer(1);
  poly([wl(0, 4), wl(0, 0), wl(6, 0), wl(6, 4)], "#e4e6d2");
  poly([wr(0, 4), wr(0, 0), wr(6, 0), wr(6, 4)], "#d6dcc4");
  poly([fl(0, 0), fl(0, 6), fl(6, 6), fl(6, 0)], "#c39468");
  for (let u = 0.1; u < 6; u += 0.2) { poly([wl(u, 0), wl(u + 0.08, 0), wl(u + 0.08, 4), wl(u, 4)], "rgba(0,84,36,0.05)"); poly([wr(u, 0), wr(u + 0.08, 0), wr(u + 0.08, 4), wr(u, 4)], "rgba(0,84,36,0.05)"); }
  g.strokeStyle = "rgba(90,50,20,0.25)"; g.lineWidth = 2;
  for (let a = 0.18; a < 6; a += 0.18) { g.beginPath(); g.moveTo(...fl(a, 0)); g.lineTo(...fl(a, 6)); g.stroke(); }
  for (let i = 0; i < 60; i++) { const a = Math.floor(rnd(i, 9) * 32) * 0.18, b = rnd(i, 10) * 5; g.beginPath(); g.moveTo(...fl(a, b)); g.lineTo(...fl(a + 0.18, b)); g.stroke(); }
  poly([wl(0, 0), wl(6, 0), wl(6, 0.12), wl(0, 0.12)], "#ffffff"); poly([wr(0, 0), wr(6, 0), wr(6, 0.12), wr(0, 0.12)], "#f2f2ec");
  // The window: blue sky, the hill, the sun.
  const W0 = 1.55, W1 = 2.55, H0 = 1.0, H1 = 2.15, winPts = [wl(W0, H0), wl(W1, H0), wl(W1, H1), wl(W0, H1)];
  const winPath = () => { g.beginPath(); winPts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); };
  g.save(); winPath(); g.clip();
  g.fillStyle = lin(0, winPts[2][1], 0, winPts[0][1], [[0, "#4fa6ea"], [1, "#cbeaff"]]); g.fillRect(-200, -200, 2400, 1800);
  ell(winPts[2][0] + 70, winPts[2][1] + 90, 40, 40, "#fffbe8");
  ell(winPts[0][0] - 120, winPts[0][1] + 40, 260, 110, "#86c45a");
  cloudPuff(winPts[1][0] + 40, winPts[2][1] + 160, 0.5, "rgba(180,210,235,0.6)", "#fff");
  g.restore();
  g.strokeStyle = "#ffffff"; g.lineCap = "butt"; g.lineJoin = "miter"; g.lineWidth = 14; winPath(); g.stroke();
  g.lineWidth = 8; g.beginPath(); g.moveTo(...wl((W0 + W1) / 2, H0)); g.lineTo(...wl((W0 + W1) / 2, H1)); g.moveTo(...wl(W0, (H0 + H1) / 2)); g.lineTo(...wl(W1, (H0 + H1) / 2)); g.stroke();
  poly([wl(W0 - 0.08, H0 - 0.02), wl(W1 + 0.08, H0 - 0.02), wl(W1 + 0.08, H0 - 0.08), wl(W0 - 0.08, H0 - 0.08)], "#ffffff");
  // A plant on the sill side, a tidy stack of paper, the shoebox closed and labelled.
  isoBox(0.22, 1.45, 0.22, 0.22, 0.26, "#c7654a", "#a24f39", "#b65a42");
  { const [x, y] = fl(0.22, 1.45); [[0, -150, 70], [-50, -120, 50], [50, -125, 52], [0, -200, 50]].forEach(([dx, dy, r], i) => ell(x + dx, y + dy, r, r * 0.8, i % 2 ? "#3f8a34" : "#55a63f")); }
  isoBox(1.35, 0.95, 0.21, 0.3, 0.06, "#f6f3ea", "#d8d2c4", "#e6e0d2");
  isoBox(1.95, 0.55, 0.34, 0.2, 0.13, "#8a6844", "#6e5236", "#7d5d3c"); isoBox(1.95, 0.55, 0.36, 0.22, 0.035, "#a07a50", "#7a5a3a", "#8c6a44", 0.13);
  { const [x, y] = fl(1.95, 0.55); g.fillStyle = "#f4f3ee"; g.beginPath(); g.ellipse(x, y - 0.165 * PX, 30, 12, 0, 0, TAU); g.fill(); }
  // The bulb: off, still.
  const [bx, by0] = fl(...BULB_FLOOR), bay = by0 - 2.8 * PX, by = bay + CORD * PX;
  g.strokeStyle = "#3a3a3a"; g.lineWidth = 3; g.beginPath(); g.moveTo(bx, bay - 400); g.lineTo(bx, by); g.stroke();
  rrect(bx - 6, by - 16, 12, 18, 3, "#3a3a3a"); ell(bx, by + 12, 15, 18, "#f1ece0");
  const f = fl(0.42, 0.42);
  g.save(); g.translate(f[0], f[1]); g.rotate(Math.sin(t * Math.PI) * 0.03); chill(t); g.restore();
  // Sunlight: a warm wash from the window, a bright patch on the floor, dust in the beam.
  g.save(); screen(); g.globalCompositeOperation = "multiply";
  g.fillStyle = lin(0, 0, W, 0, [[0, "#fffaf0"], [1, "#e9dcc6"]]); g.fillRect(0, 0, W, H); g.restore();
  layer(1);
  g.save(); g.globalCompositeOperation = "lighter"; g.fillStyle = "rgba(255,225,160,0.22)";
  const k = 0.75; poly([fl(W0 - H0 * k * 0.25, H0 * k), fl(W1 - H0 * k * 0.25, H0 * k), fl(W1 - H1 * k * 0.25, H1 * k), fl(W0 - H1 * k * 0.25, H1 * k)]); g.fill();
  g.fillStyle = "rgba(255,240,200,0.06)"; poly([winPts[0], winPts[1], winPts[2], winPts[3], fl(W0 - H1 * k * 0.25, H1 * k), fl(W1 - H0 * k * 0.25, H0 * k)].slice(0, 4)); g.fill();
  for (let i = 0; i < 24; i++) { const u = ((t * 0.05 + rnd(i, 3)) % 1), [x, y] = fl(lerp(W0, W1, rnd(i, 4)) - u * 0.4, lerp(0.2, 1.6, rnd(i, 5))); ell(x + Math.sin(t + i) * 10, y - lerp(200, 600, rnd(i, 6)) + u * 160, 2.5, 2.5, "rgba(255,245,210,0.7)"); }
  g.restore();
}

// ---------- Cards ----------
const maxW = W * 0.84;
const HITS = []; // [time, big]
const shadowDark = "0 2px 30px rgba(0,0,0,0.7), 0 0 3px rgba(0,0,0,0.5)";
const shadowLight = "0 0 26px rgba(255,255,255,0.7), 0 0 60px rgba(255,255,255,0.45)";
const setAt = (t) => D.shotAt(t + 0.001).set;
const isDark = (t) => ["night", "room", "eyes", "box", "black", "green"].includes(setAt(t));
const flat = (t) => ["black", "green"].includes(setAt(t));
const shadowFor = (t) => (flat(t) ? "none" : isDark(t) ? shadowDark : shadowLight);
const fit = (text, b) => Math.min(b, maxW / (text.length * 0.43));
const lowY = TALL ? H * 0.24 : H * 0.36;
const word = (t0, t1, text, o = {}) => {
  card(t0, t1, text, { size: fit(text, SQ ? 140 : 150), color: o.gold ? C.gold : isDark(t0) ? C.cream : C.ink, y: o.y ?? 0, mode: "slam", punch: true, style: { textShadow: shadowFor(t0) } });
  HITS.push([t0, !!o.big]);
};
const line = (t0, t1, text, o = {}) => {
  card(t0, t1, text, { size: (o.size ?? 64) * (TALL ? 1.1 : 1), color: isDark(t0) ? C.cream : C.ink, y: o.y ?? 0, mode: o.slam ? "slam" : "rise", fo: 0.12, cls: o.italic ? "serif italic" : "serif", width: maxW, style: { textShadow: shadowFor(t0) } });
  if (o.slam) HITS.push([t0, false]);
};
const label = (t0, t1, text, o = {}) => card(t0, t1, text, { cls: "label", size: (o.size ?? 20) * TK, color: isDark(t0) ? "rgba(244,243,238,0.82)" : C.muted, y: o.y ?? 0, mode: "rise", fo: 0.12, width: maxW, style: { textShadow: shadowFor(t0) } });
const figure = (t0, t1, text, caption, o = {}) => {
  const y = o.y ?? -30;
  card(t0, t1, text, { size: Math.min(250, W * 0.21), color: isDark(t0) ? C.cream : C.ink, y, mode: "slam", punch: true, style: { textShadow: shadowFor(t0) } });
  card(t0, t1, caption, { cls: "label", size: 20 * TK, color: isDark(t0) ? "rgba(244,243,238,0.82)" : C.muted, y: y + 150, mode: "cut", width: maxW, style: { textShadow: shadowFor(t0) } });
  HITS.push([t0, false]);
};
const top = (k) => (TALL ? -H * (k - 0.06) : -H * k);

label(0.5, 3.75, "30 January · 11:47 pm", { y: lowY });
line(4.5, 7.25, "They thought they could do it alone.", { y: top(0.33) });
word(7.5, 8.5, "No accountant.", { y: top(0.3) }); word(8.5, 9.5, "No spreadsheet.", { y: top(0.3) }); word(9.5, 10.5, "No idea.", { y: TALL ? H * 0.26 : H * 0.32 });
line(10.75, 12.5, "Something is in the shoebox.", { y: top(0.33) });
word(12.5, 13.5, "Receipts.", { big: true });
line(13.5, 14.5, "Since April.", { italic: true, y: top(0.33) });
figure(14.5, 16.0, "£12,570", "Personal Allowance", { y: top(0.24) });
line(16.0, 17.5, "Earn over £125,140 and it disappears.", { slam: true, size: 70, y: top(0.3) });
line(17.5, 18.5, "Without a trace.", { italic: true, size: 70, y: top(0.3) });
const titleY = top(0.3);
label(21.75, 22.5, "This January", { y: titleY });
const titleSize = fit("ACCOUNTANTLESS", SQ ? 128 : 150) * (SQ ? 1 : 1.05);
const titleEl = card(22.5, 25.0, `<div class="serif" style="font-size:${TALL ? 44 : 54}px;letter-spacing:0.5em;margin-left:0.5em;opacity:0.85">THE</div><div class="serif" style="font-size:${titleSize}px;letter-spacing:0.06em;line-height:1">ACCOUNTANTLESS</div>`,
  { color: C.cream, mode: "slam", punch: true, y: titleY + 20, width: W, style: { textShadow: "0 0 40px rgba(0,0,0,0.85), 0 0 4px rgba(0,0,0,0.6)" } });
HITS.push([22.5, true]);
word(26.5, 28.0, "Or.", { y: top(0.3) });
line(28.25, 30.0, "Use TaxMate.", { y: top(0.34), size: 76 });
line(33.75, 34.75, "Same corner.", { y: top(0.33), size: 76 });
word(34.75, 35.5, "Sorted.", { y: top(0.3) });
line(35.75, 38.0, "Your numbers never leave your device.", { y: -20 });
label(36.5, 38.0, "No account. Nothing sent to us.", { y: 70 * TK });
D.WORDS.forEach(([t0, t1, w]) => word(t0, t1, w, { gold: w === "Penny." }));
HITS.push([26.0, true]);

// ---------- End card and tag (the house end card) ----------
const RV = D.REVEAL;
const markEl = document.getElementById("mark");
markEl.innerHTML = markSvg(C.brand);
const markH = TALL ? 340 : 300, markW = markH * (1428 / 1457), markY = TALL ? -200 : -120, ry = TALL ? -40 : 0;
Object.assign(markEl.style, { width: markW + "px", height: markH + "px" });
card(RV + 0.5, D.TAG, "Introducing", { cls: "label", size: 22 * TK, color: C.muted, y: 108 + ry, mode: "rise", fo: 0.25 });
card(D.NAME, D.TAG, "TaxMate", { size: 160, color: C.ink, y: 210 + ry, mode: "slam", fo: 0.25 });
card(D.NAME + 0.9, D.TAG, "On iPhone and iPad.", { cls: "sans", size: 30 * TK, color: C.ink, y: 330 + ry, mode: "rise", fo: 0.25 });
card(D.NAME + 1.3, D.TAG, "taxmate-app.com", { cls: "sans", size: 23 * TK, color: C.muted, y: 378 + ry, mode: "rise", fo: 0.25 });
card(D.NAME + 2.0, D.TAG, "No accountants were consulted in the making of this film.", { cls: "label", size: 13 * TK, color: C.muted, y: TALL ? 500 : 452, width: SQ ? 900 : 1200, fi: 0.4, fo: 0.25, style: { letterSpacing: "0.14em" } });
card(D.TAG + 0.3, D.DURATION - 0.3, "Fear nothing.", { size: SQ ? 60 : 66, color: C.cream, y: -44, mode: "rise", fo: 0.5 });
card(D.PUNCH, D.DURATION - 0.3, "Except 31 January.", { cls: "serif italic", size: SQ ? 66 : 72, color: C.gold, y: 50, mode: "slam", fo: 0.5 });
HITS.push([RV, true], [D.NAME, false], [D.PUNCH, false]);

function markStars(t) {
  if (t < RV || t > D.TAG) return;
  sparkles(t, RV + 0.05, CX, CY + markY, 14, markW * 0.4, markW * 1.1, 16, C.gold, 77);
  [[-0.95, -0.55, 18], [0.9, -0.75, 13], [1.05, 0.35, 16], [-1.1, 0.45, 12], [0.15, -1.0, 10], [-0.7, -1.0, 9]].forEach(([dx, dy, r], i) => {
    const t0 = RV + 0.9 + i * 0.3, f = ((t - t0) % 2.4) / 1.1;
    if (t < t0 || f > 1) return;
    ctx.save(); ctx.translate(CX + dx * markW * 0.9, CY + markY + dy * markH * 0.75); ctx.rotate(f * 0.6);
    starPath(ctx, r * Math.sin(Math.PI * f)); ctx.fillStyle = C.gold; ctx.fill(); ctx.restore();
  });
}

// ---------- Render ----------
function shakeAt(t) {
  let x = 0, y = 0;
  HITS.forEach(([h, big], i) => {
    const v = t - h; if (v < 0 || v > 0.4) return;
    const a = (big ? 16 : 7) * Math.exp(-14 * v);
    x += a * Math.sin(v * 95 + i * 1.7); y += a * Math.cos(v * 81 + i * 2.3);
  });
  for (const [at, k] of D.LIGHTNING) { const v = t - at; if (v >= 0 && v < 0.4 && k >= 0.9) { const a = 10 * Math.exp(-12 * v); x += a * Math.sin(v * 77); y += a * Math.cos(v * 69); } }
  return [x, y];
}
const FLAT = { black: C.black, cream: C.cream, green: C.green };
const DRAW = { night: (t) => estate(t, true), sun: (t) => estate(t, false), room, eyes, box: shoebox, chair: chairShot, phone, roomSun };
const silent = (t) => D.SILENCES.some(([a, b]) => t >= a && t < b);
function render(t) {
  TT = t;
  const shot = D.shotAt(t), set = shot.set, drawn = !!DRAW[set] && !silent(t);
  const [sx, sy] = t >= RV + 0.4 && t < D.TAG ? [0, 0] : shakeAt(t);
  art.style.display = drawn ? "block" : "none";
  bg.style.background = FLAT[set] ?? C.black;
  clearCoins();
  if (drawn) {
    // Shake moves the camera, with a little extra zoom so the frame's edges never show.
    CAM = camFor(shot, t, [sx * 1.3, sy * 1.3]); CAM.z *= 1.02;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.filter = "none";
    g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
    DRAW[set](t, shot);
  }
  stage.style.transform = `translate(${sx.toFixed(2)}px, ${sy.toFixed(2)}px)`;
  const horror = drawn && ["night", "room", "eyes", "box"].includes(set);
  dread.style.opacity = horror ? "1" : "0";
  sunny.style.opacity = drawn && !horror ? "1" : "0";
  bolt.style.opacity = horror ? (D.lightning(t) * 0.22).toFixed(3) : "0";
  flash.style.opacity = Math.max(0, ...[RV, 26.0].map((h) => (t >= h ? 0.5 * Math.exp(-16 * (t - h)) : 0))).toFixed(3);
  renderCards(t);
  if (t >= 22.5 && t < 25) titleEl.style.opacity = (0.82 + 0.18 * (rnd(Math.floor(t * 15), 9) > 0.12 ? 1 : 0)).toFixed(3);
  markEl.style.opacity = t > RV && t < D.TAG ? 1 - ramp(t, D.TAG - 0.25, D.TAG) : 0;
  markEl.style.transform = `translate(-50%, calc(-50% + ${markY}px)) scale(${Math.max(0, popIn(t - RV, 6, 9))})`;
  markStars(t);
}

mount(render, D.FPS, D.DURATION, D.CUTS);
