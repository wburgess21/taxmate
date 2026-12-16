/**
 * 2026/27 UK tax rules used by the website's calculators and reference pages, mirroring the app's TaxRules.swift.
 * Every figure lives here so the yearly update is one file: check each against GOV.UK when the tax year changes.
 */

export type Region = "rUK" | "scotland";
export type StudentLoanPlan = "plan1" | "plan2" | "plan4" | "plan5" | "postgrad";

export const RULES = {
  taxYear: "2026/27",
  /** When these figures were last checked against GOV.UK and the app (YYYY-MM-DD). Shown on /tax-rates. */
  checked: "2026-11-04",
  /** 6 April of the year the tax year starts. */
  startYear: 2026,

  personalAllowance: 12_570,
  /** The allowance falls by £1 for every £2 of adjusted net income over this. */
  allowanceTaperFrom: 100_000,

  /** (upper limit of taxable income, rate, band name). */
  bands: {
    rUK: [
      [37_700, 0.2, "Basic rate"],
      [125_140, 0.4, "Higher rate"],
      [Infinity, 0.45, "Additional rate"],
    ],
    scotland: [
      [3_967, 0.19, "Starter rate"],
      [16_956, 0.2, "Basic rate"],
      [31_092, 0.21, "Intermediate rate"],
      [62_430, 0.42, "Higher rate"],
      [125_140, 0.45, "Advanced rate"],
      [Infinity, 0.48, "Top rate"],
    ],
  } satisfies Record<Region, [number, number, string][]>,

  /** Class 1 employee National Insurance. */
  employeeNI: { primaryThreshold: 12_570, upperEarningsLimit: 50_270, main: 0.08, upper: 0.02 },
  /** Class 4 self-employed National Insurance. Class 2 is voluntary since April 2024. */
  class4NI: { lowerProfitsLimit: 12_570, upperProfitsLimit: 50_270, main: 0.06, upper: 0.02 },
  /** Class 4 main-rate annual maximum, less main-rate Class 1 already paid (SSCR 2001 reg 100; app: SharedIncomeRules). */
  class4MainMaximum: 2_262,
  /** Employer (secondary Class 1) National Insurance. */
  employerNI: { secondaryThreshold: 5_000, rate: 0.15, employmentAllowance: 10_500 },

  studentLoans: {
    plan1: { label: "Plan 1", threshold: 26_900, rate: 0.09 },
    plan2: { label: "Plan 2", threshold: 29_385, rate: 0.09 },
    plan4: { label: "Plan 4 (Scotland)", threshold: 33_795, rate: 0.09 },
    plan5: { label: "Plan 5", threshold: 25_000, rate: 0.09 },
    postgrad: { label: "Postgraduate loan", threshold: 21_000, rate: 0.06 },
  } satisfies Record<StudentLoanPlan, { label: string; threshold: number; rate: number }>,

  dividends: { allowance: 500, basic: 0.1075, higher: 0.3575, additional: 0.3935 },
  savings: { startingRate: 5_000, allowanceBasic: 1_000, allowanceHigher: 500 },
  capitalGains: { annualExempt: 3_000, basic: 0.18, higher: 0.24 },
  /** Gross personal contributions get relief up to relevant earnings, or `minimumRelief` if that's more. Over `taperFrom` threshold income the annual allowance may be tapered. */
  pensions: { annualAllowance: 60_000, basicRelief: 0.2, minimumRelief: 3_600, taperFrom: 200_000 },
  marriageAllowance: 1_260,
  tradingAllowance: 1_000,
  propertyAllowance: 1_000,
  childBenefitCharge: { from: 60_000, to: 80_000 },
  isaAllowance: 20_000,

  vat: { standard: 0.2, reduced: 0.05, registration: 90_000, deregistration: 88_000 },

  /** Approved mileage rates, pounds per business mile. Cars and vans rose from 45p to 55p on 6 April 2026. */
  mileage: { carFirst10k: 0.55, carAfter: 0.25, motorcycle: 0.24, bicycle: 0.2, passenger: 0.05 },

  /** Simplified expenses for working from home (self-employed): hours a month → flat amount a month. */
  homeOffice: [
    [25, 10],
    [51, 18],
    [101, 26],
  ] as [minHours: number, monthly: number][],

  paymentsOnAccount: { minimumBill: 1_000, collectedAtSourceShare: 0.8 },

  /** Making Tax Digital for Income Tax: qualifying income over the threshold → required from 6 April of that year. */
  mtd: [
    { from: 2026, over: 50_000, basedOn: "2024/25" },
    { from: 2027, over: 30_000, basedOn: "2025/26" },
    { from: 2028, over: 20_000, basedOn: "2026/27" },
  ],

  corporationTax: { small: 0.19, main: 0.25, smallProfitsLimit: 50_000, mainRateFrom: 250_000 },
} as const;

/** The personal allowance after the taper for incomes over £100,000. */
export function personalAllowance(adjustedNetIncome: number) {
  return Math.max(0, RULES.personalAllowance - Math.max(0, adjustedNetIncome - RULES.allowanceTaperFrom) / 2);
}

export type TaxBand = { name: string; rate: number; amount: number; tax: number };

/**
 * Income Tax on non-savings income. `bandExtension` is a gross relief-at-source pension contribution (or Gift Aid):
 * it widens the bands from the basic rate up and lowers adjusted net income, as HMRC does.
 */
export function incomeTax(income: number, region: Region, bandExtension = 0) {
  const r = taxByBand(income, region, bandExtension);
  return { ...r, marginal: marginalRate(income, region, bandExtension) };
}

/** The Income Tax rate on the next pound, including the 60% effect of the allowance taper. */
export function marginalRate(income: number, region: Region, bandExtension = 0) {
  const a = taxByBand(income, region, bandExtension).tax, b = taxByBand(income + 100, region, bandExtension).tax;
  return Math.round(((b - a) / 100) * 1000) / 1000;
}

function taxByBand(income: number, region: Region, ext: number) {
  const allowance = personalAllowance(income - ext);
  const taxable = Math.max(0, income - allowance);
  const bands: TaxBand[] = [];
  let tax = 0, lower = 0;
  RULES.bands[region].forEach(([upper, rate, name], i) => {
    // Scotland's starter band isn't widened; everything from the basic rate up is.
    const top = upper + (upper === Infinity || (region === "scotland" && i === 0) ? 0 : ext);
    const amount = Math.max(0, Math.min(taxable, top) - lower);
    if (amount > 0) bands.push({ name, rate, amount, tax: amount * rate });
    tax += amount * rate;
    lower = top;
  });
  return { tax, allowance, taxable, bands };
}

export function employeeNI(pay: number) {
  const { primaryThreshold: pt, upperEarningsLimit: uel, main, upper } = RULES.employeeNI;
  return Math.max(0, Math.min(pay, uel) - pt) * main + Math.max(0, pay - uel) * upper;
}

export function class4NI(profit: number) {
  const { lowerProfitsLimit: lpl, upperProfitsLimit: upl, main, upper } = RULES.class4NI;
  return Math.max(0, Math.min(profit, upl) - lpl) * main + Math.max(0, profit - upl) * upper;
}

/**
 * Student loan repayments. With more than one undergraduate plan you repay once, from the lowest threshold; a
 * postgraduate loan is repaid separately on top. Rounded down to whole pounds for the year, as the app does.
 */
export function studentLoan(pay: number, plans: StudentLoanPlan[]) {
  const under = plans.filter((p) => p !== "postgrad").map((p) => RULES.studentLoans[p]);
  const lowest = under.length ? Math.min(...under.map((l) => l.threshold)) : Infinity;
  const ug = Number.isFinite(lowest) ? Math.max(0, pay - lowest) * 0.09 : 0;
  const pg = plans.includes("postgrad") ? Math.max(0, pay - RULES.studentLoans.postgrad.threshold) * RULES.studentLoans.postgrad.rate : 0;
  return Math.floor(ug) + Math.floor(pg);
}

export type TakeHomeInput = {
  salary: number;
  region: Region;
  /** Workplace pension as a share of salary, taken before tax (net pay arrangement): saves Income Tax, not NI. */
  pensionPct?: number;
  plans?: StudentLoanPlan[];
};

export function takeHomePay({ salary, region, pensionPct = 0, plans = [] }: TakeHomeInput) {
  const pension = Math.max(0, salary * (pensionPct / 100));
  const it = incomeTax(salary - pension, region);
  const ni = employeeNI(salary);
  const loan = studentLoan(salary, plans);
  const keep = salary - pension - it.tax - ni - loan;
  return { salary, pension, tax: it.tax, ni, loan, keep, allowance: it.allowance, bands: it.bands, marginal: it.marginal };
}

export function selfEmployedTax(profit: number, region: Region) {
  const it = incomeTax(profit, region);
  const ni = class4NI(profit);
  return { profit, tax: it.tax, ni, total: it.tax + ni, keep: profit - it.tax - ni, bands: it.bands, allowance: it.allowance, marginal: it.marginal + marginalClass4(profit) };
}

function marginalClass4(profit: number) {
  const { lowerProfitsLimit: lpl, upperProfitsLimit: upl, main, upper } = RULES.class4NI;
  return profit < lpl ? 0 : profit < upl ? main : upper;
}

/**
 * A salary and self-employed profit together. PAYE covers the salary on its own (assuming the full allowance is in
 * the tax code); the rest is due through Self Assessment.
 */
export function combinedIncome(salary: number, profit: number, region: Region) {
  const total = incomeTax(salary + profit, region);
  const paye = incomeTax(salary, region).tax;
  const ni = employeeNI(salary);
  const c4 = class4WithEmployment(profit, salary);
  const selfAssessment = Math.max(0, total.tax - paye) + c4;
  return { salary, profit, tax: total.tax, paye, ni, class4: c4, selfAssessment, keep: salary + profit - total.tax - ni - c4, bands: total.bands, marginal: total.marginal };
}

/**
 * Class 4 for someone who also pays Class 1: main-rate Class 4 stops once main-rate Class 1 plus Class 4 reach the
 * annual maximum, and the rest of the band is charged at the upper rate. Mirrors the app's SharedIncomeRules.class4.
 */
export function class4WithEmployment(profit: number, salary: number) {
  const { lowerProfitsLimit: lpl, upperProfitsLimit: upl, main, upper } = RULES.class4NI;
  const e = RULES.employeeNI;
  const mainClass1 = Math.max(0, Math.min(salary, e.upperEarningsLimit) - e.primaryThreshold) * e.main;
  const band = Math.max(0, Math.min(profit, upl) - lpl);
  const atMain = Math.min(band * main, Math.max(0, RULES.class4MainMaximum - mainClass1));
  return Math.round((atMain + (band - atMain / main) * upper + Math.max(0, profit - upl) * upper) * 100) / 100;
}

/**
 * The tax a deductible cost saves for a sole trader with this profit: Income Tax and Class 4. It can never save more
 * than the tax on the profit; any cost beyond the profit becomes a trading `loss` instead.
 */
export function expenseSaving(profit: number, cost: number, region: Region) {
  const before = selfEmployedTax(profit, region).total;
  const after = selfEmployedTax(Math.max(0, profit - cost), region).total;
  return { saving: before - after, realCost: cost - (before - after), loss: Math.max(0, cost - profit), wipesOut: cost >= profit && profit > 0 };
}

export type Vehicle = "car" | "motorcycle" | "bicycle";

export function mileageAllowance(miles: number, vehicle: Vehicle) {
  const m = RULES.mileage;
  if (vehicle === "motorcycle") return miles * m.motorcycle;
  if (vehicle === "bicycle") return miles * m.bicycle;
  return Math.min(miles, 10_000) * m.carFirst10k + Math.max(0, miles - 10_000) * m.carAfter;
}

/** Simplified flat rate a month for working from home, by hours worked at home that month. */
export function homeOfficeMonthly(hours: number) {
  let amount = 0;
  for (const [min, monthly] of RULES.homeOffice) if (hours >= min) amount = monthly;
  return amount;
}

/** Average hours in a month (24 × 365 ÷ 12), the whole-day basis HMRC uses to time-apportion fixed costs. */
const HOURS_IN_MONTH = 730;

export type HomeOfficeInput = {
  /** Hours of business work at home in a typical month. */
  hours: number;
  /** Months of the year worked from home. */
  months: number;
  /** Yearly running costs that rise with use: heating, electricity, metered water. */
  running: number;
  /** Yearly fixed costs: council tax, mortgage interest, rent, insurance, water rates. */
  fixed: number;
  rooms: number;
  workRooms: number;
  /** The work room is also used for other things. */
  shared: boolean;
  /** Hours a month a shared work room is used for other things. */
  otherHours: number;
};

/**
 * HMRC's two ways for a sole trader to claim use of home (BIM75010, BIM47820, BIM47825). The flat rate replaces only
 * running costs, so a business share of fixed costs is added to both methods. Costs are split by area (rooms) and,
 * for a shared room, by time: fixed costs by business hours out of the whole day, running costs by business hours out
 * of the room's total use. The higher of the two is the claim.
 */
export function homeOffice(i: HomeOfficeInput) {
  const months = Math.max(0, Math.min(12, Math.round(i.months)));
  const hours = Math.max(0, Math.min(744, i.hours));
  const monthly = homeOfficeMonthly(Math.floor(hours));
  const flat = monthly * months;
  const rooms = Math.max(0, Math.round(i.rooms));
  const area = rooms ? Math.min(rooms, Math.max(0, Math.round(i.workRooms))) / rooms : 0;
  const other = Math.max(0, i.otherHours);
  const fixedTime = i.shared ? Math.min(1, hours / HOURS_IN_MONTH) : 1;
  const runningTime = !i.shared ? 1 : hours + other > 0 ? hours / (hours + other) : 0;
  const year = months / 12;
  const pennies = (n: number) => Math.round(n * 100) / 100;
  const fixedShare = pennies(Math.max(0, i.fixed) * area * fixedTime * year);
  const runningShare = pennies(Math.max(0, i.running) * area * runningTime * year);
  const flatClaim = pennies(flat + fixedShare);
  const actualClaim = pennies(runningShare + fixedShare);
  const best: "flat" | "actual" = actualClaim > flatClaim ? "actual" : "flat";
  return { monthly, months, flat, area, fixedShare, runningShare, flatClaim, actualClaim, best, claim: Math.max(flatClaim, actualClaim) };
}

/**
 * A personal (relief at source) pension payment. The provider adds 20% basic rate relief; higher and additional rate
 * taxpayers claim the rest through Self Assessment, which is the drop in Income Tax from widening the bands.
 */
export function pensionRelief(income: number, netPaid: number, region: Region) {
  const p = RULES.pensions;
  // Relief only reaches contributions up to relevant earnings (or £3,600 gross); any more goes in without relief.
  const limit = Math.max(p.minimumRelief, income);
  const full = netPaid / (1 - p.basicRelief);
  const relieved = Math.min(full, limit);
  const basic = relieved * p.basicRelief;
  const gross = netPaid + basic;
  const extra = Math.max(0, incomeTax(income, region).tax - incomeTax(income, region, relieved).tax);
  return {
    gross, basic, extra, totalRelief: basic + extra, realCost: netPaid - extra,
    overAllowance: gross > p.annualAllowance, overEarnings: full > limit, limit, tapered: income > p.taperFrom,
  };
}

export function vatSplit(amount: number, rate: number, mode: "add" | "remove") {
  if (mode === "add") return { net: amount, vat: amount * rate, gross: amount * (1 + rate) };
  const net = amount / (1 + rate);
  return { net, vat: amount - net, gross: amount };
}

/** When Making Tax Digital for Income Tax applies, from qualifying income (self-employment and property turnover). */
export type MtdTaxYear = (typeof RULES.mtd)[number]["basedOn"];

/** Blank or invalid figures are unknown, not zero. Accept the site's usual money formats. */
export function parseMtdIncome(raw: string) {
  const value = raw.trim().toLowerCase().replace(/^£\s*/, "");
  const parts = /^((?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d*)?|\.\d+)([km]?)$/.exec(value);
  if (!parts) return undefined;
  const amount = Number(parts[1].replace(/,/g, "")) * (parts[2] === "m" ? 1e6 : parts[2] === "k" ? 1e3 : 1);
  const pence = Math.round(amount * 100);
  return Number.isSafeInteger(pence) ? pence / 100 : undefined;
}

/** The highest threshold one income figure is over, for pages that show a single amount. Say which return it applies to. */
export function mtdThreshold(qualifyingIncome: number) {
  return RULES.mtd.find((m) => qualifyingIncome > m.over) ?? null;
}

/** Return the earliest known start and any returns that could still change it. */
export function mtdStart(incomeByYear: Partial<Record<MtdTaxYear, number>>) {
  const missing: MtdTaxYear[] = [];
  for (const rule of RULES.mtd) {
    const income = incomeByYear[rule.basedOn];
    if (income === undefined || !Number.isFinite(income) || income < 0) {
      missing.push(rule.basedOn);
    } else if (income > rule.over) {
      return { match: rule, income, missing };
    }
  }
  return { match: null, missing };
}

/**
 * Payments on account for the year after `lastBill` (the Self Assessment bill, after tax taken at source).
 * `collectedAtSource` is tax already deducted, such as PAYE.
 */
export function paymentsOnAccount(lastBill: number, collectedAtSource = 0) {
  const { minimumBill, collectedAtSourceShare } = RULES.paymentsOnAccount;
  const total = lastBill + collectedAtSource;
  const needed = lastBill >= minimumBill && (total === 0 || collectedAtSource / total <= collectedAtSourceShare);
  return { needed, each: needed ? lastBill / 2 : 0 };
}

/** Whole pounds, or pence when asked. */
export const gbp = (n: number, pence = false) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: pence ? 2 : 0, minimumFractionDigits: pence ? 2 : 0 }).format(Number.isFinite(n) ? n : 0);

/** A per-mile rate in pounds as pence, e.g. 0.55 → "55p" (rounded, so 0.55 × 100 can't print 55.00000000000001). */
export const pence = (n: number) => `${Math.round(n * 100)}p`;

export const pct = (r: number, digits = 0) => `${(r * 100).toFixed(digits).replace(/\.0+$/, "")}%`;
