// Short spots written as scripts (spots/<name>.js). Picture only; spot-audio.js scores the same script.
// A script lists backgrounds and cards on the 120 BPM grid, then the house end card and tag. See video-branding.md.
import { W, CX, CY, SQ, TALL, C, ramp, frame, stage, bg, ctx, card, renderCards, popIn, sparkles, starPath, clearCoins, mount, markSvg } from "./kit.js";

const q = new URLSearchParams(location.search);
const S = (await import(`./spots/${q.get("spot")}.js`)).default;
const FPS = 30;
const TK = TALL ? 1.35 : 1;

// ---------- Backgrounds: hard cuts between named colours ----------
const COLOURS = { black: C.black, cream: C.cream, green: C.green };
const bgName = (t) => { let n = "black"; for (const [at, name] of S.bg) if (t >= at) n = name; return n; };
const dark = (t) => bgName(t) !== "cream";
const inkAt = (t) => (dark(t) ? C.cream : C.ink);
const mutedAt = (t) => (dark(t) ? "rgba(244,243,238,0.6)" : C.muted);

// ---------- Cards ----------
const maxW = W * 0.84;
const HITS = [];
for (const c of S.cards) {
  const at = c.t + 0.001, color = c.gold ? C.gold : c.muted ? mutedAt(at) : inkAt(at);
  if (c.kind === "word") {
    const size = Math.min(c.size ?? (SQ ? 140 : 150), maxW / (c.text.length * 0.43));
    card(c.t, c.end, c.text, { size, color, y: c.y ?? 0, mode: "slam", punch: true, cls: c.italic ? "serif italic" : "serif" });
    HITS.push(c.t);
  } else if (c.kind === "figure") {
    card(c.t, c.end, c.text, { size: Math.min(250, W * 0.21), color, y: -30, mode: "slam", punch: true });
    if (c.caption) card(c.t, c.end, c.caption, { cls: "label", size: 20 * TK, color: mutedAt(at), y: 120, mode: "cut", width: maxW });
    HITS.push(c.t);
  } else if (c.kind === "line") {
    card(c.t, c.end, c.text, { size: (c.size ?? 64) * (TALL ? 1.1 : 1), color, y: c.y ?? 0, mode: c.slam ? "slam" : "rise", fo: c.fo ?? 0.12, cls: c.italic ? "serif italic" : "serif", width: maxW });
    if (c.slam) HITS.push(c.t);
  } else if (c.kind === "label") {
    card(c.t, c.end, c.text, { cls: "label", size: (c.size ?? 20) * TK, color: mutedAt(at), y: c.y ?? 0, mode: "rise", fo: 0.12, width: maxW });
  } else if (c.kind === "box") {
    // A spoof rating card: a bordered panel, the rating large, the reasons in small print.
    const w = Math.min(820, maxW);
    card(c.t, c.end, `<div style="border:3px solid ${color};padding:${36 * TK}px ${44 * TK}px;width:${w}px;box-sizing:border-box;text-align:left">
      <div class="label" style="font-size:${20 * TK}px;color:${color}">${c.label}</div>
      <div class="serif" style="font-size:${150 * TK}px;line-height:1;margin:${10 * TK}px 0 ${18 * TK}px">${c.text}</div>
      <div style="border-top:2px solid ${color};padding-top:${18 * TK}px;font-family:Geist,sans-serif;font-size:${24 * TK}px;line-height:1.35">${c.body}</div></div>`,
      { color, mode: "slam", width: w });
    HITS.push(c.t);
  }
}

// ---------- End card (the house end card) and tag ----------
const E = S.end, R = E.reveal;
const markEl = document.getElementById("mark");
markEl.innerHTML = markSvg(C.brand);
const markH = TALL ? 340 : 300, markW = markH * (1428 / 1457), lift = E.label ? 0 : 40, markY = (TALL ? -200 : -120) + lift, ry = (TALL ? -40 : 0) + lift / 2;
Object.assign(markEl.style, { width: markW + "px", height: markH + "px" });
if (E.label) card(R + 0.5, E.tag, E.label, { cls: "label", size: 22 * TK, color: C.muted, y: 108 + ry, mode: "rise", fo: 0.25 });
card(E.name, E.tag, "TaxMate", { size: 160, color: C.ink, y: 210 + ry, mode: "slam", fo: 0.25 });
card(E.name + 0.9, E.tag, "On iPhone and iPad.", { cls: "sans", size: 30 * TK, color: C.ink, y: 330 + ry, mode: "rise", fo: 0.25 });
card(E.name + 1.3, E.tag, "taxmate-app.com", { cls: "sans", size: 23 * TK, color: C.muted, y: 378 + ry, mode: "rise", fo: 0.25 });
if (E.small) card(E.name + 2.0, E.tag, E.small, { cls: "label", size: 13 * TK, color: C.muted, y: TALL ? 500 : 452, width: SQ ? 900 : 1200, fi: 0.4, fo: 0.25, style: { letterSpacing: "0.14em" } });
HITS.push(R, E.name);

const [tag1, tag2] = S.tag.lines;
card(E.tag + 0.3, S.duration - 0.3, tag1, { size: SQ ? 60 : 66, color: C.cream, y: -44, mode: "rise", fo: 0.5 });
card(S.tag.punch, S.duration - 0.3, tag2, { cls: "serif italic", size: SQ ? 66 : 72, color: C.gold, y: 50, mode: "slam", fo: 0.5 });
HITS.push(S.tag.punch);

// ---------- Camera, flash ----------
// The camera holds still: a slow push moves type a fraction of a pixel per frame, and the browser snaps it a whole pixel at a time, so it shakes.
function shake(t) {
  let x = 0, y = 0;
  HITS.forEach((h, i) => {
    const v = t - h;
    if (v < 0 || v > 0.35 || (t >= R + 0.4 && t < E.tag)) return;
    const a = (h === R || h === 0 ? 16 : 7) * Math.exp(-14 * v);
    x += a * Math.sin(v * 95 + i * 1.7); y += a * Math.cos(v * 81 + i * 2.3);
  });
  return [x, y];
}
const flash = document.createElement("div");
Object.assign(flash.style, { position: "absolute", inset: "0", background: "#fffdf6", pointerEvents: "none", opacity: "0" });
frame.appendChild(flash);
const flashes = [R, ...(S.flashes ?? [])];

function markStars(t) {
  if (t < R || t > E.tag) return;
  sparkles(t, R + 0.05, CX, CY + markY, 14, markW * 0.4, markW * 1.1, 16, C.gold, 77);
  [[-0.95, -0.55, 18], [0.9, -0.75, 13], [1.05, 0.35, 16], [-1.1, 0.45, 12], [0.15, -1.0, 10], [-0.7, -1.0, 9]].forEach(([dx, dy, r], i) => {
    const t0 = R + 0.9 + i * 0.3, f = ((t - t0) % 2.4) / 1.1;
    if (t < t0 || f > 1) return;
    ctx.save();
    ctx.translate(CX + dx * markW * 0.9, CY + markY + dy * markH * 0.75);
    ctx.rotate(f * 0.6);
    starPath(ctx, r * Math.sin(Math.PI * f)); ctx.fillStyle = C.gold; ctx.fill();
    ctx.restore();
  });
}

function render(t) {
  const name = t >= E.tag ? "black" : t >= R ? "cream" : bgName(t);
  bg.style.background = COLOURS[name];
  const [sx, sy] = shake(t);
  stage.style.transform = `translate(${sx.toFixed(2)}px, ${sy.toFixed(2)}px)`;
  flash.style.opacity = Math.max(0, ...flashes.map((h) => (t >= h ? 0.5 * Math.exp(-16 * (t - h)) : 0))).toFixed(3);
  renderCards(t);
  markEl.style.opacity = t > R && t < E.tag ? 1 - ramp(t, E.tag - 0.25, E.tag) : 0;
  markEl.style.transform = `translate(-50%, calc(-50% + ${markY}px)) scale(${Math.max(0, popIn(t - R, 6, 9))})`;
  clearCoins();
  markStars(t);
}

mount(render, FPS, S.duration);
