/** The /salary pages' figures. Run with `npm test`. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { SALARIES, salaryAnswer, salaryFacts, salaryFaq, salaryNotes } from "../lib/salaries.ts";

const near = (got: number, want: number) => assert.ok(Math.abs(got - want) < 0.006, `got ${got}, want ${want}`);

test("£10k to £200k, no gaps or repeats", () => {
  assert.equal(SALARIES[0], 10_000);
  assert.equal(SALARIES.at(-1), 200_000);
  assert.equal(new Set(SALARIES).size, SALARIES.length);
  assert.ok(SALARIES.every((s, i) => i === 0 || s > SALARIES[i - 1]));
});

test("£45,000 matches the approved figures", () => {
  const f = salaryFacts(45_000);
  near(f.keep, 35_919.6);
  near(f.tax, 6_486);
  near(f.ni, 2_594.4);
  near(f.raise, 720); // 20% tax + 8% NI
  assert.match(salaryAnswer(f), /£35,919\.60 a year/);
});

test("Below the allowance, nothing is deducted", () => {
  const f = salaryFacts(12_000);
  assert.equal(f.deducted, 0);
  assert.equal(salaryNotes(f)[0].h, "No Income Tax or National Insurance");
});

test("£110,000 is in the 60% trap", () => {
  const f = salaryFacts(110_000);
  assert.equal(f.allowance, 7_570);
  near(f.raise, 380); // 60% tax + 2% NI
  assert.equal(salaryNotes(f)[0].h, "You’re in the £100,000 tax trap");
});

test("Child Benefit charge share", () => {
  near(salaryFacts(70_000).childBenefitShare, 0.5);
  assert.equal(salaryFacts(90_000).childBenefitShare, 1);
  assert.equal(salaryFacts(60_000).childBenefitShare, 0);
});

test("Every page has neighbours, notes and five questions", () => {
  for (const s of SALARIES) {
    const f = salaryFacts(s);
    assert.ok(f.nearby.length >= 4);
    assert.ok(salaryNotes(f).length >= 1);
    assert.equal(salaryFaq(f).length, 5);
  }
});
