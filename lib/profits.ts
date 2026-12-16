/**
 * The /self-employed pages: one page per self-employed profit, answering "£40,000 profit after tax" and "how much
 * should I set aside" with real figures from lib/taxRules.ts. Pure functions, shared by the page, its metadata,
 * llms.txt and the tests.
 */
import { RULES, expenseSaving, gbp, mtdThreshold, paymentsOnAccount, pct, pensionRelief, selfEmployedTax, studentLoan, takeHomePay } from "./taxRules.ts";
import { SALARIES } from "./salaries.ts";

/** The same amounts as the salary pages, so each profit page can point at the matching salary page. */
export const PROFITS = SALARIES;

export const isProfit = (n: number) => PROFITS.includes(n);
export const profitPath = (n: number) => `/self-employed/${n}`;

const HIGHER_FROM = RULES.personalAllowance + RULES.bands.rUK[0][0]; // £50,270
const ADDITIONAL_FROM = RULES.bands.rUK[1][0]; // £125,140

/** The 31 January the tax year's return and bill are due, and the 31 July after it. */
export const BILL_DUE = { january: `31 January ${RULES.startYear + 2}`, july: `31 July ${RULES.startYear + 2}` };

export type ProfitFacts = ReturnType<typeof profitFacts>;

/** Everything a profit page shows, for a sole trader with no other income, in England, Wales and Northern Ireland. */
export function profitFacts(profit: number) {
  const r = selfEmployedTax(profit, "rUK");
  const scot = selfEmployedTax(profit, "scotland");
  const employee = takeHomePay({ salary: profit, region: "rUK" });
  const raise = selfEmployedTax(profit + 1_000, "rUK").keep - r.keep;
  const poa = paymentsOnAccount(r.total);
  const pension = pensionRelief(profit, 1_000, "rUK");
  const loans = (["plan1", "plan2", "plan4", "plan5", "postgrad"] as const).map((plan) => ({
    plan,
    label: RULES.studentLoans[plan].label,
    yearly: studentLoan(profit, [plan]),
  }));
  const i = PROFITS.indexOf(profit);
  return {
    profit,
    keep: r.keep,
    tax: r.tax,
    ni: r.ni,
    total: r.total,
    effective: profit ? r.total / profit : 0,
    allowance: r.allowance,
    bands: r.bands,
    marginal: profit ? 1 - raise / 1_000 : 0,
    raise,
    /** Tax saved by £1,000 of allowable business expenses. */
    expenseSaving: expenseSaving(profit, 1_000, "rUK").saving,
    scotland: { keep: scot.keep, total: scot.total, diff: scot.keep - r.keep },
    employee: { keep: employee.keep, diff: r.keep - employee.keep },
    /** Payments on account for the following year: each is half this year's bill. */
    poa: { needed: poa.needed, each: poa.each, firstJanuary: r.total + poa.each },
    /** £1,000 paid into a personal pension: the provider adds basic rate relief, and any higher rate relief is claimed back. */
    pension: { gross: pension.gross, relief: pension.totalRelief, cost: pension.realCost },
    mtd: mtdThreshold(profit),
    loans,
    childBenefitShare: Math.min(1, Math.max(0, profit - RULES.childBenefitCharge.from) / (RULES.childBenefitCharge.to - RULES.childBenefitCharge.from)),
    prev: i > 0 ? PROFITS[i - 1] : null,
    next: i >= 0 && i < PROFITS.length - 1 ? PROFITS[i + 1] : null,
    nearby: PROFITS.slice(Math.max(0, i - 4), i + 5).filter((p) => p !== profit),
  };
}

const money = (n: number) => gbp(n, n % 1 !== 0);

/** The short answer, used as the lede, the meta description and in llms.txt. */
export function profitAnswer(f: ProfitFacts) {
  if (f.total === 0) return `With ${gbp(f.profit)} of self-employed profit in ${RULES.taxYear} you pay no Income Tax or Class 4 National Insurance, so you keep all of it. You still need to register for Self Assessment if your turnover is over ${gbp(RULES.tradingAllowance)}.`;
  return `With ${gbp(f.profit)} of self-employed profit in England, Wales or Northern Ireland you keep ${money(f.keep)} in ${RULES.taxYear}, after ${money(f.tax)} Income Tax and ${money(f.ni)} Class 4 National Insurance. Those two costs average ${gbp(f.total / 12)} a month, excluding student loan repayments and any advance payments for next year.`;
}

/** Plain-English notes for where this profit sits, written from the figures. */
export function profitNotes(f: ProfitFacts): { h: string; p: string[] }[] {
  const p = f.profit;
  const notes: { h: string; p: string[] }[] = [];

  if (p <= RULES.personalAllowance) {
    notes.push({ h: "No tax to pay", p: [`${gbp(p)} is within the ${gbp(RULES.personalAllowance)} Personal Allowance and below the ${gbp(RULES.class4NI.lowerProfitsLimit)} point where Class 4 National Insurance starts. If your turnover is over ${gbp(RULES.tradingAllowance)}, you still need to register and file a Self Assessment return.`] });
  } else if (p <= HIGHER_FROM) {
    notes.push({
      h: "You’re a basic rate taxpayer",
      p: [
        `The first ${gbp(RULES.personalAllowance)} is tax-free. The remaining ${gbp(p - RULES.personalAllowance)} is taxed at 20%, and Class 4 National Insurance is 6% of profit over ${gbp(RULES.class4NI.lowerProfitsLimit)}.`,
        p < HIGHER_FROM ? `You’re ${gbp(HIGHER_FROM - p)} below the point where 40% tax starts (${gbp(HIGHER_FROM)}).` : `This is exactly where 40% tax starts, so more profit from here is taxed at the higher rate.`,
      ],
    });
  } else if (p <= RULES.allowanceTaperFrom) {
    notes.push({
      h: "Part of your profit is taxed at 40%",
      p: [
        `${gbp(p - HIGHER_FROM)} of your profit is above ${gbp(HIGHER_FROM)}, so it’s taxed at 40% rather than 20%. Class 4 National Insurance drops to 2% on that part.`,
        `Paying ${gbp(p - HIGHER_FROM)} (gross) into a personal pension would bring all your taxable profit back into the basic rate band. Your provider adds 20% and you claim the other 20% on your return, so each £1 in your pension costs you 60p.`,
      ],
    });
  } else if (p < ADDITIONAL_FROM) {
    notes.push({
      h: "You’re in the £100,000 tax trap",
      p: [
        `Your Personal Allowance falls by £1 for every £2 over ${gbp(RULES.allowanceTaperFrom)}, so at ${gbp(p)} it’s ${gbp(f.allowance)} instead of ${gbp(RULES.personalAllowance)}.`,
        `That makes the tax on your next £1 of profit 60%, plus 2% Class 4: you keep ${gbp(f.raise)} of another £1,000. Paying ${gbp(p - RULES.allowanceTaperFrom)} (gross) into a pension would win the whole allowance back.`,
      ],
    });
  } else {
    notes.push({ h: "No Personal Allowance at this profit", p: [`Above ${gbp(ADDITIONAL_FROM)} the Personal Allowance is gone, so every pound is taxable. ${gbp(p - ADDITIONAL_FROM)} of your profit is taxed at the 45% additional rate.`] });
  }

  if (f.total > 0) {
    notes.push({
      h: "When you pay",
      p: f.poa.needed
        ? [
            `The ${RULES.taxYear} bill is due by ${BILL_DUE.january}. Because it’s over ${gbp(RULES.paymentsOnAccount.minimumBill)}, HMRC also asks for payments on account towards the next year: two of ${gbp(f.poa.each)}, each half this year’s bill.`,
            `If you haven’t already made payments on account for ${RULES.taxYear}, that means paying ${gbp(f.poa.firstJanuary)} on ${BILL_DUE.january} (the bill plus the first advance payment), then ${gbp(f.poa.each)} on ${BILL_DUE.july}. Saving ${gbp(f.total / 12)} a month from 6 April ${RULES.startYear} still covers it: by ${BILL_DUE.january} that’s 22 months, about ${gbp(Math.round(f.total / 12) * 22)}, more than the ${gbp(f.poa.firstJanuary)} due. Keep saving the same amount and it keeps pace with each year’s bill and advance payments.`,
          ]
        : [`The ${RULES.taxYear} bill of ${money(f.total)} is due in one payment by ${BILL_DUE.january}. It’s under ${gbp(RULES.paymentsOnAccount.minimumBill)}, so there are no payments on account.`],
    });
  }

  notes.push({
    h: "Making Tax Digital",
    p: [
      f.mtd
        ? `Your turnover is at least your ${gbp(p)} profit, which is over ${gbp(f.mtd.over)}. If your ${f.mtd.basedOn} return showed the same, you’ll need to keep digital records and send quarterly updates from 6 April ${f.mtd.from}${f.mtd.from === RULES.startYear ? " (it has already started)" : ""}.`
        : `Making Tax Digital for Income Tax is based on turnover, not profit. It reaches sole traders with turnover over ${gbp(RULES.mtd[RULES.mtd.length - 1].over)} from 6 April ${RULES.mtd[RULES.mtd.length - 1].from}, so check your turnover before your expenses.`,
    ],
  });

  if (f.childBenefitShare > 0) {
    notes.push({
      h: "Child Benefit",
      p: [
        f.childBenefitShare >= 1
          ? `If you or your partner get Child Benefit, at ${gbp(p)} the High Income Child Benefit Charge takes all of it back, unless pension contributions bring your adjusted net income under ${gbp(RULES.childBenefitCharge.to)}.`
          : `If you or your partner get Child Benefit, the High Income Child Benefit Charge takes back ${pct(f.childBenefitShare)} of it at ${gbp(p)} (1% for every £200 over ${gbp(RULES.childBenefitCharge.from)}). Pension contributions lower the income it’s measured on.`,
      ],
    });
  }
  return notes;
}

/** Questions people ask about this profit, answered with its figures (also published as FAQPage data). */
export function profitFaq(f: ProfitFacts) {
  const p = gbp(f.profit);
  return [
    { q: `How much tax do I pay on ${p} self-employed profit?`, a: f.total ? `${money(f.tax)} Income Tax and ${money(f.ni)} Class 4 National Insurance in ${RULES.taxYear}: ${money(f.total)} in all, or ${pct(f.effective, 1)} of your profit, in England, Wales and Northern Ireland. In Scotland it’s ${money(f.scotland.total)}.` : `None. ${p} is within the Personal Allowance and below the Class 4 threshold.` },
    { q: `How much should I set aside for tax on ${p} profit?`, a: f.total ? `About ${gbp(f.total / 12)} a month, or ${pct(f.effective, 1)} of your profit, for ${RULES.taxYear} Income Tax and Class 4 NI only. This excludes student loan repayments.${f.poa.needed ? ` If you haven’t already made payments on account for ${RULES.taxYear}, the first advance payment towards next year brings the January total to ${gbp(f.poa.firstJanuary)} on ${BILL_DUE.january}, before any student loan repayment.` : ""}` : "Nothing for Income Tax or Class 4, but keep records and file your return if your turnover is over £1,000." },
    { q: `Do I keep more self-employed or employed on ${p}?`, a: f.employee.diff === 0 ? `The same: at ${p} neither pays tax or National Insurance.` : `Self-employed, by ${gbp(Math.abs(f.employee.diff))} a year, because Class 4 National Insurance (6%) is lower than employee National Insurance (8%). An employee on ${p} takes home ${money(f.employee.keep)}; you keep ${money(f.keep)}, but you have no holiday pay, sick pay or employer pension.` },
    { q: `Will I make payments on account on ${p} profit?`, a: f.poa.needed ? `Yes. Your bill is over ${gbp(RULES.paymentsOnAccount.minimumBill)}, so HMRC asks for two payments on account of ${gbp(f.poa.each)} each, due ${BILL_DUE.january} and ${BILL_DUE.july}.` : `No. Your bill is under ${gbp(RULES.paymentsOnAccount.minimumBill)}, so you pay it in one go by ${BILL_DUE.january}.` },
    { q: `How much do business expenses save on ${p} profit?`, a: f.expenseSaving ? `Every £1,000 of allowable expenses saves you ${gbp(f.expenseSaving)} in Income Tax and Class 4 National Insurance, so it really costs you ${gbp(1_000 - f.expenseSaving)}.` : `At ${p} you pay no tax, so expenses don’t save any. Recording them still matters if your profit changes.` },
  ];
}
