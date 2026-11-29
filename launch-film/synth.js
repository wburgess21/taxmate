// Instruments for the scores, synthesised offline with Web Audio, and a WAV encoder.
export const SR = 48000;
export const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
// Chords in D minor: Dm, Bb, F, C.
export const DM = [38, 50, 57, 62, 65], BB = [34, 46, 53, 58, 62], FM = [41, 53, 57, 60, 65], CM = [36, 48, 55, 60, 64];

export function createSynth(duration) {
  const ac = new OfflineAudioContext(2, SR * duration, SR);
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

  const comp = ac.createDynamicsCompressor();
  comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.3; comp.knee.value = 8;
  comp.connect(ac.destination);
  const master = ac.createGain();
  master.connect(comp);

  // A long, dark hall.
  const ir = ac.createBuffer(2, SR * 5, SR);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c); let lp = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / SR;
      lp += (rand() * 2 - 1 - lp) * (0.5 - 0.42 * Math.min(1, t / 3));
      d[i] = lp * Math.exp(-t * 1.35) * (t < 0.012 ? t / 0.012 : 1);
    }
  }
  const verb = ac.createConvolver(); verb.buffer = ir;
  const send = ac.createGain(); send.gain.value = 0.55;
  send.connect(verb); verb.connect(master);

  const out = (node, dry = 1, wet = 0.5) => {
    const d = ac.createGain(); d.gain.value = dry; node.connect(d); d.connect(master);
    const w = ac.createGain(); w.gain.value = wet; node.connect(w); w.connect(send);
  };
  const noiseBuf = ac.createBuffer(1, SR * 2, SR);
  { const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rand() * 2 - 1; }
  const noise = (t, dur) => { const n = ac.createBufferSource(); n.buffer = noiseBuf; n.loop = true; n.start(t, rand()); n.stop(t + dur); return n; };
  const pan = (node, p) => { const s = ac.createStereoPanner(); s.pan.value = p; node.connect(s); return s; };

  const I = { ac, rand, out, noise, pan };

  // Piano: inharmonic partials with per-partial decay.
  I.piano = (t, m, vel = 0.4, dur = 5, p = 0) => {
    const f = hz(m), g = ac.createGain(), lp = ac.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = 1800 + vel * 4000;
    g.connect(lp);
    [1, 0.5, 0.3, 0.16, 0.09, 0.05, 0.03].forEach((a, i) => {
      const n = i + 1, o = ac.createOscillator(), e = ac.createGain();
      o.frequency.value = n * f * Math.sqrt(1 + 0.0004 * n * n);
      e.gain.setValueAtTime(0, t);
      e.gain.linearRampToValueAtTime(a * vel * 0.32, t + 0.004);
      e.gain.setTargetAtTime(0, t + 0.004, (dur / 3.5) / (1 + 0.6 * i) * (m < 50 ? 1.4 : 1));
      o.connect(e); e.connect(g);
      o.start(t); o.stop(t + dur * 1.6);
    });
    out(pan(lp, p), 0.7, 0.75);
  };
  I.chord = (t, ms, vel, spread = 0.09, dur = 5) => ms.forEach((m, i) => I.piano(t + i * spread, m, vel * (i === 0 ? 1.1 : 1), dur, (i / Math.max(1, ms.length - 1) - 0.5) * 0.5));

  // Pad: detuned saws through a lowpass that can open over the note.
  I.pad = (t0, t1, ms, vol, cut0 = 600, cut1 = cut0, atk = 1.8, rel = 2.5) => {
    const lp = ac.createBiquadFilter(), g = ac.createGain();
    lp.type = "lowpass"; lp.Q.value = 0.6;
    lp.frequency.setValueAtTime(cut0, t0); lp.frequency.exponentialRampToValueAtTime(cut1, t1);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + atk);
    g.gain.setValueAtTime(vol, t1); g.gain.linearRampToValueAtTime(0, t1 + rel);
    ms.forEach((m) => [-8, 0, 8].forEach((c, j) => {
      const o = ac.createOscillator(); o.type = "sawtooth"; o.frequency.value = hz(m); o.detune.value = c + (rand() - 0.5) * 3;
      pan(o, (j - 1) * 0.6).connect(lp);
      o.start(t0); o.stop(t1 + rel + 0.1);
    }));
    const n = ac.createGain(); n.gain.value = 1 / (ms.length * 3);
    lp.connect(n); n.connect(g);
    out(g, 0.8, 0.6);
  };

  // Sub hit: a falling sine and a thud of filtered noise.
  I.hit = (t, vol = 0.7, from = 95, to = 31) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + 1.1);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.setTargetAtTime(0, t + 0.01, 0.55);
    o.connect(g); o.start(t); o.stop(t + 4); out(g, 1, 0.15);
    const n = noise(t, 0.8), lp = ac.createBiquadFilter(), ng = ac.createGain();
    lp.type = "lowpass"; lp.frequency.value = 220;
    ng.gain.setValueAtTime(vol * 0.9, t); ng.gain.setTargetAtTime(0, t, 0.09);
    n.connect(lp); lp.connect(ng); out(ng, 1, 0.4);
  };

  // Brass-like swell.
  I.braam = (t, dur, vol = 0.5) => {
    const lp = ac.createBiquadFilter(), g = ac.createGain();
    lp.type = "lowpass"; lp.Q.value = 2;
    lp.frequency.setValueAtTime(110, t); lp.frequency.exponentialRampToValueAtTime(1500, t + 0.4); lp.frequency.exponentialRampToValueAtTime(220, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.07); g.gain.setTargetAtTime(0, t + dur * 0.6, dur * 0.25);
    [26, 38, 45, 50, 38].forEach((m, i) => [-12, 12].forEach((c) => {
      const o = ac.createOscillator(); o.type = "sawtooth"; o.frequency.value = hz(m) * (i === 4 ? 1.003 : 1); o.detune.value = c;
      o.connect(lp); o.start(t); o.stop(t + dur * 2);
    }));
    const n = ac.createGain(); n.gain.value = 0.12; lp.connect(n); n.connect(g); out(g, 1, 0.7);
    I.hit(t, 0.9, 70, 26);
  };

  // Bell partials: the coin's ting, and the smaller clinks.
  I.ting = (t, f, vol = 0.15, len = 1.4, p = 0) => {
    const g = ac.createGain(); g.gain.value = vol;
    [[1, 1, 1], [2.76, 0.45, 0.5], [5.4, 0.22, 0.3], [8.93, 0.1, 0.2]].forEach(([r, a, d]) => {
      const o = ac.createOscillator(), e = ac.createGain();
      o.frequency.value = f * r;
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(a, t + 0.002); e.gain.setTargetAtTime(0, t + 0.002, len * d);
      o.connect(e); e.connect(g); o.start(t); o.stop(t + len * 4);
    });
    out(pan(g, p), 0.8, 0.8);
  };

  I.pluck = (t, m, vol = 0.1, cut = 1400, decay = 0.11) => {
    const o = ac.createOscillator(), lp = ac.createBiquadFilter(), g = ac.createGain();
    o.type = "sawtooth"; o.frequency.value = hz(m);
    lp.type = "lowpass"; lp.Q.value = 3; lp.frequency.setValueAtTime(cut, t); lp.frequency.exponentialRampToValueAtTime(140, t + 0.25);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.setTargetAtTime(0, t + 0.01, decay);
    o.connect(lp); lp.connect(g); o.start(t); o.stop(t + 1); out(g, 1, 0.35);
  };

  I.tick = (t, hi, vol = 0.08) => {
    const n = noise(t, 0.08), bp = ac.createBiquadFilter(), g = ac.createGain();
    bp.type = "bandpass"; bp.frequency.value = hi ? 3400 : 2500; bp.Q.value = 6;
    g.gain.setValueAtTime(vol, t); g.gain.setTargetAtTime(0, t, 0.012);
    n.connect(bp); bp.connect(g); out(g, 1, 0.5);
  };

  I.tom = (t, vol = 0.4) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(55, t + 0.3);
    g.gain.setValueAtTime(vol, t); g.gain.setTargetAtTime(0, t, 0.14);
    o.connect(g); o.start(t); o.stop(t + 1.2); out(g, 1, 0.5);
  };

  // Drums for the social cut.
  I.kick = (t, vol = 0.8) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.11);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.003); g.gain.setTargetAtTime(0, t + 0.02, 0.12);
    o.connect(g); o.start(t); o.stop(t + 0.8); out(g, 1, 0.05);
    const n = noise(t, 0.02), hp = ac.createBiquadFilter(), ng = ac.createGain();
    hp.type = "highpass"; hp.frequency.value = 1500; ng.gain.value = vol * 0.15;
    n.connect(hp); hp.connect(ng); out(ng, 1, 0);
  };
  I.snare = (t, vol = 0.4) => {
    const n = noise(t, 0.4), bp = ac.createBiquadFilter(), g = ac.createGain();
    bp.type = "bandpass"; bp.frequency.value = 1900; bp.Q.value = 0.8;
    g.gain.setValueAtTime(vol, t); g.gain.setTargetAtTime(0, t, 0.07);
    n.connect(bp); bp.connect(g); out(g, 1, 0.45);
    const o = ac.createOscillator(), og = ac.createGain();
    o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(160, t + 0.08);
    og.gain.setValueAtTime(vol * 0.6, t); og.gain.setTargetAtTime(0, t, 0.05);
    o.connect(og); o.start(t); o.stop(t + 0.4); out(og, 1, 0.3);
  };
  I.hat = (t, vol = 0.07, open = false) => {
    const n = noise(t, open ? 0.4 : 0.08), hp = ac.createBiquadFilter(), g = ac.createGain();
    hp.type = "highpass"; hp.frequency.value = 7500;
    g.gain.setValueAtTime(vol, t); g.gain.setTargetAtTime(0, t, open ? 0.09 : 0.022);
    n.connect(hp); hp.connect(g); out(pan(g, 0.25), 1, 0.15);
  };

  I.riser = (t0, t1, vol = 0.22) => {
    const n = noise(t0, t1 - t0), bp = ac.createBiquadFilter(), g = ac.createGain();
    bp.type = "bandpass"; bp.Q.value = 1.6;
    bp.frequency.setValueAtTime(250, t0); bp.frequency.exponentialRampToValueAtTime(7000, t1);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t1);
    n.connect(bp); bp.connect(g); out(g, 1, 0.5);
    const o = ac.createOscillator(), og = ac.createGain(), lp = ac.createBiquadFilter();
    o.type = "sawtooth"; o.frequency.setValueAtTime(hz(38), t0); o.frequency.exponentialRampToValueAtTime(hz(74), t1);
    lp.type = "lowpass"; lp.frequency.setValueAtTime(400, t0); lp.frequency.exponentialRampToValueAtTime(5000, t1);
    og.gain.setValueAtTime(0.0001, t0); og.gain.exponentialRampToValueAtTime(vol * 0.35, t1);
    o.connect(lp); lp.connect(og); o.start(t0); o.stop(t1 + 0.05); out(og, 1, 0.3);
  };

  // A falling whoosh, for something dropping through frame.
  I.whoosh = (t0, t1, vol = 0.12, from = 5000, to = 400) => {
    const n = noise(t0, t1 - t0 + 0.1), bp = ac.createBiquadFilter(), g = ac.createGain();
    bp.type = "bandpass"; bp.Q.value = 1.2; bp.frequency.setValueAtTime(from, t0); bp.frequency.exponentialRampToValueAtTime(to, t1);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t1 - 0.05); g.gain.linearRampToValueAtTime(0, t1 + 0.05);
    n.connect(bp); bp.connect(g); out(g, 0.8, 0.6);
  };

  I.shimmer = (t0, t1, vol = 0.03) => {
    [86, 93, 98, 105].forEach((m, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
      o.frequency.value = hz(m);
      lfo.frequency.value = 3 + i * 1.3; lg.gain.value = vol * 0.4; lfo.connect(lg); lg.connect(g.gain);
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t1 - 0.3); g.gain.linearRampToValueAtTime(0, t1 + 0.4);
      o.connect(g); o.start(t0); o.stop(t1 + 0.5); lfo.start(t0); lfo.stop(t1 + 0.5);
      out(pan(g, (i - 1.5) * 0.4), 0.4, 1);
    });
  };

  // Silences (everything, reverb included) and the closing fade, scheduled in order at the end.
  const gates = [];
  I.gate = (t0, t1) => gates.push([t0, t1]);

  I.finish = async (fade = 1.6, cuts = []) => {
    master.gain.setValueAtTime(1, 0);
    for (const [a, b] of gates.sort((x, y) => x[0] - y[0])) {
      master.gain.setValueAtTime(1, a - 0.01); master.gain.linearRampToValueAtTime(0, a);
      master.gain.setValueAtTime(0, b - 0.02); master.gain.linearRampToValueAtTime(1, b);
    }
    master.gain.setValueAtTime(1, duration - fade);
    master.gain.linearRampToValueAtTime(0, duration - 0.05);
    const buf = await ac.startRendering();
    return encodeWav(splice([buf.getChannelData(0), buf.getChannelData(1)], cuts));
  };
  return I;
}

/** Leaves out [start, end) spans of the score, joining each side with a 40 ms equal-power crossfade. */
function splice(channels, cuts) {
  if (!cuts.length) return channels;
  const xf = Math.round(0.04 * SR), n = channels[0].length;
  const keep = [];
  let from = 0;
  for (const [a, b] of cuts) { keep.push([from, Math.round(a * SR)]); from = Math.round(b * SR); }
  keep.push([from, n]);
  // The old side plays on into the removed span while the new side fades in, so the score keeps its exact length and
  // stays in sync with the picture after each cut.
  return channels.map((src) => {
    const out = new Float32Array(keep.reduce((s, [a, b]) => s + (b - a), 0));
    let w = 0;
    keep.forEach(([a, b], k) => {
      const tail = k > 0 ? keep[k - 1][1] : 0;
      for (let i = a; i < b; i++) {
        const j = i - a;
        if (k > 0 && j < xf) {
          const u = j / xf;
          out[w++] = src[tail + j] * Math.cos((u * Math.PI) / 2) + src[i] * Math.sin((u * Math.PI) / 2);
        } else out[w++] = src[i];
      }
    });
    return out;
  });
}

// Normalise to -1 dBFS and write 16-bit PCM WAV; the renderer collects it in chunks.
function encodeWav([L, R]) {
  let peak = 0;
  for (let i = 0; i < L.length; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const k = peak > 0 ? 0.89 / peak : 1;
  const n = L.length, bytes = new Uint8Array(44 + n * 4), dv = new DataView(bytes.buffer);
  const str = (o, s) => { for (let i = 0; i < s.length; i++) bytes[o + i] = s.charCodeAt(i); };
  str(0, "RIFF"); dv.setUint32(4, 36 + n * 4, true); str(8, "WAVE"); str(12, "fmt ");
  dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 2, true); dv.setUint32(24, SR, true);
  dv.setUint32(28, SR * 4, true); dv.setUint16(32, 4, true); dv.setUint16(34, 16, true); str(36, "data"); dv.setUint32(40, n * 4, true);
  for (let i = 0; i < n; i++) {
    dv.setInt16(44 + i * 4, Math.max(-1, Math.min(1, L[i] * k)) * 32767, true);
    dv.setInt16(46 + i * 4, Math.max(-1, Math.min(1, R[i] * k)) * 32767, true);
  }
  window.__wav = bytes;
  return Math.ceil(bytes.length / (3 << 20));
}

window.scoreChunk = (i) => {
  const part = window.__wav.subarray(i * (3 << 20), (i + 1) * (3 << 20));
  let s = "";
  for (let j = 0; j < part.length; j += 0x8000) s += String.fromCharCode.apply(null, part.subarray(j, j + 0x8000));
  return btoa(s);
};
