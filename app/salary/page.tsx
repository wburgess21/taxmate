import type { Metadata } from "next";
import Link from "next/link";
import { SALARIES, salaryFacts, salaryPath } from "@/lib/salaries";
import { RULES, gbp } from "@/lib/taxRules";
import { SITE_URL } from "@/lib/site";
import { InnerPage, PageHeading } from "@/components/site/InnerPage";
import { JsonLd } from "@/components/site/JsonLd";
import { AppCta } from "@/components/site/AppCta";
import { DEFAULT_OG_IMAGES } from "@/lib/og";

const Y = RULES.taxYear;
const title = `Salary After Tax ${Y}: Take-Home Pay for Every UK Salary`;
const description = `What you take home from every salary from £10,000 to £200,000 in ${Y}: yearly, monthly and weekly pay after Income Tax and National Insurance, with Scotland compared.`;

export const metadata: Metadata = {
  title: { absolute: `${title} · TaxMate` },
  description,
  alternates: { canonical: "/salary" },
  openGraph: { title, description, url: "/salary", images: DEFAULT_OG_IMAGES },
};

const GROUPS: [string, number, number][] = [
  ["£10,000 to £30,000", 10_000, 30_000],
  ["£31,000 to £50,000", 31_000, 50_000],
  ["£51,000 to £75,000", 51_000, 75_000],
  ["£76,000 to £100,000", 76_000, 100_000],
  ["£105,000 to £200,000", 105_000, 200_000],
];

export default function Salaries() {
  return (
    <InnerPage crumbs={[["Salary after tax", "/salary"]]}>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: `Salary after tax ${Y}`,
        itemListElement: SALARIES.map((s, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}${salaryPath(s)}`, name: `${gbp(s)} after tax` })),
      }} />
      <PageHeading kicker={`${SALARIES.length} salaries · ${Y}`} h1={["Salary", "after tax."]} lede="Pick a salary to see what lands in your account each year, month and week, where the tax goes and what a pay rise is really worth." />
      <div className="mx-auto mt-14 grid max-w-[1240px] gap-14 px-5 sm:px-8 lg:mt-20">
        {GROUPS.map(([label, from, to]) => (
          <section key={label} aria-labelledby={`g-${from}`}>
            <h2 id={`g-${from}`} className="text-2xl font-light tracking-tight sm:text-3xl">{label}</h2>
            <ul className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
              {SALARIES.filter((s) => s >= from && s <= to).map((s) => (
                <li key={s}>
                  <Link href={salaryPath(s)} className="surface-card link-card !gap-0.5 !p-4">
                    <span className="font-medium">{gbp(s)}</span>
                    <span className="text-[0.875rem] text-muted tabular-nums">{gbp(salaryFacts(s).keep / 12)} a month</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <p className="text-[0.875rem] leading-relaxed text-muted">
          Figures for England, Wales and Northern Ireland in {Y}, with a standard tax code and no pension or student loan. Each page compares Scotland. For your own figures, use the <Link href="/calculators/take-home-pay" className="text-accent underline-offset-4 hover:underline">take-home pay calculator</Link>.
        </p>
      </div>
      <AppCta title={["Your real", "take-home pay."]} body="The Take Home Pay tool in TaxMate works from your own tax code, pension and student loans, and keeps your results on your iPhone." placement="salary-index" />
    </InnerPage>
  );
}
