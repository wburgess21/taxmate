// "Survived": some dates are celebrated; one is survived. 16.5 s at 120 BPM.
const half = (t0, words) => words.map((text, i) => ({ kind: "word", t: t0 + i * 0.5, end: t0 + (i + 1) * 0.5, text }));
const quarter = (t0, words) => words.map((text, i) => ({ kind: "word", t: t0 + i * 0.25, end: t0 + (i + 1) * 0.25, text }));

export default {
  duration: 16.5,
  bg: [[0, "cream"], [4.5, "black"]],
  cards: [
    { kind: "line", t: 0, end: 1.5, text: "Some dates are celebrated." },
    ...half(1.5, ["Christmas.", "New Year’s Eve.", "Your birthday."]),
    { kind: "line", t: 3.0, end: 4.5, text: "Some are survived.", italic: true, muted: true },
    { kind: "word", t: 4.5, end: 6.0, text: "31 January.", size: 170 },
    ...half(6.0, ["Self Assessment.", "Receipts.", "Mileage.", "Payments on account."]),
    ...quarter(8.0, ["Allowances.", "Thresholds.", "Deadlines.", "Panic."]),
    { kind: "word", t: 9.0, end: 9.5, text: "Every." },
    { kind: "word", t: 9.5, end: 10.0, text: "Penny.", gold: true },
  ],
  music: [[0, 3.0, "calm"], [3.0, 4.5, "tension"], [4.5, 8.0, "groove"], [8.0, 10.0, "run"]],
  stings: [[4.5, "braam"]],
  silence: [10.0, 10.5],
  end: { reveal: 10.5, name: 11.4, tag: 13.6, label: null },
  tag: { lines: ["31 January.", "Now with a plan."], punch: 14.8 },
};
