// Shared timeline data for the picture (film.js) and the score (audio.js). Times are in seconds.

export const FPS = 30;
export const DURATION = 110;

// Real figures from lib/taxRules.ts (2026/27): takeHomePay({ salary: 45000, region: "rUK" }).
export const PILES = [
  { label: "Take home", amount: "£35,919.60", n: 36, ink: "#1b7a46" },
  { label: "Income Tax", amount: "£6,486", n: 6, ink: "#a8741a" },
  { label: "National Insurance", amount: "£2,594.40", n: 3, ink: "#22708a" },
];

// When each £1,000 coin is let go, and when it lands.
export const FALL = 0.5;
export const DROPS = [];
PILES.forEach((p, i) => {
  const start = [50.0, 50.35, 50.6][i], gap = [0.085, 0.42, 0.7][i];
  for (let k = 0; k < p.n; k++) DROPS.push({ pile: i, k, t0: start + k * gap, tl: start + k * gap + FALL });
});

// The app's eleven tools, in their three groups (lib/tools.ts).
export const GROUPS = [
  { title: "Your income", ink: "#1b7a46", tools: [["Take Home Pay", "banknote"], ["Self-employed Tax", "briefcase"], ["Combined Income", "layers"]] },
  { title: "Claim and reduce", ink: "#a8741a", tools: [["Home Office", "house"], ["Business Expenses", "credit-card"], ["Business Mileage", "car"], ["Pension Contribution", "piggy-bank"]] },
  { title: "Plan ahead", ink: "#22708a", tools: [["Tax Savings Planner", "calendar"], ["VAT", "percent"], ["Making Tax Digital", "file-clock"], ["Annual Summary", "file-text"]] },
];
export const TOOL_TIMES = Array.from({ length: 11 }, (_, k) => 58.8 + k * 0.3);

// The figures that cut in one after another, each with a hit.
export const STATS = [
  [23.0, "£12,570", "Personal Allowance"],
  [24.2, "20%", "Basic rate"],
  [25.4, "40%", "Higher rate"],
  [26.6, "45%", "Additional rate"],
  [27.8, "£125,140", "Where the Personal Allowance runs out"],
  [29.0, "60%", "Effective rate between £100,000 and £125,140"],
];
export const DEADLINE = 30.6;

// The crescendo: hard cuts, each shorter than the last, ending in silence at 88.
export const WORDS = (() => {
  const list = ["Take Home Pay.", "Self-employed Tax.", "Home Office.", "Business Mileage.", "Pensions.", "VAT.",
    "Making Tax Digital.", "Payments on account.", "31 January.", "Every allowance.", "Every threshold.", "Every penny."];
  const lens = [0.8, 0.7, 0.6, 0.55, 0.5, 0.45, 0.42, 0.4, 0.38, 0.36, 0.34, 0.5];
  let t = 82;
  return list.map((w, i) => { const r = [t, t + lens[i], w]; t += lens[i]; return r; });
})();
export const SILENCE = 88.0;
export const REVEAL = 89.4;

// Left out of the finished film: the benchmark chart that used to play here (67–75 s).
export const CUTS = [[67.0, 75.0]];
