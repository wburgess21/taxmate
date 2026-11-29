// Scores a spot script (spots/<name>.js) at 120 BPM: D minor for the build, a gated silence, D major from the mark to
// the end without a break. Sections name a mood; every slam gets a hit. See video-branding.md, "Music and sound".
import { createSynth, hz, DM, BB, FM, CM } from "./synth.js";

window.renderScore = async () => {
  const name = new URLSearchParams(location.search).get("spot");
  const S = (await import(`./spots/${name}.js`)).default;
  const A = createSynth(S.duration);
  const { piano, chord, pad, hit, braam, ting, pluck, tick, tom, riser, kick, snare, hat } = A;
  const E = S.end, BEAT = 0.5;
  if (S.silence) A.gate(...S.silence);

  const prog = [DM, BB, FM, CM];
  const chordAt = (t) => prog[Math.floor(t / 2) % 4];
  const bass = [38, 38, 50, 38, 41, 38, 45, 48];
  const grid = (t0, t1, step, fn) => { for (let t = Math.ceil(t0 / step - 1e-6) * step; t < t1 - 1e-6; t += step) fn(t, Math.round(t / step)); };

  for (const [t0, t1, mood] of S.music) {
    if (mood === "calm") {
      // Piano on the cards, a soft bed.
      pad(t0, t1, [38, 50, 57], 0.16, 400, 700, 0.6, 0.6);
      const notes = [62, 65, 69, 74, 72, 69];
      S.cards.filter((c) => c.t >= t0 && c.t < t1).forEach((c, i) => piano(c.t, notes[i % notes.length], 0.3, 4));
      piano(t0, 50, 0.3, 5);
    } else if (mood === "tension") {
      // A low drone and a clock.
      pad(t0, t1, [26, 38], 0.28, 220, 700, 0.3, 0.15);
      grid(t0, t1, BEAT, (t, i) => tick(t, i % 2 === 0, 0.07));
    } else if (mood === "groove" || mood === "run") {
      const run = mood === "run";
      grid(t0, t1, BEAT / 2, (t, i) => {
        const beat = i % 2 === 0, u = (t - t0) / (t1 - t0);
        if (beat) kick(t, 0.7);
        if (!run && i % 4 === 2) snare(t, 0.28);
        if (run) snare(t, 0.1 + 0.24 * u);
        hat(t, beat ? 0.025 : 0.055);
        pluck(t, bass[i % 8] + (run ? 12 : 0), 0.15 + (run ? 0.06 * u : 0), run ? 1200 + 2800 * u : 1100, 0.08);
      });
      grid(t0, t1, 2, (t) => pad(t, Math.min(t + 1.95, t1), chordAt(t).slice(1), 0.13, 900, run ? 4000 : 1400, 0.1, 0.05));
      if (run) riser(Math.max(t0 - 1, 0), t1, 0.24);
    }
  }

  // A hit on every slam before the mark.
  const slams = S.cards.filter((c) => c.kind !== "label" && (c.kind !== "line" || c.slam) && c.t < E.reveal);
  slams.forEach((c, i) => { hit(c.t, 0.32 + Math.min(i, 10) * 0.02, 110, 40); tom(c.t, 0.24); });
  for (const [t, kind] of S.stings ?? []) {
    if (kind === "braam") braam(t, 1.6, 0.55);
    if (kind === "bonk") { piano(t, 38, 0.55, 2.5); piano(t + 0.002, 39, 0.45, 2.5); } // the wrong note, for a joke
    if (kind === "ting") ting(t, hz(86), 0.15, 1.6);
  }

  // The mark, then D major unbroken to the end, with the tag riding on top.
  const R = E.reveal;
  hit(R, 0.9, 80, 28);
  ting(R + 0.03, hz(86), 0.2, 2.0);
  chord(R + 0.02, [38, 50, 57, 62, 66, 69, 74], 0.45, 0.06, 5);
  pad(R, S.duration, [38, 50, 54, 57, 62, 66], 0.24, 1500, 2200, 0.08, 0.5);
  hit(E.name, 0.4); piano(E.name, 74, 0.32, 4, 0.1); piano(E.name + 0.02, 81, 0.25, 4, 0.2);
  const dmaj = [38, 38, 50, 38, 42, 38, 45, 50];
  grid(Math.ceil((R + 1) * 2) / 2, S.duration - 0.5, BEAT / 2, (t, i) => {
    if (i % 4 === 0) kick(t, 0.55);
    hat(t, i % 2 ? 0.05 : 0.025);
    pluck(t, dmaj[i % 8], 0.13, 1600, 0.09);
  });
  piano(E.tag + 0.3, 62, 0.3, 4); piano(E.tag + 0.32, 69, 0.22, 4);
  hit(S.tag.punch, 0.45); chord(S.tag.punch, [50, 54, 57, 62, 66], 0.3, 0.05, 4); ting(S.tag.punch + 0.02, hz(86), 0.1, 1.4);

  return A.finish(0.8);
};
