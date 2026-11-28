// The 15-second cut: the social cut's ending, on its own. 120 BPM (a beat is 0.5 s).
// Words slam onto black, half a beat each, then a quarter, into "Every. Penny.", a silence, the mark, and the tag.
export const FPS = 30;
export const DURATION = 15.0;

const HALF = ["31 January.", "Take Home Pay.", "Self-employed.", "Home Office.", "Mileage.", "Pensions.", "VAT.", "Making Tax Digital."];
const QUARTER = ["Allowances.", "Thresholds.", "Deadlines.", "Savings.", "Expenses.", "Rates."];
export const WORDS = [
  ...HALF.map((w, i) => [i * 0.5, w]),
  ...QUARTER.map((w, i) => [4.0 + i * 0.25, w]),
  [5.5, "Every."],
  [6.0, "Penny."],
].map(([t, w], i, a) => [t, i < a.length - 1 ? a[i + 1][0] : 6.5, w]);

export const SILENCE = 6.5;
export const REVEAL = 7.0;
export const NAME = 7.9;
export const TAG = 11.6;
export const PUNCHLINE = 13.2;

/** Moments that shake the frame. */
export const HITS = [...WORDS.map((w) => w[0]), REVEAL, NAME, PUNCHLINE];
