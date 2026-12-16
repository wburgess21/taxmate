import type { Metadata } from "next";
import Link from "next/link";
import { PROFITS, profitFacts, profitPath } from "@/lib/profits";
import { RULES, gbp } from "@/lib/taxRules";
import { DEFAULT_OG_IMAGES } from "@/lib/og";
import { AmountIndex } from "@/components/amounts/AmountIndex";

const Y = RULES.taxYear;
const title = `Self-Employed Profit After Tax ${Y}: What You Keep and What to Set Aside`;
const description = `What sole traders keep from every profit from £10,000 to £200,000 in ${Y}: Income Tax, Class 4 National Insurance, how much to set aside each month and when payments on account are due.`;

export const metadata: Metadata = {
  title: { absolute: `${title} · TaxMate` },
  description,
  alternates: { canonical: "/self-employed" },
  openGraph: { title, description, url: "/self-employed", images: DEFAULT_OG_IMAGES },
};

export default function Profits() {
  return (
    <AmountIndex
      crumb={["Self-employed after tax", "/self-employed"]}
      listName={`Self-employed profit after tax ${Y}`}
      kicker={`${PROFITS.length} profits · ${Y}`}
      h1={["Self-employed profit", "after tax."]}
      lede="Each card shows the tax to put aside each month. Pick your profit to see what you keep, where the tax goes and when HMRC wants it."
      amounts={PROFITS}
      path={profitPath}
      itemName={(p) => `${gbp(p)} profit after tax`}
      sub={(p) => { const t = profitFacts(p).total; return t ? `${gbp(t / 12)} a month` : "No tax to pay"; }}
      footnote={<>Figures for a sole trader with no other income in England, Wales and Northern Ireland in {Y}. Each page compares Scotland and the same salary as an employee. With a job as well? Use the <Link href="/calculators/combined-income" className="text-accent underline-offset-4 hover:underline">combined income calculator</Link>. To start from turnover and expenses, use the <Link href="/calculators/self-employed-tax" className="text-accent underline-offset-4 hover:underline">self-employed tax calculator</Link>.</>}
      cta={{ title: ["Your tax bill,", "before HMRC asks."], body: "The Self-employed Tax tool in TaxMate works from your turnover and expenses, builds in payments on account and keeps your figures on your iPhone.", placement: "self-employed-index" }}
    />
  );
}
