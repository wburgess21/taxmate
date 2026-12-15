import type { Metadata } from "next";
import Link from "next/link";
import { PROFITS, profitFacts, profitPath } from "@/lib/profits";
import { RULES, gbp } from "@/lib/taxRules";
import { DEFAULT_OG_IMAGES } from "@/lib/og";
import { AmountIndex } from "@/components/amounts/AmountIndex";

const Y = RULES.taxYear;
const title = `Self-Employed Profit After Tax ${Y}: What You Keep and What to Set Aside`;
const description = `What sole traders keep from £10,000 to £200,000 of profit in ${Y}, with monthly Income Tax and Class 4 NI estimates and separate payment dates.`;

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
      lede={`Each card shows the monthly equivalent of ${Y} Income Tax and Class 4 NI only. Pick your profit to see what you keep and when payments to HMRC are due, including any advance payments for next year.`}
      amounts={PROFITS}
      path={profitPath}
      itemName={(p) => `${gbp(p)} profit after tax`}
      sub={(p) => { const t = profitFacts(p).total; return t ? `${gbp(t / 12)} a month` : "No tax to pay"; }}
      footnote={<>Figures for a sole trader with no other income in England, Wales and Northern Ireland in {Y}. Each page compares Scotland and the same salary as an employee. With a job as well? Use the <Link href="/calculators/combined-income" className="text-accent underline-offset-4 hover:underline">combined income calculator</Link>. To start from turnover and expenses, use the <Link href="/calculators/self-employed-tax" className="text-accent underline-offset-4 hover:underline">self-employed tax calculator</Link>.</>}
      cta={{ title: ["Your tax bill,", "before HMRC asks."], body: "The Self-employed Tax tool in TaxMate works from your turnover and expenses, builds in payments on account and keeps your figures on your iPhone.", placement: "self-employed-index" }}
    />
  );
}
