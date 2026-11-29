// "The Accountantless": a horror-trailer parody, drawn as a 2D cartoon. 47.5 s at 120 BPM (a beat is 0.5 s, a bar 2 s).
// One night in a house on a hill, a taxpayer rocking in a corner; then the same house on a sunny day, with TaxMate.
// Shared by accountantless.js (picture) and accountantless-audio.js (score), so every hit, flash and clink lines up.

export const FPS = 30;
export const DURATION = 50.5;
// Left out of the finished film (timeline seconds): a spoof rating card that used to play here.
export const CUTS = [[18.5, 21.5]];

// ---------- Shots ----------
// set: an illustration ("night", "room", "eyes", "box", "sun", "chair", "phone", "roomSun") or a flat colour.
// f: [from, to] focus points in the set's 1920×1080 world; z: [from, to] zoom (1 fills a 16:9 frame).
// tz / sz: extra zoom in portrait / square (below 1 shows more of the world around the focus).
export const SHOTS = [
  { t: 0.0, set: "night", f: [[960, 470], [960, 455]], z: [1.0, 1.12], tz: 0.7 },
  { t: 4.0, set: "room", f: [[960, 600], [960, 640]], z: [1.0, 1.14], tz: 0.62 },
  { t: 7.5, set: "room", f: [[960, 700], [960, 705]], z: [1.9, 2.0], tz: 0.6 },
  { t: 8.5, set: "room", f: [[1240, 1010], [1220, 1000]], z: [1.75, 1.85], tz: 0.62 },
  { t: 9.5, set: "eyes", f: [[960, 640], [960, 650]], z: [1.0, 1.06], tz: 0.62 },
  { t: 10.5, set: "box", f: [[960, 640], [960, 660]], z: [1.0, 1.1], tz: 0.62 },
  { t: 14.5, set: "room", f: [[980, 640], [960, 620]], z: [1.12, 1.0], tz: 0.62 },
  { t: 18.5, set: "black" },
  { t: 21.5, set: "night", f: [[960, 520], [960, 500]], z: [1.08, 1.18], tz: 0.7 },
  { t: 25.0, set: "eyes", f: [[960, 560], [960, 560]], z: [1.06, 1.1], tz: 0.62, scare: true },
  { t: 25.5, set: "black" },
  { t: 26.0, set: "sun", f: [[960, 470], [960, 455]], z: [1.0, 1.1], tz: 0.7 },
  { t: 28.0, set: "chair", f: [[900, 640], [880, 650]], z: [1.06, 1.12], tz: 0.62 },
  { t: 30.0, set: "phone", f: [[1000, 560], [1000, 560]], z: [1.0, 1.05], tz: 0.62 },
  { t: 33.5, set: "roomSun", f: [[960, 600], [960, 640]], z: [1.0, 1.12], tz: 0.62 },
  { t: 35.5, set: "green" },
  { t: 38.0, set: "black" },
  { t: 42.5, set: "cream" },
  { t: 47.6, set: "black" },
];
export const shotAt = (t) => { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x.t) s = x; return s; };
export const shotEnd = (s) => { const i = SHOTS.indexOf(s); return i < SHOTS.length - 1 ? SHOTS[i + 1].t : DURATION; };

// ---------- Lightning ----------
// [time, size]: 1 is a full strike (bolt, flash, shake), smaller numbers are flickers through the clouds.
export const LIGHTNING = [[1.5, 1], [3.25, 0.45], [7.5, 0.8], [8.5, 0.8], [9.5, 0.8], [16.0, 0.9], [22.5, 1], [25.0, 0.9]];
/** Brightness of the lightning at t: a double flicker, then a fast decay. */
export function lightning(t) {
  let v = 0;
  for (const [at, k] of LIGHTNING) {
    const u = t - at;
    if (u < 0 || u > 1.2) continue;
    const f = u < 0.05 ? 1 : u < 0.1 ? 0.25 : u < 0.17 ? 0.85 : 0.85 * Math.exp(-(u - 0.17) * 9);
    v = Math.max(v, f * k);
  }
  return v;
}

// ---------- The taxpayer ----------
// Rocking: one rock a second, leaning back at t = k + 0.25 (when the floorboard creaks).
export const rock = (t) => 0.11 * Math.sin(2 * Math.PI * (t - 0.0));
export const CREAKS = [];
for (let t = 4.25; t < 25; t += 1) if ((t >= 4 && t < 10.5) || (t >= 14.5 && t < 18.5)) CREAKS.push(t);
// Sobs: a few shuddering breaths, each [start, pulses].
export const SOBS = [[4.6, 4], [6.0, 3], [6.9, 5], [9.6, 3], [14.7, 4], [16.6, 3], [17.6, 4]];
export const SCARE = 25.0;

// ---------- The phone: the website's app screens (assets/app, captured by capture-app.mjs) ----------
// Home ("Self Assessment deadline"), a thumb taps Self-employed Tax, the live estimate, Calculate, the result sheet.
export const PHONE_TAPS = [30.85, 32.0];
export const PHONE_PUSH = 31.0, PHONE_SHEET = 32.2;

// ---------- The shoebox ----------
export const BOX_RATTLE = [11.0, 12.5];
export const BOX_BURST = 12.5;

// ---------- The word run and the end ----------
export const WORDS = [
  [38.0, "Take Home Pay."], [38.5, "Self-employed."], [39.0, "Home Office."], [39.5, "Mileage."],
  [40.0, "Pensions."], [40.25, "VAT."], [40.5, "Receipts."], [40.75, "Allowances."],
  [41.0, "Every."], [41.5, "Penny."],
].map(([t, w], i, a) => [t, i < a.length - 1 ? a[i + 1][0] : 42.0, w]);
export const SILENCES = [[25.5, 26.0], [42.0, 42.5]];
export const REVEAL = 42.5, NAME = 43.4, TAG = 47.6, PUNCH = 48.8;
