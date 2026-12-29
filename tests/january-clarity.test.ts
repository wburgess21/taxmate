import { test } from "node:test";
import assert from "node:assert/strict";
import { ALL_KEY_DATES, datesFrom } from "../lib/keyDates.ts";
import { paymentsOnAccount } from "../lib/taxRules.ts";

test("£900 qualifying tax alone stays below the advance payment threshold", () => {
  assert.equal(paymentsOnAccount(900, 0).each, 0);
  assert.equal(paymentsOnAccount(1200, 0).each, 600);
});

test("key dates remain statutory dates, with conditional payment and tax-code copy", () => {
  const jan = datesFrom(new Date(2026, 11, 29), 2).find(d => d.slug === "self-assessment-deadline")!;
  assert.equal(jan.at.getFullYear(), 2027);
  assert.equal(jan.at.getMonth(), 0);
  assert.equal(jan.at.getDate(), 31);
  assert.match(jan.detail, /if due/);
  const july = ALL_KEY_DATES.find(d => d.slug === "second-payment-on-account")!;
  assert.equal(july.day, 31);
  assert.match(july.detail, /if due/);
  const code = ALL_KEY_DATES.find(d => d.slug === "code-out")!;
  assert.equal(code.month, 12);
  assert.equal(code.day, 30);
  assert.match(code.detail, /eligibility conditions/);
});
