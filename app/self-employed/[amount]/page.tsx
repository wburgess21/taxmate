import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BILL_DUE, PROFITS, isProfit, profitAnswer, profitFacts, profitFaq, profitNotes, profitPath } from "@/lib/profits";
import { salaryPath } from "@/lib/salaries";
import { RULES, gbp, pct } from "@/lib/taxRules";
import { calculatorBySlug } from "@/lib/calculators";
import { AmountPage, Notes } from "@/components/amounts/AmountPage";
import { FigureTable } from "@/components/amounts/FigureTable";

type Props = { params: Promise<{ amount: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => PROFITS.map((p) => ({ amount: String(p) }));

const Y = RULES.taxYear;
const parse = (amount: string) => (/^\d+$/.test(amount) && isProfit(Number(amount)) ? Number(amount) : null);
const money = (n: number) => gbp(n, n % 1 !== 0);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = parse((await params).amount);
  if (p === null) return {};
  const f = profitFacts(p);
  const title = `${gbp(p)} Self-Employed Profit After Tax ${Y}: Keep ${gbp(f.keep)}`;
  const description = profitAnswer(f);
  return {
    title: { absolute: `${title} · TaxMate` },
    description,
    alternates: { canonical: profitPath(p) },
    openGraph: { title, description, url: profitPath(p), type: "article" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ProfitPage({ params }: Props) {
  const p = parse((await params).amount);
  if (p === null) notFound();
  const f = profitFacts(p);
  const per = (n: number): string[] => [money(n), gbp(n / 12), gbp(n / 52)];
  const loans = f.loans.filter((l) => l.yearly > 0);

  return (
    <AmountPage
      crumbs={[["Self-employed after tax", "/self-employed"], [`${gbp(p)} profit`, profitPath(p)]]}
      kicker={`Self-employed · ${Y}`}
      h1={[`${gbp(p)} profit`, "after tax."]}
      lede={profitAnswer(f)}
      calc={{ href: `/calculators/self-employed-tax?turnover=${p}&expenses=0`, label: "Work it out from your turnover and expenses" }}
      tiles={[
        [gbp(f.keep), "You keep a year"],
        [gbp(f.keep / 12), "A month"],
        [gbp(f.total / 12), "Monthly Income Tax + Class 4 NI"],
        [pct(f.effective, 1), "Of your profit goes in tax and NI"],
      ]}
      nearby={{
        title: "Nearby profits",
        items: f.nearby.map((n) => ({ href: profitPath(n), amount: gbp(n), sub: `${gbp(profitFacts(n).keep / 12)} a month` })),
        prev: f.prev ? { href: profitPath(f.prev), label: gbp(f.prev) } : null,
        next: f.next ? { href: profitPath(f.next), label: gbp(f.next) } : null,
        index: { href: "/self-employed", label: "Every profit from £10,000 to £200,000" },
      }}
      faq={profitFaq(f)}
      faqTitle={`${gbp(p)} profit`}
      cta={{
        title: ["Your tax bill,", "before HMRC asks."],
        body: "The Self-employed Tax tool in TaxMate works from your turnover and expenses, builds in payments on account and keeps your figures on your iPhone.",
        points: calculatorBySlug("self-employed-tax")!.inApp,
        placement: "self-employed-page",
      }}
    >
      <div className="prose-tm"><h2>Your profit, broken down</h2></div>
      <div className="mt-6">
        <FigureTable
          caption={`${gbp(p)} of profit in England, Wales and Northern Ireland, ${Y}, as a sole trader with no other income.`}
          head={["", "A year", "A month", "A week"]}
          rows={[
            ["Profit", ...per(p)],
            ["Income Tax", ...per(f.tax)],
            ["Class 4 NI", ...per(f.ni)],
            ["You keep", ...per(f.keep)],
          ]}
          strongLast
          phoneHidden={[3]}
        />
      </div>

      {f.bands.length > 0 && (
        <div className="mt-10">
          <FigureTable
            caption={`How the Income Tax is worked out. Your Personal Allowance is ${gbp(f.allowance)}.`}
            head={["Band", "Rate", "Profit in band", "Tax"]}
            rows={f.bands.map((b) => [b.name, pct(b.rate), gbp(b.amount), money(b.tax)])}
            phoneHidden={[2]}
          />
        </div>
      )}

      {f.total > 0 && (
        <div className="mt-10">
          <FigureTable
            caption={f.poa.needed ? `When the ${Y} bill is paid, in your first year of payments on account.` : `When the ${Y} bill is paid.`}
            head={["Due", "Pay"]}
            rows={f.poa.needed
              ? [[`${BILL_DUE.january}: the bill and first payment on account`, gbp(f.poa.firstJanuary)], [`${BILL_DUE.july}: second payment on account`, gbp(f.poa.each)]]
              : [[`${BILL_DUE.january}: the whole bill`, money(f.total)]]}
          />
        </div>
      )}

      <div className="prose-tm mt-14">
        <Notes notes={profitNotes(f)} />

        <section className="mt-12">
          <h2>What changes the figure</h2>
          <ul className="mt-4">
            <li><strong>£1,000 more profit</strong> adds {gbp(f.raise)} to what you keep: {pct(f.marginal)} goes in tax and National Insurance.</li>
            <li><strong>£1,000 of business expenses</strong> {f.expenseSaving ? `saves ${gbp(f.expenseSaving)} in tax, so it really costs ${gbp(1_000 - f.expenseSaving)}.` : "saves no tax at this profit."} <Link href="/calculators/business-expenses">Business expenses calculator</Link></li>
            <li><strong>£1,000 into a personal pension</strong> becomes {gbp(f.pension.gross)} in your pot{f.pension.cost < 1_000 ? `, and you claim ${gbp(1_000 - f.pension.cost)} back on your return` : ""}.</li>
            <li><strong>Living in Scotland</strong>, you’d keep {money(f.scotland.keep)}{f.scotland.diff === 0 ? ", the same." : `, ${gbp(Math.abs(f.scotland.diff))} ${f.scotland.diff > 0 ? "more" : "less"} a year.`}</li>
            <li><strong>As an employee</strong> on a {gbp(p)} salary, you’d take home {money(f.employee.keep)}{f.employee.diff > 0 ? `, ${gbp(f.employee.diff)} less, because employee National Insurance is 8% rather than 6%` : ""}. <Link href={salaryPath(p)}>{gbp(p)} salary after tax</Link></li>
          </ul>
          <p className="mt-4">Class 2 National Insurance has been voluntary since April 2024: you can still pay it to protect your State Pension if your profit is low.</p>
        </section>

        {loans.length > 0 && (
          <section className="mt-12">
            <h2>Student loan repayments at {gbp(p)}</h2>
            <p className="mt-4">The self-employed repay through Self Assessment, with the rest of the bill.</p>
            <ul className="mt-4">
              {loans.map((l) => <li key={l.plan}>{l.label}: {gbp(l.yearly)} a year.</li>)}
            </ul>
          </section>
        )}
      </div>
    </AmountPage>
  );
}
