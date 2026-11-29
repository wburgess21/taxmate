// The launch film's score, cued to its timeline (data.js).
import { DURATION, DROPS, TOOL_TIMES, STATS, DEADLINE, WORDS, SILENCE, REVEAL, CUTS } from "./data.js";
import { createSynth, hz, DM, BB, FM, CM } from "./synth.js";

window.renderScore = async () => {
  const S = createSynth(DURATION);
  const { piano, chord, pad, hit, braam, ting, pluck, tick, tom, riser, shimmer, whoosh, rand } = S;
  S.gate(SILENCE, REVEAL);

  // 1 — Opening, in the dark.
  pad(0, 9.4, [26, 38], 0.32, 220, 260, 4, 2.5);
  piano(1.0, 62, 0.32, 7); piano(1.02, 50, 0.2, 7);
  piano(4.6, 57, 0.3, 6); piano(6.4, 65, 0.24, 6); piano(8.0, 64, 0.2, 5);

  // 2 — 1799: the theme, arpeggiated.
  [[9.6, DM, 69], [12.1, BB, 70], [14.6, FM, 72], [17.1, CM, 67]].forEach(([t, c, top]) => {
    piano(t, c[0], 0.42, 6); piano(t + 0.02, c[0] + 12, 0.25, 6);
    [1, 2, 3, 4].forEach((j, k) => piano(t + 0.38 * (k + 1), c[j], 0.26, 4.5, (k - 1.5) * 0.3));
    piano(t + 1.7, top, 0.3, 5, 0.2);
    pad(t, t + 2.4, c.slice(1), 0.12, 500, 700, 1, 1.5);
  });

  // 3 — 227 years later.
  pad(19.2, 22.6, [38, 45, 50, 57], 0.26, 300, 1600, 2.6, 1.2);
  piano(19.4, 74, 0.3, 6); piano(19.42, 62, 0.25, 6); piano(19.44, 38, 0.4, 6);

  // 4 — The figures.
  pad(23, DEADLINE, [38, 45, 50, 51], 0.2, 350, 2400, 1.5, 0.15);
  STATS.forEach(([t], i) => { hit(t, 0.55 + i * 0.05); piano(t, 38, 0.55, 3); piano(t + 0.005, 26 + (i % 2 ? 7 : 0), 0.5, 3); tom(t, 0.25); });
  braam(DEADLINE, 2.4, 0.55);

  // 5 — The clock.
  for (let t = 33.2, i = 0; t < 40.6; t += 1.0, i++) tick(t, i % 2 === 0, 0.09);
  pad(33.0, 40.8, [26, 38], 0.22, 200, 300, 2, 1.5);
  piano(33.6, 62, 0.28, 6); piano(36.6, 58, 0.26, 6); piano(36.62, 65, 0.22, 6);

  // 6 — One coin: it arrives, then spins away.
  shimmer(41.2, 44.5, 0.025);
  whoosh(41.4, 44.5, 0.12);
  hit(44.5, 0.6); ting(44.5, hz(86), 0.18, 1.8); chord(44.56, [62, 69, 74, 77], 0.22, 0.12, 6);
  pad(44.5, 48.8, [50, 57, 62], 0.14, 900, 1400, 1.5, 1.5);
  whoosh(48.15, 48.5, 0.08, 1500, 6000); ting(48.5, hz(93), 0.08, 0.8);

  // 7 — The piles: a pulse, a clink for every coin, and the floor giving way.
  const ost = [50, 50, 57, 50, 53, 50, 57, 60];
  for (let t = 49.5, i = 0; t < 75; t += 0.25, i++) {
    const v = 1.6 * (t < 58 ? 0.07 + 0.04 * ((t - 49.5) / 8.5) : t < 67 ? 0.11 : 0.06);
    pluck(t, ost[i % 8], v, t < 58 ? 900 + (t - 49.5) * 80 : 1700);
    if (t >= 58 && t < 67) pluck(t, ost[i % 8] + 12, 0.05, 2200);
  }
  hit(49.5, 0.35);
  [[49.5, DM], [51.5, BB], [53.5, FM], [55.5, CM]].forEach(([t, c]) => pad(t, t + 2, c.slice(1), 0.12, 700, 1000, 0.6, 0.6));
  DROPS.forEach((d) => ting(d.tl, 2300 + rand() * 1500, 0.035, 0.18, (d.pile - 1) * 0.5));
  whoosh(57.15, 57.7, 0.1, 3000, 250);

  // 8 — The tools: each pops in, and out again.
  [[58, BB], [60.25, FM], [62.5, CM], [64.75, DM]].forEach(([t, c]) => pad(t, t + 2.2, c.slice(1), 0.14, 900, 1600, 0.4, 0.8));
  [58.4, 60.0, 61.6].forEach((t) => { hit(t, 0.3); piano(t, 38, 0.4, 3); });
  const pent = [74, 77, 79, 81, 84, 86, 89, 91, 93, 96, 98];
  TOOL_TIMES.forEach((t, k) => ting(t, hz(pent[k]), 0.05, 0.6, (k % 4 - 1.5) * 0.3));
  for (let k = 0; k < 11; k++) tick(66.2 + (10 - k) * 0.035 + 0.08, k % 2 === 0, 0.035);


  // 10 — Privacy: F major, intimate.
  pad(75.2, 81.6, [41, 53, 57, 60, 65], 0.2, 900, 1200, 1.6, 1.0);
  [[76.4, 72], [77.4, 69], [78.2, 65], [79.6, 67], [80.6, 69]].forEach(([t, m]) => piano(t, m, 0.3, 5));
  piano(75.7, 41, 0.35, 6); ting(75.75, hz(81), 0.08, 1.2);

  // 11 — Crescendo, then nothing.
  riser(82, SILENCE, 0.26);
  pad(82, SILENCE, [26, 38, 45, 50, 57], 0.3, 250, 5000, 1.2, 0.05);
  for (let t = 82, i = 0; t < SILENCE; t += 0.125, i++) pluck(t, ost[i % 8] + (t > 85 ? 12 : 0), 0.06 + 0.1 * ((t - 82) / 6), 1200 + (t - 82) * 600);
  WORDS.forEach(([t], i) => { hit(t, 0.35 + i * 0.03, 110, 40); tom(t, 0.3 + i * 0.02); });

  // 12 — Introducing. D major.
  hit(REVEAL, 0.85, 80, 28);
  ting(REVEAL + 0.05, hz(86), 0.2, 2.4);
  // The D major pad runs from the mark to the end, so the tag plays over the same music.
  pad(REVEAL, DURATION, [38, 50, 54, 57, 62, 66], 0.24, 1200, 2000, 0.25, 1.6);
  chord(REVEAL + 0.05, [38, 50, 57, 62, 66, 69, 74], 0.42, 0.13, 8);
  piano(91.6, 74, 0.32, 6, 0.1); piano(91.62, 81, 0.24, 6, 0.2); hit(91.6, 0.35);
  chord(96.4, [62, 66, 69], 0.2, 0.15, 6);

  // 13 — The tag rides on top.
  piano(103.8, 62, 0.3, 6);
  chord(106.2, [50, 54, 57, 62, 66], 0.24, 0.11, 6);
  piano(108.2, 74, 0.14, 5);

  return S.finish(1.6, CUTS);
};
