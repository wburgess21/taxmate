import type { Metadata } from "next";
import Link from "next/link";
import { SALARIES, salaryFacts, salaryPath } from "@/lib/salaries";
import { RULES, gbp } from "@/lib/taxRules";
import { DEFAULT_OG_IMAGES } from "@/lib/og";
import { AmountIndex } from "@/components/amounts/AmountIndex";

const Y = RULES.taxYear;
const title = `Salary After Tax ${Y}: Take-Home Pay for Every UK Salary`;
const description = `What you take home from every salary from £10,000 to £200,000 in ${Y}: yearly, monthly and weekly pay after Income Tax and National Insurance, with Scotland compared.`;

export const metadata: Metadata = {
  title: { absolute: `${title} · TaxMate` },
  description,
  alternates: { canonical: "/salary" },
  openGraph: { title, description, url: "/salary", images: DEFAULT_OG_IMAGES },
};

export default function Salaries() {
  return (
    <AmountIndex
      crumb={["Salary after tax", "/salary"]}
      listName={`Salary after tax ${Y}`}
      kicker={`${SALARIES.length} salaries · ${Y}`}
      h1={["Salary", "after tax."]}
      lede="Pick a salary to see what lands in your account each year, month and week, where the tax goes and what a pay rise is really worth."
      amounts={SALARIES}
      path={salaryPath}
      itemName={(s) => `${gbp(s)} after tax`}
      sub={(s) => `${gbp(salaryFacts(s).keep / 12)} a month`}
      footnote={<>Figures for England, Wales and Northern Ireland in {Y}, with a standard tax code and no pension or student loan. Each page compares Scotland. Self-employed? See <Link href="/self-employed" className="text-accent underline-offset-4 hover:underline">profit after tax</Link>. For your own figures, use the <Link href="/calculators/take-home-pay" className="text-accent underline-offset-4 hover:underline">take-home pay calculator</Link>.</>}
      cta={{ title: ["Your real", "take-home pay."], body: "The Take Home Pay tool in TaxMate works from your own tax code, pension and student loans, and keeps your results on your iPhone.", placement: "salary-index" }}
    />
  );
}
