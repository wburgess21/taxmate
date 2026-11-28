// "Trailer": a blockbuster trailer for filing your tax return. 17.5 s at 120 BPM.
const quarter = (t0, words) => words.map((text, i) => ({ kind: "word", t: t0 + i * 0.25, end: t0 + (i + 1) * 0.25, text }));

export default {
  duration: 17.5,
  bg: [[0, "black"], [4.0, "cream"], [5.5, "black"]],
  flashes: [4.0],
  cards: [
    { kind: "word", t: 0.0, end: 1.0, text: "This January," },
    { kind: "word", t: 1.0, end: 2.0, text: "one taxpayer" },
    { kind: "word", t: 2.0, end: 2.5, text: "will face" },
    { kind: "word", t: 2.5, end: 4.0, text: "the unthinkable." },
    { kind: "word", t: 4.0, end: 5.5, text: "Their own receipts." },
    { kind: "box", t: 5.5, end: 8.5, label: "Rated", text: "20%", body: "Contains scenes of mild arithmetic, strong deadlines and one shoebox of receipts." },
    { kind: "word", t: 8.5, end: 9.0, text: "Allowances." },
    { kind: "word", t: 9.0, end: 9.5, text: "Thresholds." },
    ...quarter(9.5, ["Deadlines.", "Receipts."]),
    { kind: "word", t: 10.0, end: 10.5, text: "Every." },
    { kind: "word", t: 10.5, end: 11.0, text: "Penny.", gold: true },
  ],
  music: [[0, 4.0, "tension"], [5.5, 8.5, "tension"], [8.5, 11.0, "run"]],
  stings: [[0, "braam"], [4.0, "bonk"]],
  silence: [11.0, 11.5],
  end: { reveal: 11.5, name: 12.4, tag: 14.6, label: "Introducing", small: "No taxpayers were harmed in the making of this app." },
  tag: { lines: ["Based on a true story.", "Yours."], punch: 15.8 },
};
