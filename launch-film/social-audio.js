// The social cut's score: 120 BPM, D minor, resolving to D major on the reveal. Cued to social-data.js.
import { DURATION, OPEN, HISTORY, STATS, BREATH, DROP, DROPS, PILES_OUT, TOOL_TIMES, TOOLS_OUT, PRIVACY, LOCK_OUT, WORDS, SILENCE, REVEAL, TAG, CUTS } from "./social-data.js";
import { createSynth, hz, DM, BB, FM, CM } from "./synth.js";

window.renderScore = async () => {
  const S = createSynth(DURATION);
  const { piano, chord, pad, hit, braam, ting, pluck, tick, tom, riser, whoosh, kick, snare, hat, rand } = S;
  S.gate(BREATH, DROP);
  S.gate(SILENCE, REVEAL);

  // Hook: the deadline.
  braam(OPEN, 1.8, 0.6);
  pad(1.4, BREATH, [26, 38], 0.26, 200, 900, 1.5, 0.05);
  piano(1.5, 62, 0.3, 4); piano(1.52, 50, 0.22, 4);
  // A clock, from the hook to the breath, getting closer.
  for (let t = 1.5, i = 0; t < BREATH; t += 0.25, i++) tick(t, i % 2 === 0, 0.04 + 0.06 * (t / BREATH));

  // History.
  hit(HISTORY, 0.55); chord(HISTORY, [38, 50, 57, 62], 0.4, 0.03, 3);
  hit(4.9, 0.5); chord(4.9, [34, 46, 53, 58], 0.38, 0.03, 3);
  hit(6.4, 0.45); piano(6.4, 74, 0.3, 4); piano(6.42, 62, 0.25, 4);
  pad(6.4, BREATH, [38, 45, 50, 51], 0.18, 400, 3000, 0.8, 0.05);

  // The figures, on the beat.
  STATS.forEach(([t], i) => { hit(t, 0.5 + i * 0.05); piano(t, 38, 0.5, 2); piano(t + 0.005, 26 + (i % 2 ? 7 : 0), 0.45, 2); tom(t, 0.3); });
  riser(9.5, BREATH, 0.22);

  // The drop.
  braam(DROP, 1.2, 0.5);
  const bass = [38, 38, 50, 38, 41, 38, 45, 48];
  for (let t = DROP; t < PRIVACY - 0.01; t += 0.25) {
    const step = Math.round((t - DROP) / 0.25), beat = step % 2 === 0, inBar = step % 8;
    if (t >= DROP + 1 && beat) kick(t, 0.75);
    if (t >= DROP + 1 && (inBar === 2 || inBar === 6)) snare(t, 0.32);
    if (t >= DROP + 1) hat(t + (beat ? 0 : 0), beat ? 0.03 : 0.06);
    pluck(t, bass[step % 8], 0.16, 1100 + 200 * Math.sin(t), 0.09);
  }
  [[DROP, DM], [14, BB], [16, FM], [18, CM], [20, DM], [22, BB], [24, FM]].forEach(([t, c]) => pad(t, t + 1.95, c.slice(1), 0.13, 900, 1500, 0.1, 0.4));

  // Coins: clinks as they land, a whoosh as they fall away.
  DROPS.forEach((d) => ting(d.tl, 2300 + rand() * 1500, 0.04, 0.16, (d.pile - 1) * 0.5));
  whoosh(PILES_OUT, PILES_OUT + 0.45, 0.12, 3000, 250);
  // Tools: a rising note per coin, and ticks as they pop out.
  const pent = [74, 77, 79, 81, 84, 86, 89, 91, 93, 96, 98];
  TOOL_TIMES.forEach((t, k) => ting(t, hz(pent[k]), 0.06, 0.5, (k % 4 - 1.5) * 0.3));
  [17.0, 19.0].forEach((t) => hit(t, 0.3));
  for (let k = 0; k < 11; k++) tick(TOOLS_OUT + (10 - k) * 0.03 + 0.06, k % 2 === 0, 0.04);


  // Privacy: half time, F major.
  kick(PRIVACY, 0.7); kick(PRIVACY + 1, 0.55);
  pad(PRIVACY, 26.9, [41, 53, 57, 60, 65], 0.2, 1200, 1500, 0.15, 0.3);
  ting(PRIVACY + 0.05, hz(81), 0.1, 1.0);
  [[0.15, 72], [0.5, 69], [0.75, 65], [1.0, 67], [1.5, 69]].forEach(([d, m]) => piano(PRIVACY + d, m, 0.32, 3));
  for (let t = PRIVACY; t < 27; t += 0.5) pluck(t, 41, 0.12, 900, 0.15);
  tick(LOCK_OUT + 0.06, true, 0.05);

  // The run of words.
  riser(27, SILENCE, 0.26);
  pad(27, SILENCE, [26, 38, 45, 50, 57], 0.3, 300, 5000, 0.5, 0.02);
  for (let t = 27; t < SILENCE - 0.01; t += 0.125) {
    const step = Math.round((t - 27) / 0.125), u = (t - 27) / 4;
    if (step % 4 === 0) kick(t, 0.75);
    if (t < 29 ? step % 2 === 0 && step % 4 !== 0 : true) snare(t, 0.12 + 0.25 * u);
    pluck(t, bass[step % 8] + (t > 29 ? 12 : 0), 0.1 + 0.08 * u, 1200 + 2500 * u, 0.06);
  }
  WORDS.forEach(([t], i) => { hit(t, 0.3 + i * 0.025, 110, 40); tom(t, 0.25 + i * 0.015); });

  // Introducing. D major.
  hit(REVEAL, 0.9, 80, 28);
  ting(REVEAL + 0.03, hz(86), 0.2, 2.0);
  chord(REVEAL + 0.02, [38, 50, 57, 62, 66, 69, 74], 0.45, 0.06, 5);
  // From the mark to the end the music runs on unbroken: one pad and one groove under the end card and the tag.
  pad(REVEAL, DURATION, [38, 50, 54, 57, 62, 66], 0.24, 1500, 2200, 0.08, 0.6);
  hit(32.4, 0.4); piano(32.4, 74, 0.32, 4, 0.1); piano(32.42, 81, 0.25, 4, 0.2);
  const dmaj = [38, 38, 50, 38, 42, 38, 45, 50];
  for (let t = 32.5; t < DURATION - 0.5; t += 0.25) {
    const step = Math.round((t - 32.5) / 0.25);
    if (step % 4 === 0) kick(t, 0.55);
    hat(t, step % 2 ? 0.05 : 0.025);
    pluck(t, dmaj[step % 8], 0.13, 1600, 0.09);
  }

  // The tag rides on top.
  piano(TAG + 0.3, 62, 0.3, 4); piano(TAG + 0.32, 69, 0.22, 4);
  hit(38.3, 0.45); chord(38.3, [50, 54, 57, 62, 66], 0.3, 0.05, 4); ting(38.32, hz(86), 0.1, 1.4);

  return S.finish(0.9, CUTS);
};
