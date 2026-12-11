import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DAYS_A_YEAR, SALARIES, isSalary, salaryAnswer, salaryFacts, salaryFaq, salaryNotes, salaryPath } from "@/lib/salaries";
import { profitFacts, profitPath } from "@/lib/profits";
import { RULES, gbp, pct } from "@/lib/taxRules";
import { calculatorBySlug } from "@/lib/calculators";
import { AmountPage, Notes } from "@/components/amounts/AmountPage";
import { FigureTable } from "@/components/amounts/FigureTable";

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
  const se = profitFacts(s);
  const per = (n: number): string[] => [money(n), gbp(n / 12), gbp(n / 52), gbp(n / DAYS_A_YEAR)];
  const loans = f.loans.filter((l) => l.yearly > 0);

  return (
    <AmountPage
      crumbs={[["Salary after tax", "/salary"], [gbp(s), salaryPath(s)]]}
      kicker={`Salary after tax · ${Y}`}
      h1={[gbp(s), "after tax."]}
      lede={salaryAnswer(f)}
      calc={{ href: `/calculators/take-home-pay?salary=${s}`, label: "Add your pension, student loan or Scottish tax" }}
      tiles={[
        [gbp(f.keep), "Take-home a year"],
        [gbp(f.keep / 12), "A month"],
        [gbp(f.keep / 52), "A week"],
        [pct(f.effective, 1), "Of your pay goes in tax and NI"],
      ]}
      nearby={{
        title: "Nearby salaries",
        items: f.nearby.map((n) => ({ href: salaryPath(n), amount: gbp(n), sub: `${gbp(salaryFacts(n).keep / 12)} a month` })),
        prev: f.prev ? { href: salaryPath(f.prev), label: gbp(f.prev) } : null,
        next: f.next ? { href: salaryPath(f.next), label: gbp(f.next) } : null,
        index: { href: "/salary", label: "Every salary from £10,000 to £200,000" },
      }}
      faq={salaryFaq(f)}
      faqTitle={gbp(s)}
      cta={{
        title: ["Your real", "take-home pay."],
        body: "The Take Home Pay tool in TaxMate works from your own tax code, pension and student loans, and keeps your results on your iPhone.",
        points: calculatorBySlug("take-home-pay")!.inApp,
        placement: "salary-page",
      }}
    >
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
        <Notes notes={salaryNotes(f)} />

        <section className="mt-12">
          <h2>What changes the figure</h2>
          <ul className="mt-4">
            <li><strong>A £1,000 pay rise</strong> adds {gbp(f.raise)} to your take-home pay: {pct(f.marginal)} of it goes in tax and National Insurance.</li>
            <li><strong>Living in Scotland</strong>, you’d take home {money(f.scotland.keep)}{f.scotland.diff === 0 ? ", the same." : `, ${gbp(Math.abs(f.scotland.diff))} ${f.scotland.diff > 0 ? "more" : "less"} a year.`}</li>
            {f.pension5.paid > 0 && <li><strong>A 5% workplace pension</strong> puts {gbp(f.pension5.paid)} a year into your pot but only lowers your take-home pay by {gbp(f.pension5.cost)}, because it’s taken before tax.</li>}
            <li><strong>Your employer</strong> pays about {gbp(f.employerNI)} employer National Insurance on top, so you cost them about {gbp(f.employerCost)} before any pension or benefits.</li>
            <li><strong>Self-employed</strong> with {gbp(s)} profit, you’d keep {money(se.keep)}{se.employee.diff > 0 ? `, ${gbp(se.employee.diff)} more, because Class 4 National Insurance is lower` : ""}. <Link href={profitPath(s)}>{gbp(s)} profit after tax</Link></li>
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
    </AmountPage>
  );
}
