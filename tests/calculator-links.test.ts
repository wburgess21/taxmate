import assert from "node:assert/strict";
import test from "node:test";
import { calculatorShareLink, calculatorTelemetryUrl, readCalculatorLink } from "../lib/calculatorLinks.ts";

const page = "https://www.taxmate-app.com/calculators/combined-income";
const defaults = { salary: 32000, profit: 12000, region: "rUK" };

test("default sharing strips both legacy queries and opt-in fragments", () => {
  assert.equal(calculatorShareLink(page + "?salary=43219&utm_source=ad#figures=profit=8765"), page);
});

test("legacy links still prefill and remove only recognized keys", () => {
  const loaded = readCalculatorLink(page + "?salary=43219&profit=8765&utm_source=ad#faq", defaults);
  assert.deepEqual(loaded.values, { ...defaults, salary: 43219, profit: 8765 });
  assert.equal(loaded.cleanHref, page + "?utm_source=ad#faq");
});

test("opt-in links round-trip through a client-only fragment, then clean the address", () => {
  const figures = { salary: 43219, profit: 8765, region: "rUK" };
  const link = new URL(calculatorShareLink(page + "?utm_source=ad#faq", figures));
  assert.equal(link.search, "");
  assert.match(link.hash, /^#figures=/);
  assert.deepEqual(readCalculatorLink(link.href, defaults), { values: figures, cleanHref: page });
});

test("blank and zero MTD inputs remain distinct and multi-select inputs round-trip", () => {
  const amountPage = "https://www.taxmate-app.com/calculators/making-tax-digital";
  const blankYear = { income2024: "", income2025: "", loans: [] as string[] };
  const chosen = { income2024: "0", income2025: "", loans: ["plan1", "plan2"] };
  assert.deepEqual(readCalculatorLink(calculatorShareLink(amountPage, chosen), blankYear).values, chosen);
  assert.deepEqual(readCalculatorLink(amountPage + "?income2024=0&income2025=", blankYear).values, { ...blankYear, income2024: "0" });
});

test("ordinary visit keeps exact URL and ignores unrelated parameters", () => {
  const href = page + "?utm_term=a%20b#faq";
  assert.deepEqual(readCalculatorLink(href, defaults), { values: defaults, cleanHref: href });
});

test("telemetry strips both forms of figure URLs only on calculator pages", () => {
  assert.equal(calculatorTelemetryUrl(page + "?salary=43219#figures=profit=8765"), page);
  assert.equal(calculatorTelemetryUrl("/calculators/take-home-pay?salary=43219#faq"), "/calculators/take-home-pay");
  assert.equal(calculatorTelemetryUrl("https://www.taxmate-app.com/salary/45000?utm_source=ad"), "https://www.taxmate-app.com/salary/45000?utm_source=ad");
});
