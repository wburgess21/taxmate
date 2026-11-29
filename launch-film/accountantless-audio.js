// Scores "The Accountantless" (accountantless-data.js). The horror half is D minor and sound design: a howl, thunder,
// rain, a creaking floor, sobs and a detuned music box. A gated half beat of nothing, then the sun: birdsong, a
// whistled tune and a D major groove at 120 BPM that runs unbroken through the word run, the end card and the tag.
import { createSynth, hz } from "./synth.js";
import * as D from "./accountantless-data.js";

window.renderScore = async () => {
  const A = createSynth(D.DURATION);
  const { ac, rand, out, noise, pan, piano, chord, pad, hit, braam, ting, pluck, tick, tom, riser, kick, snare, hat, whoosh } = A;
  const BEAT = 0.5;
  const grid = (t0, t1, step, fn) => { for (let t = Math.ceil(t0 / step - 1e-6) * step; t < t1 - 1e-6; t += step) fn(t, Math.round(t / step)); };
  const env = (node, t, a, peak, hold, rel) => { node.gain.setValueAtTime(0, t); node.gain.linearRampToValueAtTime(peak, t + a); node.gain.setValueAtTime(peak, t + a + hold); node.gain.linearRampToValueAtTime(0, t + a + hold + rel); };
  const bp = (f, q) => { const b = ac.createBiquadFilter(); b.type = "bandpass"; b.frequency.value = f; b.Q.value = q; return b; };
  const filt = (type, f, q = 0.7) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
  D.SILENCES.forEach(([a, b]) => A.gate(a, b));

  // ---------- Sound design ----------
  // A wolf: a gliding voice with vibrato through two vowel formants.
  const howl = (t, dur, f0, vol, p) => {
    const o = ac.createOscillator(), o2 = ac.createOscillator(), lfo = ac.createOscillator(), lg = ac.createGain();
    o.type = "sawtooth"; o2.type = "sine";
    [o, o2].forEach((x) => { x.frequency.setValueAtTime(f0 * 0.62, t); x.frequency.exponentialRampToValueAtTime(f0, t + 0.55); x.frequency.setValueAtTime(f0, t + dur * 0.65); x.frequency.exponentialRampToValueAtTime(f0 * 0.82, t + dur); });
    lfo.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f0 * 0.018, t + 0.9); lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
    const g = ac.createGain(), f1 = bp(f0 * 1.2, 3), f2 = bp(f0 * 2.1, 5), lp = filt("lowpass", 2600), mix = ac.createGain(); mix.gain.value = 0.8;
    o.connect(f1); o.connect(f2); f1.connect(lp); f2.connect(lp); o2.connect(mix); mix.connect(lp); lp.connect(g);
    env(g, t, 0.35, vol, dur - 0.9, 0.55);
    [o, o2, lfo].forEach((x) => { x.start(t); x.stop(t + dur + 0.2); });
    out(pan(g, p), 0.55, 1.2);
  };
  // Thunder: a crack, then a long uneven rumble.
  const thunder = (t, size, crack = true) => {
    if (crack) { const n = noise(t, 0.4), hp = filt("highpass", 1200), g = ac.createGain(); g.gain.setValueAtTime(0.9 * size, t); g.gain.setTargetAtTime(0, t, 0.06); n.connect(hp); hp.connect(g); out(g, 0.8, 0.9); hit(t, 0.55 * size, 70, 24); }
    const len = 2.4 + size * 1.6, n = noise(t, len + 0.5), lp = filt("lowpass", 260), lp2 = filt("lowpass", 520), g = ac.createGain();
    g.gain.setValueAtTime(0, t);
    for (let u = 0; u < len; u += 0.11) g.gain.linearRampToValueAtTime(size * (0.35 + rand() * 0.65) * Math.exp(-u / (len * 0.45)) * (u < 0.25 ? u / 0.25 : 1), t + u);
    g.gain.linearRampToValueAtTime(0, t + len + 0.3);
    n.connect(lp); lp.connect(lp2); lp2.connect(g); out(g, 1.2, 0.6);
  };
  // Rain and wind: filtered noise beds (muffled indoors).
  const rainBed = (t0, t1, vol, muffled) => {
    const n = noise(t0, t1 - t0 + 0.6), hp = filt("highpass", muffled ? 500 : 1500), lp = filt("lowpass", muffled ? 1500 : 8000), g = ac.createGain();
    env(g, t0, 0.04, vol, t1 - t0 - 0.04, 0.4); n.connect(hp); hp.connect(lp); lp.connect(g); out(g, 1, 0.3);
    for (let t = t0; t < t1; t += 0.04 + rand() * 0.12) tick(t, rand() > 0.5, vol * (muffled ? 0.25 : 0.4) * rand());
  };
  const wind = (t0, t1, vol) => {
    const n = noise(t0, t1 - t0 + 1), b = bp(500, 4), g = ac.createGain();
    for (let t = t0; t < t1 + 1; t += 0.5) b.frequency.linearRampToValueAtTime(320 + rand() * 700, t);
    env(g, t0, 0.8, vol, Math.max(0, t1 - t0 - 0.8), 0.8); n.connect(b); b.connect(g); out(pan(g, -0.3), 0.8, 0.8);
  };
  // A sob: shuddering voiced breaths falling in pitch, then a gasp in.
  const sob = (t0, pulses, vol = 0.32) => {
    for (let i = 0; i < pulses; i++) {
      const t = t0 + i * 0.24, o = ac.createOscillator(), g = ac.createGain(), f1 = bp(620, 5), f2 = bp(1150, 6), f3 = bp(2400, 8);
      o.type = "sawtooth"; const f = 330 - i * 18 + rand() * 20;
      o.frequency.setValueAtTime(f * 1.06, t); o.frequency.exponentialRampToValueAtTime(f * 0.86, t + 0.18);
      env(g, t, 0.025, vol, 0.06, 0.1);
      o.connect(f1); o.connect(f2); o.connect(f3); f1.connect(g); f2.connect(g); f3.connect(g);
      o.start(t); o.stop(t + 0.3); out(pan(g, -0.1), 0.9, 0.7);
      const n = noise(t, 0.25), nb = bp(1700, 1.2), ng = ac.createGain(); env(ng, t, 0.02, vol * 0.25, 0.05, 0.12); n.connect(nb); nb.connect(ng); out(ng, 0.8, 0.6);
    }
    const t = t0 + pulses * 0.24 + 0.04, n = noise(t, 0.6), nb = bp(900, 2), ng = ac.createGain();
    nb.frequency.setValueAtTime(700, t); nb.frequency.exponentialRampToValueAtTime(2600, t + 0.38);
    env(ng, t, 0.2, vol * 0.4, 0.05, 0.15); n.connect(nb); nb.connect(ng); out(ng, 0.8, 0.6);
  };
  // A floorboard creak: stick-slip clicks through wooden resonances.
  const creak = (t0, vol = 0.5) => {
    const g = ac.createGain(), r1 = bp(780 + rand() * 120, 14), r2 = bp(1650, 10), r3 = bp(340, 8); g.gain.value = vol;
    r1.connect(g); r2.connect(g); r3.connect(g);
    let t = t0;
    for (let i = 0; i < 46; i++) {
      const s = ac.createBufferSource(), b = ac.createBuffer(1, 96, 48000), d = b.getChannelData(0);
      for (let k = 0; k < 96; k++) d[k] = (rand() * 2 - 1) * Math.exp(-k / 18);
      s.buffer = b; const cg = ac.createGain(); cg.gain.value = 0.4 + 0.6 * Math.sin((i / 46) * Math.PI);
      s.connect(cg); cg.connect(r1); cg.connect(r2); cg.connect(r3); s.start(t);
      t += 0.006 + 0.004 * Math.sin(i * 0.35) + rand() * 0.003;
    }
    out(pan(g, 0.1), 1, 0.4);
  };
  // A music box: two slightly detuned bells.
  const box = (t, m, vol = 0.07) => { ting(t, hz(m), vol, 1.6, 0.3); ting(t + 0.004, hz(m) * 1.009, vol * 0.6, 1.4, -0.3); };
  const heartbeat = (t, vol = 0.6) => [0, 0.17].forEach((d, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(62, t + d); o.frequency.exponentialRampToValueAtTime(38, t + d + 0.12); env(g, t + d, 0.008, vol * (i ? 0.7 : 1), 0.02, 0.14); o.connect(g); o.start(t + d); o.stop(t + d + 0.3); out(g, 1, 0.2); });
  // A string screech, rising into the shoebox.
  const screech = (t0, t1, vol) => [86, 87, 93, 94].forEach((m, i) => {
    const o = ac.createOscillator(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain(), b = bp(2600, 1);
    o.type = "sawtooth"; o.frequency.setValueAtTime(hz(m - 3), t0); o.frequency.exponentialRampToValueAtTime(hz(m), t1);
    lfo.frequency.value = 6 + i; lg.gain.value = hz(m) * 0.012; lfo.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t1); g.gain.linearRampToValueAtTime(0, t1 + 0.05);
    o.connect(b); b.connect(g); [o, lfo].forEach((x) => { x.start(t0); x.stop(t1 + 0.1); }); out(pan(g, (i - 1.5) * 0.4), 0.8, 0.8);
  });
  const scream = (t, vol = 0.5) => {
    const o = ac.createOscillator(), lfo = ac.createOscillator(), lg = ac.createGain(), g = ac.createGain();
    o.type = "sawtooth"; o.frequency.setValueAtTime(620, t); o.frequency.exponentialRampToValueAtTime(1050, t + 0.12); o.frequency.setValueAtTime(1050, t + 0.35); o.frequency.exponentialRampToValueAtTime(780, t + 0.6);
    lfo.frequency.value = 9; lg.gain.value = 45; lfo.connect(lg); lg.connect(o.frequency);
    [[850, 4, 1], [1250, 5, 0.8], [2700, 7, 0.5]].forEach(([f, q, a]) => { const b = bp(f, q), bg = ac.createGain(); bg.gain.value = a; o.connect(b); b.connect(bg); bg.connect(g); });
    env(g, t, 0.03, vol, 0.3, 0.2); [o, lfo].forEach((x) => { x.start(t); x.stop(t + 0.7); }); out(g, 1, 0.9);
    const n = noise(t, 0.6), nb = bp(3000, 1), ng = ac.createGain(); env(ng, t, 0.03, vol * 0.25, 0.3, 0.2); n.connect(nb); nb.connect(ng); out(ng, 1, 0.8);
  };
  const rustle = (t0, dur, vol) => { const n = noise(t0, dur), b = bp(3200, 0.8), g = ac.createGain(); g.gain.setValueAtTime(0, t0); for (let u = 0; u < dur; u += 0.03) g.gain.linearRampToValueAtTime(vol * rand() * Math.exp(-u * 1.6), t0 + u); g.gain.linearRampToValueAtTime(0, t0 + dur); n.connect(b); b.connect(g); out(g, 1, 0.5); };
  // Birds: quick whistling sweeps in little phrases.
  const bird = (t, vol = 0.03, p = 0) => {
    const n = 2 + Math.floor(rand() * 4), base = 2800 + rand() * 1800;
    for (let i = 0; i < n; i++) {
      const s = t + i * (0.07 + rand() * 0.05), o = ac.createOscillator(), g = ac.createGain();
      o.frequency.setValueAtTime(base * (1 + rand() * 0.3), s); o.frequency.exponentialRampToValueAtTime(base * (1.3 + rand() * 0.4), s + 0.03); o.frequency.exponentialRampToValueAtTime(base * 0.8, s + 0.06);
      env(g, s, 0.008, vol, 0.03, 0.03); o.connect(g); o.start(s); o.stop(s + 0.1); out(pan(g, p), 0.7, 0.6);
    }
  };
  // A whistled tune: a sine with vibrato and a breath of noise.
  const whistle = (t, m, dur, vol = 0.09) => {
    const o = ac.createOscillator(), lfo = ac.createOscillator(), lg = ac.createGain(), g = ac.createGain();
    o.frequency.setValueAtTime(hz(m) * 0.97, t); o.frequency.exponentialRampToValueAtTime(hz(m), t + 0.05);
    lfo.frequency.value = 5.5; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(hz(m) * 0.012, t + dur * 0.6); lfo.connect(lg); lg.connect(o.frequency);
    env(g, t, 0.03, vol, Math.max(0.02, dur - 0.1), 0.07); o.connect(g); [o, lfo].forEach((x) => { x.start(t); x.stop(t + dur + 0.1); }); out(pan(g, 0.15), 0.9, 0.6);
    const n = noise(t, dur), nb = bp(hz(m), 8), ng = ac.createGain(); env(ng, t, 0.03, vol * 0.25, Math.max(0.02, dur - 0.1), 0.07); n.connect(nb); nb.connect(ng); out(ng, 0.8, 0.5);
  };
  const clap = (t, vol = 0.18) => [0, 0.011, 0.022].forEach((d) => { const n = noise(t + d, 0.2), b = bp(1300, 1.1), g = ac.createGain(); g.gain.setValueAtTime(vol, t + d); g.gain.setTargetAtTime(0, t + d, d === 0.022 ? 0.06 : 0.008); n.connect(b); b.connect(g); out(g, 1, 0.35); });

  // ---------- Night outside (0–4) ----------
  rainBed(0, 4.0, 0.05, false); wind(0, 4.2, 0.06);
  pad(0, 4.0, [26, 38, 39], 0.2, 200, 500, 0.3, 0.3);
  howl(0.0, 2.9, 560, 0.2, -0.25); howl(0.85, 2.3, 470, 0.08, 0.45);
  thunder(1.5, 1); thunder(3.25, 0.45, false);

  // ---------- The room (4–18.5) ----------
  rainBed(4.0, 18.5, 0.035, true);
  pad(4.0, 18.5, [26, 38, 45], 0.15, 220, 420, 0.2, 0.5);
  const tune = [69, 74, 77, 76, 74, 73, 74, 69, 70, 74, 77, 76, 74, 72, 73, 69];
  grid(4.0, 7.5, BEAT, (t, i) => box(t, tune[i % 16] + 12, 0.06));
  grid(14.5, 18.5, BEAT, (t, i) => box(t, tune[(i + 4) % 16] + 12, 0.04));
  D.CREAKS.forEach((t) => creak(t, 0.55));
  D.SOBS.forEach(([t, n]) => sob(t, n));
  [7.5, 8.5, 9.5].forEach((t) => { hit(t, 0.4, 110, 40); tom(t, 0.24); thunder(t, 0.7); piano(t, 38, 0.45, 3); piano(t + 0.003, 39, 0.35, 3); });
  // The shoebox: ticking, a rattle, the screech, then everything at once.
  grid(10.5, 12.5, BEAT, (t, i) => tick(t, i % 2 === 0, 0.06));
  for (let t = 11.0; t < 12.5; t += 0.09 - 0.05 * ((t - 11) / 1.5)) tick(t, false, 0.04 + 0.08 * ((t - 11) / 1.5));
  screech(11.4, 12.5, 0.05);
  hit(12.5, 0.9, 80, 26); chord(12.5, [37, 38, 44, 49, 50], 0.55, 0.01, 3); whoosh(12.4, 12.9, 0.18, 6000, 600); rustle(12.5, 1.2, 0.22);
  piano(13.5, 81, 0.25, 3); piano(13.502, 82, 0.15, 3);
  // The allowance, and what happens to it.
  grid(14.5, 18.5, 1.0, (t) => heartbeat(t, 0.5));
  wind(14.5, 18.5, 0.05);
  hit(14.5, 0.5, 110, 40); tom(14.5, 0.24); piano(14.5, 50, 0.4, 4);
  thunder(16.0, 0.9); hit(16.0, 0.45); piano(16.0, 38, 0.5, 4); piano(16.003, 39, 0.4, 4);
  whoosh(17.3, 17.6, 0.08, 2500, 300); piano(17.5, 77, 0.22, 3);

  // ---------- The title and the scare (21.5–25.5; 18.5–21.5 is cut from the film) ----------
  rainBed(21.5, 25.0, 0.05, false); wind(21.5, 25.0, 0.06);
  riser(21.5, 22.5, 0.2);
  braam(22.5, 2.4, 0.6); thunder(22.5, 1);
  pad(22.5, 25.0, [38, 45, 50, 53, 57], 0.2, 500, 1400, 0.1, 0.3);
  howl(23.2, 1.8, 520, 0.06, 0.5);
  scream(25.0, 0.5); hit(25.0, 0.8, 90, 30); thunder(25.0, 0.6);

  // ---------- The sun (26–38): birdsong, a whistle, a D major groove ----------
  const DMAJ = [50, 54, 57, 62], AMAJ = [45, 49, 52, 57], BMIN = [47, 50, 54, 59], GMAJ = [43, 47, 50, 55];
  const prog = [DMAJ, AMAJ, BMIN, GMAJ], roots = [38, 33, 35, 31];
  const barOf = (t) => Math.floor((t - 26) / 2) % 4;
  hit(26.0, 0.6, 120, 50); chord(26.0, [50, 54, 57, 62, 66, 69], 0.4, 0.03, 4);
  for (let t = 26.05; t < 31.5; t += 0.35 + rand() * 0.6) bird(t, 0.022 + rand() * 0.02, rand() * 1.6 - 0.8);
  grid(26.0, 42.0, BEAT / 2, (t, i) => {
    const b = barOf(t), sixteenth = i % 2, beat = Math.round((t - 26) / BEAT);
    const run = t >= 38, u = run ? (t - 38) / 4 : 0, privacy = t >= 35.5 && t < 38;
    if (!sixteenth && !privacy) kick(t, run ? 0.75 : 0.6);
    if (privacy && !sixteenth && beat % 2 === 0) kick(t, 0.4);
    if (!sixteenth && beat % 2 === 1 && !run) clap(t, privacy ? 0.08 : 0.16);
    if (run) snare(t, 0.1 + 0.24 * u);
    hat(t, sixteenth ? 0.05 : 0.025);
    const r = roots[b], pat = [0, 0, 12, 0, 7, 0, 12, 7];
    pluck(t, r + pat[i % 8] + (run ? 12 : 0), 0.13 + (run ? 0.05 * u : 0), run ? 1300 + 2500 * u : 1500, 0.08);
  });
  // Ukulele-ish strums on the off-beats.
  grid(26.0, 38.0, BEAT, (t, i) => { if (i % 2 === 1) prog[barOf(t)].forEach((m, k) => pluck(t + k * 0.012, m + 12, 0.045, 3200, 0.06)); });
  grid(26.0, 42.0, 2, (t) => pad(t, Math.min(t + 1.95, 42), prog[barOf(t)], 0.1, 900, t >= 38 ? 4000 : 1500, 0.1, 0.05));
  riser(39.0, 42.0, 0.24);
  const melody = [[26.5, 78, 0.5], [27.0, 81, 0.5], [27.5, 83, 0.5], [28.0, 81, 1.0], [29.0, 78, 0.5], [29.5, 76, 0.5], [30.0, 74, 1.0],
    [31.0, 76, 0.5], [31.5, 78, 0.5], [32.0, 81, 0.5], [32.5, 78, 0.5], [33.0, 76, 1.5]];
  melody.forEach(([t, m, d]) => whistle(t, m, d * 0.92));
  hit(26.5, 0.4, 110, 40); tom(26.5, 0.2);
  // The phone: a notification, two taps, the screen pushing in, the result sheet sliding up.
  ting(30.05, hz(88), 0.08, 1.2); ting(30.2, hz(93), 0.06, 1.2);
  D.PHONE_TAPS.forEach((t) => { tick(t, true, 0.12); tick(t + 0.012, false, 0.06); });
  whoosh(D.PHONE_PUSH, D.PHONE_PUSH + 0.35, 0.05, 5000, 1200); whoosh(D.PHONE_SHEET, D.PHONE_SHEET + 0.4, 0.06, 1200, 4000);
  ting(D.PHONE_SHEET + 0.35, hz(86), 0.12, 1.6); ting(D.PHONE_SHEET + 0.45, hz(90), 0.08, 1.6);
  // The same corner, sorted: the music box again, in D major, and the same floorboard.
  [69, 74, 78, 76, 74, 73, 74, 81].forEach((m, i) => box(33.5 + i * 0.25, m + 12, 0.05));
  creak(33.85, 0.3);
  hit(34.75, 0.4, 110, 40); tom(34.75, 0.22); chord(34.75, [62, 66, 69, 74], 0.25, 0.03, 3);
  piano(35.75, 66, 0.25, 4); piano(35.77, 74, 0.2, 4);
  D.WORDS.forEach(([t], i) => { hit(t, 0.32 + Math.min(i, 10) * 0.02, 110, 40); tom(t, 0.24); });

  // ---------- The mark, then D major unbroken to the end ----------
  const R = D.REVEAL;
  hit(R, 0.9, 80, 28);
  ting(R + 0.03, hz(86), 0.2, 2.0);
  chord(R + 0.02, [38, 50, 57, 62, 66, 69, 74], 0.45, 0.06, 5);
  pad(R, D.DURATION, [38, 50, 54, 57, 62, 66], 0.24, 1500, 2200, 0.08, 0.5);
  hit(D.NAME, 0.4); piano(D.NAME, 74, 0.32, 4, 0.1); piano(D.NAME + 0.02, 81, 0.25, 4, 0.2);
  const dmaj = [38, 38, 50, 38, 42, 38, 45, 50];
  grid(Math.ceil((R + 1) * 2) / 2, D.DURATION - 0.5, BEAT / 2, (t, i) => {
    if (i % 4 === 0) kick(t, 0.55);
    hat(t, i % 2 ? 0.05 : 0.025);
    pluck(t, dmaj[i % 8], 0.13, 1600, 0.09);
  });
  for (let t = R + 1.2; t < D.TAG; t += 0.9 + rand() * 0.9) bird(t, 0.015, rand() * 1.4 - 0.7);
  piano(D.TAG + 0.3, 62, 0.3, 4); piano(D.TAG + 0.32, 69, 0.22, 4);
  hit(D.PUNCH, 0.45); chord(D.PUNCH, [50, 54, 57, 62, 66], 0.3, 0.05, 4); ting(D.PUNCH + 0.02, hz(86), 0.1, 1.4);

  return A.finish(1.0, D.CUTS);
};
