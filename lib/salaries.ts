/**
 * The /salary pages: one page per common salary, answering "£45,000 after tax" with real figures from lib/taxRules.ts.
 * Pure functions, so the page, its metadata, llms.txt and the tests all read the same numbers.
 */
import { RULES, gbp, pct, takeHomePay } from "./taxRules.ts";

/** £10,000 to £100,000 in £1,000 steps, then £105,000 to £200,000 in £5,000 steps. */
export const SALARIES: number[] = [
  ...Array.from({ length: 91 }, (_, i) => 10_000 + i * 1_000),
  ...Array.from({ length: 20 }, (_, i) => 105_000 + i * 5_000),
];

/** A standard full-time year: 37.5 hours a week, 52 weeks, 260 working days. */
export const HOURS_A_YEAR = 37.5 * 52;
export const DAYS_A_YEAR = 260;

export const isSalary = (n: number) => SALARIES.includes(n);
export const salaryPath = (n: number) => `/salary/${n}`;
/** "£45,000", or "£45k" when space is short. */
export const salaryLabel = (n: number) => gbp(n);
export const salaryShort = (n: number) => `£${n / 1000}k`;

const HIGHER_FROM = RULES.personalAllowance + RULES.bands.rUK[0][0]; // £50,270
const ADDITIONAL_FROM = RULES.bands.rUK[1][0]; // £125,140

export type SalaryFacts = ReturnType<typeof salaryFacts>;

/** Everything a salary page shows, for England, Wales and Northern Ireland unless it says Scotland. */
export function salaryFacts(salary: number) {
  const r = takeHomePay({ salary, region: "rUK" });
  const scot = takeHomePay({ salary, region: "scotland" });
  const raise = takeHomePay({ salary: salary + 1_000, region: "rUK" }).keep - r.keep;
  const pension5 = takeHomePay({ salary, region: "rUK", pensionPct: 5 });
  const deducted = r.tax + r.ni;
  const employerNI = Math.max(0, salary - RULES.employerNI.secondaryThreshold) * RULES.employerNI.rate;
  const loans = (["plan1", "plan2", "plan4", "plan5", "postgrad"] as const).map((plan) => ({
    plan,
    label: RULES.studentLoans[plan].label,
    yearly: takeHomePay({ salary, region: "rUK", plans: [plan] }).loan,
  }));
  const childBenefitShare = Math.min(1, Math.max(0, salary - RULES.childBenefitCharge.from) / (RULES.childBenefitCharge.to - RULES.childBenefitCharge.from));
  const i = SALARIES.indexOf(salary);
  return {
    salary,
    keep: r.keep,
    tax: r.tax,
    ni: r.ni,
    deducted,
    effective: salary ? deducted / salary : 0,
    allowance: r.allowance,
    bands: r.bands,
    /** Income Tax plus employee NI on the next pound. */
    marginal: salary ? 1 - raise / 1_000 : 0,
    raise,
    scotland: { keep: scot.keep, tax: scot.tax, diff: scot.keep - r.keep },
    pension5: { paid: pension5.pension, keep: pension5.keep, cost: r.keep - pension5.keep },
    employerNI,
    employerCost: salary + employerNI,
    loans,
    childBenefitShare,
    hourlyGross: salary / HOURS_A_YEAR,
    hourlyKeep: r.keep / HOURS_A_YEAR,
    prev: i > 0 ? SALARIES[i - 1] : null,
    next: i >= 0 && i < SALARIES.length - 1 ? SALARIES[i + 1] : null,
    nearby: SALARIES.slice(Math.max(0, i - 4), i + 5).filter((s) => s !== salary),
  };
}

const money = (n: number) => gbp(n, n % 1 !== 0);

/** The one-sentence answer, used as the lede, the meta description and in llms.txt. */
export function salaryAnswer(f: SalaryFacts) {
  return `On a ${gbp(f.salary)} salary in England, Wales or Northern Ireland you take home ${money(f.keep)} a year in ${RULES.taxYear}: ${gbp(f.keep / 12)} a month, or ${gbp(f.keep / 52)} a week, after ${money(f.tax)} Income Tax and ${money(f.ni)} National Insurance.`;
}

/** Plain-English notes for where this salary sits, written from the figures. */
export function salaryNotes(f: SalaryFacts): { h: string; p: string[] }[] {
  const s = f.salary;
  const notes: { h: string; p: string[] }[] = [];

  if (s <= RULES.personalAllowance) {
    notes.push({ h: "No Income Tax or National Insurance", p: [`${gbp(s)} is within the ${gbp(RULES.personalAllowance)} Personal Allowance and below the ${gbp(RULES.employeeNI.primaryThreshold)} National Insurance threshold, so with a standard tax code you keep all of it.`] });
  } else if (s <= HIGHER_FROM) {
    notes.push({
      h: "You’re a basic rate taxpayer",
      p: [
        `The first ${gbp(RULES.personalAllowance)} is tax-free. The remaining ${gbp(s - RULES.personalAllowance)} is taxed at 20%, and National Insurance is 8% of pay over ${gbp(RULES.employeeNI.primaryThreshold)}.`,
        s < HIGHER_FROM ? `You’re ${gbp(HIGHER_FROM - s)} below the point where 40% tax starts (${gbp(HIGHER_FROM)}).` : `This is exactly where 40% tax starts, so a pay rise from here is taxed at the higher rate.`,
      ],
    });
  } else if (s <= RULES.allowanceTaperFrom) {
    notes.push({
      h: "Part of your pay is taxed at 40%",
      p: [
        `${gbp(s - HIGHER_FROM)} of your salary is above ${gbp(HIGHER_FROM)}, so it’s taxed at 40% rather than 20%. National Insurance drops to 2% on that part.`,
        `Paying ${gbp(s - HIGHER_FROM)} more into a workplace pension would bring all your taxable pay back into the basic rate band, and each £1 of it would cost you about 60p of take-home pay.`,
      ],
    });
  } else if (s < ADDITIONAL_FROM) {
    notes.push({
      h: "You’re in the £100,000 tax trap",
      p: [
        `Your Personal Allowance falls by £1 for every £2 over ${gbp(RULES.allowanceTaperFrom)}, so at ${gbp(s)} it’s ${gbp(f.allowance)} instead of ${gbp(RULES.personalAllowance)}.`,
        `That makes the tax on your next £1 of pay 60%, plus 2% National Insurance: you keep ${gbp(f.raise)} of a £1,000 rise. Paying ${gbp(s - RULES.allowanceTaperFrom)} more into a pension would win the whole allowance back.`,
      ],
    });
  } else {
    notes.push({
      h: "No Personal Allowance at this salary",
      p: [
        `Above ${gbp(ADDITIONAL_FROM)} the Personal Allowance is gone, so every pound is taxable. ${gbp(s - ADDITIONAL_FROM)} of your pay is taxed at the 45% additional rate.`,
      ],
    });
  }

  if (f.childBenefitShare > 0) {
    notes.push({
      h: "Child Benefit",
      p: [
        f.childBenefitShare >= 1
          ? `If you or your partner get Child Benefit, at ${gbp(s)} the High Income Child Benefit Charge takes all of it back, unless pension contributions bring your adjusted net income under ${gbp(RULES.childBenefitCharge.to)}.`
          : `If you or your partner get Child Benefit, the High Income Child Benefit Charge takes back ${pct(f.childBenefitShare)} of it at ${gbp(s)} (1% for every £200 over ${gbp(RULES.childBenefitCharge.from)}). Pension contributions lower the income it’s measured on.`,
      ],
    });
  }
  return notes;
}

/** Questions people ask about this salary, answered with its figures (also published as FAQPage data). */
export function salaryFaq(f: SalaryFacts) {
  const s = gbp(f.salary);
  return [
    { q: `How much is ${s} a month after tax?`, a: `${gbp(f.keep / 12)} a month in England, Wales and Northern Ireland, with no pension or student loan, in ${RULES.taxYear}. In Scotland it’s ${gbp(f.scotland.keep / 12)} a month.` },
    { q: `How much tax do I pay on ${s}?`, a: `${money(f.tax)} Income Tax and ${money(f.ni)} employee National Insurance a year: ${money(f.deducted)} in all, or ${pct(f.effective, 1)} of your salary.` },
    { q: `What is ${s} a year an hour?`, a: `About ${gbp(f.hourlyGross, true)} an hour before tax, and ${gbp(f.hourlyKeep, true)} after, on a 37.5-hour week over 52 weeks.` },
    { q: `How much of a £1,000 pay rise would I keep on ${s}?`, a: `${gbp(f.raise)}. The rest goes in Income Tax and National Insurance, a combined rate of ${pct(f.marginal)} on your next pound.` },
    { q: `Is take-home pay on ${s} different in Scotland?`, a: f.scotland.diff === 0 ? `No. At ${s} take-home pay is the same in Scotland.` : `Yes. In Scotland you’d take home ${money(f.scotland.keep)} a year, ${gbp(Math.abs(f.scotland.diff))} ${f.scotland.diff > 0 ? "more" : "less"} than in the rest of the UK, because Scotland sets its own Income Tax bands. National Insurance is the same.` },
  ];
}
