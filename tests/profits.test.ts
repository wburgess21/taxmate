/** The /self-employed pages' figures. Run with `npm test`. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { PROFITS, profitAnswer, profitFacts, profitFaq, profitNotes } from "../lib/profits.ts";

const near = (got: number, want: number) => assert.ok(Math.abs(got - want) < 0.006, `got ${got}, want ${want}`);

test("£30,000 matches the app's fixture", () => {
  const f = profitFacts(30_000);
  near(f.total, 4_531.8); // app: SE £30k total
  near(f.keep, 30_000 - 4_531.8);
  near(f.raise, 740); // 20% tax + 6% Class 4
  assert.equal(f.poa.needed, true);
  near(f.poa.each, 2_265.9);
  near(f.poa.firstJanuary, 4_531.8 * 1.5);
  assert.equal(f.mtd?.from, 2028);
});

test("£50,270 matches the app's fixture", () => near(profitFacts(50_270).total, 9_802));

test("Monthly tax wording separates the current year from the first January payment", () => {
  for (const [profit, monthly, january] of [[30_000, "£378", "£6,798"], [17_000, "£96", "£1,728"]] as const) {
    const f = profitFacts(profit);
    assert.ok(profitAnswer(f).includes(`${monthly} a month, excluding student loan repayments and any advance payments`));
    const timing = profitNotes(f).find(({ h }) => h === "When you pay")?.p.join(" ");
    assert.ok(timing?.includes(`${january} on 31 January 2028`));
    assert.ok(timing?.includes("still covers it"));
    assert.ok(profitFacts(profit).total / 12 * 22 > profitFacts(profit).poa.firstJanuary);
    const savings = profitFaq(f).find(({ q }) => q.startsWith("How much should I set aside"))?.a;
    assert.ok(savings?.includes(`${monthly} a month`));
    assert.ok(savings?.includes(`${january} on 31 January 2028`));
  }

  const f = profitFacts(16_000);
  assert.equal(f.poa.needed, false);
  assert.match(profitNotes(f).find(({ h }) => h === "When you pay")?.p.join(" ") ?? "", /no payments on account/);
  assert.doesNotMatch(profitFaq(f).find(({ q }) => q.startsWith("How much should I set aside"))?.a ?? "", /first advance payment/);
});

test("£110,000 matches the app's fixtures and is in the trap", () => {
  const f = profitFacts(110_000);
  near(f.tax, 33_432);
  near(f.ni, 3_456.6);
  near(f.raise, 380);
  assert.equal(profitNotes(f)[0].h, "You’re in the £100,000 tax trap");
  assert.equal(f.mtd?.from, 2026);
});

test("Self-employed keep more than employees on the same amount (6% vs 8% NI)", () => {
  near(profitFacts(30_000).employee.diff, (30_000 - 12_570) * 0.02);
  assert.equal(profitFacts(12_000).employee.diff, 0);
});

test("Small profits: no tax, no payments on account", () => {
  const f = profitFacts(12_000);
  assert.equal(f.total, 0);
  assert.equal(f.poa.needed, false);
  assert.match(profitAnswer(f), /keep all of it/);
  assert.equal(profitFacts(15_000).poa.needed, false); // £486 bill
});

test("£1,000 of expenses at £40,000 saves 26%", () => near(profitFacts(40_000).expenseSaving, 260));

test("Every page has neighbours, notes and five questions", () => {
  for (const p of PROFITS) {
    const f = profitFacts(p);
    assert.ok(f.nearby.length >= 4);
    assert.ok(profitNotes(f).length >= 2);
    assert.equal(profitFaq(f).length, 5);
  }
});
