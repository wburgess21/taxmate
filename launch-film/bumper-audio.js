// The 15-second cut's score: 120 BPM in D minor from the first frame, a roll into silence, D major on the mark.
import { DURATION, WORDS, SILENCE, REVEAL, NAME, TAG, PUNCHLINE } from "./bumper-data.js";
import { createSynth, hz } from "./synth.js";

window.renderScore = async () => {
  const S = createSynth(DURATION);
  const { piano, chord, pad, hit, braam, ting, pluck, tom, riser, kick, snare, hat } = S;
  S.gate(SILENCE, REVEAL);

  // Cold open on the deadline.
  braam(0, 1.6, 0.55);

  // The run: four on the floor, an 8th-note bass, a hit on every word.
  const bass = [38, 38, 50, 38, 41, 38, 45, 48];
  for (let t = 0; t < SILENCE - 0.01; t += 0.25) {
    const step = Math.round(t / 0.25), u = t / SILENCE;
    if (step % 2 === 0) kick(t, 0.7);
    if (t < 4 && step % 4 === 2) snare(t, 0.28);
    if (t >= 4) snare(t, 0.1 + 0.22 * ((t - 4) / 2.5));
    hat(t + (step % 2 ? 0 : 0.125), 0.05);
    pluck(t, bass[step % 8] + (t >= 4 ? 12 : 0), 0.14 + 0.08 * u, 1000 + 2600 * u, 0.08);
  }
  [[0, [50, 57, 62, 65]], [2, [46, 53, 58, 62]], [4, [41, 53, 57, 60, 65]]].forEach(([t, c], i) => pad(t, i < 2 ? t + 1.95 : SILENCE, c, 0.14, 900, i < 2 ? 1400 : 5000, 0.1, 0.02));
  pad(4, SILENCE, [26, 38], 0.24, 250, 900, 0.5, 0.02);
  riser(3.0, SILENCE, 0.25);
  WORDS.forEach(([t], i) => { hit(t, 0.32 + i * 0.02, 110, 40); tom(t, 0.24 + i * 0.012); });

  // The mark: D major.
  hit(REVEAL, 0.9, 80, 28);
  ting(REVEAL + 0.03, hz(86), 0.2, 2.0);
  chord(REVEAL + 0.02, [38, 50, 57, 62, 66, 69, 74], 0.45, 0.06, 5);
  hit(NAME, 0.4); piano(NAME, 74, 0.32, 4, 0.1); piano(NAME + 0.02, 81, 0.25, 4, 0.2);

  // From the mark to the end the music runs on unbroken: one pad and one groove under the end card and the tag.
  pad(REVEAL, DURATION, [38, 50, 54, 57, 62, 66], 0.24, 1500, 2200, 0.08, 0.5);
  const dmaj = [38, 38, 50, 38, 42, 38, 45, 50];
  for (let t = 8.0; t < DURATION - 0.5; t += 0.25) {
    const step = Math.round((t - 8) / 0.25);
    if (step % 4 === 0) kick(t, 0.55);
    hat(t, step % 2 ? 0.05 : 0.025);
    pluck(t, dmaj[step % 8], 0.13, 1600, 0.09);
  }

  // The tag rides on top.
  piano(TAG + 0.3, 62, 0.3, 4); piano(TAG + 0.32, 69, 0.22, 4);
  hit(PUNCHLINE, 0.45); chord(PUNCHLINE, [50, 54, 57, 62, 66], 0.3, 0.05, 4); ting(PUNCHLINE + 0.02, hz(86), 0.1, 1.4);

  return S.finish(0.7);
};
