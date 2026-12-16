import { PROFITS, profitFacts } from "@/lib/profits";
import { RULES, gbp } from "@/lib/taxRules";
import { AMOUNT_IMAGE_SIZE, amountImage } from "@/components/amounts/amountImage";

export const alt = "UK self-employed profit after tax, from TaxMate";
export const size = AMOUNT_IMAGE_SIZE;
export const contentType = "image/png";
export const generateStaticParams = () => PROFITS.map((p) => ({ amount: String(p) }));

export default async function Image({ params }: { params: Promise<{ amount: string }> }) {
  const f = profitFacts(Number((await params).amount));
  return amountImage({
    kicker: `TaxMate · Self-employed profit · ${RULES.taxYear}`,
    headline: [gbp(f.profit), "after tax."],
    line: f.total ? `Set aside ${gbp(f.total / 12)} a month for the tax bill.` : "No Income Tax or Class 4 to pay.",
    cardTitle: "Self-employed",
    rows: [["You keep", gbp(f.keep)], ["Income Tax", gbp(f.tax)], ["Class 4 NI", gbp(f.ni)], ["Set aside a month", gbp(f.total / 12)]],
  });
}
