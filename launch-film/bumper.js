// The 15-second cut. Picture only; the score is bumper-audio.js.
import { W, CX, CY, SQ, TALL, C, ramp, frame, stage, bg, ctx, card, renderCards, backdrop, popIn, sparkles, starPath, clearCoins, mount, markSvg, coinMark } from "./kit.js";
import { FPS, DURATION, WORDS, SILENCE, REVEAL, NAME, TAG, PUNCHLINE, HITS } from "./bumper-data.js";

const TK = TALL ? 1.35 : 1;
// ?logo=spin plays the website's logo spin (SpinCoins) as "TaxMate" lands.
const SPIN = new URLSearchParams(location.search).get("logo") === "spin";
const light = C.cream;
// The end card: cream with the mark in green (default), or ?end=green for brand green with the mark and type in white.
const GREEN = new URLSearchParams(location.search).get("end") === "green";
const END = GREEN
  ? { bg: C.brand, mark: "#ffffff", title: "#ffffff", body: "#ffffff", muted: "rgba(255,255,255,0.72)" }
  : { bg: C.cream, mark: C.brand, title: C.ink, body: C.ink, muted: C.muted };

// The run of words. Each is sized to fit the frame on one line.
const maxW = W * 0.84, base = SQ ? 140 : 150;
WORDS.forEach(([t0, t1, w], i) => {
  const size = Math.min(base, maxW / (w.length * 0.43));
  card(t0, t1, w, { size, color: w === "Penny." ? C.gold : light, mode: "slam", punch: true });
});

// The mark.
const markEl = document.getElementById("mark");
markEl.innerHTML = markSvg(END.mark);
const markH = TALL ? 340 : 300, markW = markH * (1428 / 1457), markY = TALL ? -200 : -120, ry = TALL ? -40 : 0;
Object.assign(markEl.style, { width: markW + "px", height: markH + "px" });
card(REVEAL + 0.5, TAG, "Introducing", { cls: "label", size: 22 * TK, color: END.muted, y: 108 + ry, mode: "rise", fo: 0.25 });
card(NAME, TAG, "TaxMate", { size: 160, color: END.title, y: 210 + ry, mode: "slam", fo: 0.25 });
card(9.0, TAG, "On iPhone and iPad.", { cls: "sans", size: 30 * TK, color: END.body, y: 330 + ry, mode: "rise", fo: 0.25 });
card(9.4, TAG, "taxmate-app.com", { cls: "sans", size: 23 * TK, color: END.muted, y: 378 + ry, mode: "rise", fo: 0.25 });

// The tag.
card(TAG + 0.3, DURATION - 0.3, "Income tax was meant to be temporary.", { size: SQ ? 60 : 66, color: light, y: -44, mode: "rise", fo: 0.5 });
card(PUNCHLINE, DURATION - 0.3, "The confusion can be.", { cls: "serif italic", size: SQ ? 66 : 72, color: C.gold, y: 50, mode: "slam", fo: 0.5 });

// ---------- Background, camera, flash ----------
const bgAt = backdrop([[0, C.black], [REVEAL, C.black], [REVEAL + 0.001, END.bg], [TAG, END.bg], [TAG + 0.001, C.black], [DURATION, C.black]]);
// The camera holds still: a slow push moves type a fraction of a pixel per frame, and the browser snaps it a whole pixel at a time, so it shakes.
function shake(t) {
  let x = 0, y = 0;
  HITS.forEach((h, i) => {
    const v = t - h;
    if (v < 0 || v > 0.35) return;
    const a = (h === REVEAL || h === 0 ? 16 : h >= 4 && h < SILENCE ? 9 : 7) * Math.exp(-14 * v);
    x += a * Math.sin(v * 95 + i * 1.7); y += a * Math.cos(v * 81 + i * 2.3);
  });
  return [x, y];
}
const flash = document.createElement("div");
Object.assign(flash.style, { position: "absolute", inset: "0", background: "#fffdf6", pointerEvents: "none", opacity: "0" });
frame.appendChild(flash);
const flashAt = (t) => (t >= REVEAL ? 0.5 * Math.exp(-16 * (t - REVEAL)) : 0);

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

function render(t) {
  bg.style.background = bgAt(t);
  const [sx, sy] = shake(t);
  stage.style.transform = `translate(${sx.toFixed(2)}px, ${sy.toFixed(2)}px)`;
  flash.style.opacity = flashAt(t).toFixed(3);
  renderCards(t);

  const ms = popIn(t - REVEAL, 6, 9), mo = 1 - ramp(t, TAG - 0.25, TAG);
  markEl.style.transform = `translate(-50%, calc(-50% + ${markY}px)) scale(${Math.max(0, ms)})`;

  clearCoins();
  // With the spin, the 3D coins are the logo for the whole end card (no flat artwork to hand back to).
  if (SPIN && t < TAG) coinMark(t, REVEAL, NAME, CX, CY + markY, markH, END.mark);
  markEl.style.opacity = !SPIN && t > REVEAL && t < TAG ? mo : 0;
  markStars(t);
}

mount(render, FPS, DURATION);
