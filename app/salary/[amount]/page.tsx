import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { DAYS_A_YEAR, SALARIES, isSalary, salaryAnswer, salaryFacts, salaryFaq, salaryNotes, salaryPath } from "@/lib/salaries";
import { RULES, gbp, pct } from "@/lib/taxRules";
import { faqSchema } from "@/lib/schema";
import { calculatorBySlug } from "@/lib/calculators";
import { InnerPage, PageHeading, SectionHeading } from "@/components/site/InnerPage";
import { JsonLd } from "@/components/site/JsonLd";
import { AppCta } from "@/components/site/AppCta";
import { Faq } from "@/components/sections/Faq";
import { FigureTable } from "@/components/salary/FigureTable";

type Props = { params: Promise<{ amount: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => SALARIES.map((s) => ({ amount: String(s) }));

const Y = RULES.taxYear;
const parse = (amount: string) => (/^\d+$/.test(amount) && isSalary(Number(amount)) ? Number(amount) : null);
const money = (n: number) => gbp(n, n % 1 !== 0);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = parse((await params).amount);
  if (s === null) return {};
  const f = salaryFacts(s);
  const title = `${gbp(s)} After Tax ${Y}: ${gbp(f.keep / 12)} a Month Take-Home`;
  const description = salaryAnswer(f);
  return {
    title: { absolute: `${title} · TaxMate` },
    description,
    alternates: { canonical: salaryPath(s) },
    openGraph: { title, description, url: salaryPath(s), type: "article" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function SalaryPage({ params }: Props) {
  const s = parse((await params).amount);
  if (s === null) notFound();
  const f = salaryFacts(s);
  const faq = salaryFaq(f);
  const per = (n: number): string[] => [money(n), gbp(n / 12), gbp(n / 52), gbp(n / DAYS_A_YEAR)];
  const loans = f.loans.filter((l) => l.yearly > 0);

  return (
    <InnerPage crumbs={[["Salary after tax", "/salary"], [gbp(s), salaryPath(s)]]}>
      <JsonLd data={faqSchema(faq)} />
      <PageHeading kicker={`Salary after tax · ${Y}`} h1={[gbp(s), "after tax."]} lede={salaryAnswer(f)}>
        <Link href={`/calculators/take-home-pay?salary=${s}`} className="mt-7 inline-flex items-center gap-1.5 text-[0.9375rem] font-medium text-accent underline-offset-4 hover:underline">
          Add your pension, student loan or Scottish tax <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </PageHeading>

      <ul className="mx-auto mt-12 grid max-w-[1240px] grid-cols-2 gap-3 px-5 sm:px-8 lg:grid-cols-4">
        {[
          [gbp(f.keep), "Take-home a year"],
          [gbp(f.keep / 12), "A month"],
          [gbp(f.keep / 52), "A week"],
          [pct(f.effective, 1), "Of your pay goes in tax and NI"],
        ].map(([figure, label]) => (
          <li key={label} className="surface-card p-4 sm:p-6">
            <p className="text-[clamp(1.25rem,6.5vw,1.875rem)] font-light tracking-tight tabular-nums sm:text-4xl" style={{ color: "var(--tint)" }}>{figure}</p>
            <p className="mt-2 text-[0.9375rem] text-muted">{label}</p>
          </li>
        ))}
      </ul>

      <div className="mx-auto mt-20 grid max-w-[1240px] grid-cols-[minmax(0,1fr)] gap-16 px-5 sm:px-8 lg:mt-28 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-20">
        <article className="min-w-0">
          <div className="prose-tm"><h2>Your pay, broken down</h2></div>
          <div className="mt-6">
            <FigureTable
              caption={`${gbp(s)} in England, Wales and Northern Ireland, ${Y}, with a standard tax code and no pension or student loan. A day is one of ${DAYS_A_YEAR} working days.`}
              head={["", "A year", "A month", "A week", "A day"]}
              rows={[
                ["Salary", ...per(s)],
                ["Income Tax", ...per(f.tax)],
                ["National Insurance", ...per(f.ni)],
                ["Take-home", ...per(f.keep)],
              ]}
              strongLast
              phoneHidden={[3, 4]}
            />
          </div>

          {f.bands.length > 0 && (
            <div className="mt-10">
              <FigureTable
                caption={`How the Income Tax is worked out. Your Personal Allowance is ${gbp(f.allowance)}.`}
                head={["Band", "Rate", "Pay in band", "Tax"]}
                rows={f.bands.map((b) => [b.name, pct(b.rate), gbp(b.amount), money(b.tax)])}
                phoneHidden={[2]}
              />
            </div>
          )}

          <div className="prose-tm mt-14">
            {salaryNotes(f).map((n) => (
              <section key={n.h} className="mt-12 first:mt-0">
                <h2>{n.h}</h2>
                {n.p.map((p) => <p key={p} className="mt-4">{p}</p>)}
              </section>
            ))}

            <section className="mt-12">
              <h2>What changes the figure</h2>
              <ul className="mt-4">
                <li><strong>A £1,000 pay rise</strong> adds {gbp(f.raise)} to your take-home pay: {pct(f.marginal)} of it goes in tax and National Insurance.</li>
                <li><strong>Living in Scotland</strong>, you’d take home {money(f.scotland.keep)}{f.scotland.diff === 0 ? ", the same." : `, ${gbp(Math.abs(f.scotland.diff))} ${f.scotland.diff > 0 ? "more" : "less"} a year.`}</li>
                {f.pension5.paid > 0 && <li><strong>A 5% workplace pension</strong> puts {gbp(f.pension5.paid)} a year into your pot but only lowers your take-home pay by {gbp(f.pension5.cost)}, because it’s taken before tax.</li>}
                <li><strong>Your employer</strong> pays about {gbp(f.employerNI)} employer National Insurance on top, so you cost them about {gbp(f.employerCost)} before any pension or benefits.</li>
              </ul>
            </section>

            {loans.length > 0 && (
              <section className="mt-12">
                <h2>Student loan repayments at {gbp(s)}</h2>
                <ul className="mt-4">
                  {loans.map((l) => <li key={l.plan}>{l.label}: {gbp(l.yearly)} a year, about {gbp(l.yearly / 12)} a month.</li>)}
                </ul>
              </section>
            )}
          </div>
        </article>

        <aside className="lg:sticky lg:top-28 lg:self-start" aria-labelledby="nearby-heading">
          <h2 id="nearby-heading" className="kicker">Nearby salaries</h2>
          <ul className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
            {f.nearby.map((n) => (
              <li key={n}>
                <Link href={salaryPath(n)} className="surface-card link-card !gap-0.5 !p-4">
                  <span className="font-medium tabular-nums">{gbp(n)}</span>
                  <span className="text-[0.875rem] text-muted tabular-nums">{gbp(salaryFacts(n).keep / 12)} a month</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-[0.9375rem] font-medium">
            {f.prev ? <Link href={salaryPath(f.prev)} className="inline-flex items-center gap-1.5 text-accent underline-offset-4 hover:underline"><ArrowLeft className="h-4 w-4" aria-hidden />{gbp(f.prev)}</Link> : <span />}
            {f.next && <Link href={salaryPath(f.next)} className="inline-flex items-center gap-1.5 text-accent underline-offset-4 hover:underline">{gbp(f.next)}<ArrowRight className="h-4 w-4" aria-hidden /></Link>}
          </div>
          <Link href="/salary" className="mt-4 inline-flex items-center gap-1.5 text-[0.9375rem] font-medium text-accent underline-offset-4 hover:underline">Every salary from £10,000 to £200,000 <ArrowRight className="h-4 w-4" aria-hidden /></Link>
        </aside>
      </div>

      <section className="mx-auto mt-24 max-w-[1240px] px-5 sm:px-8 lg:mt-32" aria-labelledby="faq-heading">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div id="faq-heading"><SectionHeading kicker="Questions">{gbp(s)}, <em>answered.</em></SectionHeading></div>
          <Faq items={faq} />
        </div>
      </section>

      <AppCta
        title={["Your real", "take-home pay."]}
        body="The Take Home Pay tool in TaxMate works from your own tax code, pension and student loans, and keeps your results on your iPhone."
        points={calculatorBySlug("take-home-pay")!.inApp}
        placement="salary-page"
      />
    </InnerPage>
  );
}
