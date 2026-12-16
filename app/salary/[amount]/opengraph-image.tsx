import { SALARIES, salaryFacts } from "@/lib/salaries";
import { RULES, gbp } from "@/lib/taxRules";
import { AMOUNT_IMAGE_SIZE, amountImage } from "@/components/amounts/amountImage";

export const alt = "A UK salary after tax, from TaxMate";
export const size = AMOUNT_IMAGE_SIZE;
export const contentType = "image/png";
export const generateStaticParams = () => SALARIES.map((s) => ({ amount: String(s) }));

export default async function Image({ params }: { params: Promise<{ amount: string }> }) {
  const f = salaryFacts(Number((await params).amount));
  return amountImage({
    kicker: `TaxMate · Salary after tax · ${RULES.taxYear}`,
    headline: [gbp(f.salary), "after tax."],
    line: `${gbp(f.keep / 12)} a month in England, Wales and Northern Ireland.`,
    cardTitle: "Take-home pay",
    rows: [["A year", gbp(f.keep)], ["A month", gbp(f.keep / 12)], ["A week", gbp(f.keep / 52)], ["Tax and NI", gbp(f.deducted)]],
  });
}
