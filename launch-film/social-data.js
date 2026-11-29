// Timeline for the social cut (40 seconds, 120 BPM: a beat is 0.5 s, a bar 2 s). Shared by social.js and social-audio.js.
import { PILES, GROUPS } from "./data.js";
export { PILES, GROUPS };

export const FPS = 30;
export const DURATION = 40.5;

export const OPEN = 0.0;          // "31 January." on a braam
export const HISTORY = 3.4;       // 1799 / Temporary / 227 years later
export const STATS = [
  [8.0, "£12,570", "Personal Allowance"],
  [8.5, "20%", "Basic rate"],
  [9.0, "40%", "Higher rate"],
  [9.5, "45%", "Additional rate"],
  [10.0, "£125,140", "Where the allowance runs out"],
  [10.5, "60%", "Effective rate, £100,000 to £125,140"],
];
export const BREATH = 11.5;       // half a beat of nothing
export const DROP = 12.0;         // "Enough." and the beat comes in

export const FALL = 0.4;
export const DROPS = [];
PILES.forEach((p, i) => {
  const start = [13.25, 13.4, 13.5][i], gap = [0.05, 0.3, 0.45][i];
  for (let k = 0; k < p.n; k++) DROPS.push({ pile: i, k, t0: start + k * gap, tl: start + k * gap + FALL });
});
export const PILES_OUT = 16.45;

export const TOOL_TIMES = Array.from({ length: 11 }, (_, k) => 17.15 + k * 0.25);
export const TOOLS_OUT = 20.35;

// Left out of the finished cut: the benchmark chart that used to play here (21–25 s).
export const CUTS = [[21.0, 25.0]];
export const PRIVACY = 25.0, LOCK_OUT = 26.6;

export const WORDS = [
  [27.0, "Take Home Pay."], [27.5, "Self-employed."], [28.0, "Home Office."], [28.5, "Mileage."],
  [29.0, "Pensions."], [29.25, "VAT."], [29.5, "Savings."], [29.75, "Allowances."],
  [30.0, "Thresholds."], [30.25, "Deadlines."], [30.5, "Every."], [30.75, "Penny."],
].map(([t, w], i, a) => [t, i < a.length - 1 ? a[i + 1][0] : 31.0, w]);
export const SILENCE = 31.0;
export const REVEAL = 31.5;
export const TAG = 36.6;

/** Moments that shake the frame. */
export const HITS = [OPEN, HISTORY, 4.9, ...STATS.map((s) => s[0]), DROP, ...WORDS.map((w) => w[0]), REVEAL, 32.4, 38.3];
