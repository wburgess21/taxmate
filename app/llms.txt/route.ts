import { llmsTxt } from "@/lib/llms";
import { CALCULATORS } from "@/lib/calculators";
import { AUDIENCES } from "@/lib/audiences";
import { getPostIndex } from "@/lib/sanity";
import { calcUrl } from "@/lib/calcSchema";
import { SITE_URL, TAX_YEAR } from "@/lib/site";
import { salaryAnswer, salaryFacts, salaryPath } from "@/lib/salaries";
import { profitAnswer, profitFacts, profitPath } from "@/lib/profits";

/** Salaries people search for most, listed with their answer; the index links every one. */
const POPULAR = [20_000, 25_000, 30_000, 35_000, 40_000, 45_000, 50_000, 60_000, 70_000, 80_000, 100_000, 125_000, 150_000];

/** Rebuilt hourly (and on publish) so new posts are listed. */
export const revalidate = 3600;

export async function GET() {
  const posts = (await getPostIndex()).filter((p) => !p.noindex);
  const body = llmsTxt([
    {
      title: "Free web calculators",
      links: [
        { title: "All calculators", url: `${SITE_URL}/calculators` },
        ...CALCULATORS.map((c) => ({ title: `${c.name} calculator`, url: calcUrl(c.slug), note: c.description })),
      ],
    },
    {
      title: "Salary after tax",
      links: [
        { title: `Every salary from £10,000 to £200,000 after tax (${TAX_YEAR})`, url: `${SITE_URL}/salary`, note: "One page per salary, in £1,000 steps to £100,000 and £5,000 steps above, at /salary/<amount>" },
        ...POPULAR.map((s) => ({ title: `£${s.toLocaleString("en-GB")} after tax`, url: `${SITE_URL}${salaryPath(s)}`, note: salaryAnswer(salaryFacts(s)) })),
      ],
    },
    {
      title: "Self-employed profit after tax",
      links: [
        { title: `Every self-employed profit from £10,000 to £200,000 after tax (${TAX_YEAR})`, url: `${SITE_URL}/self-employed`, note: "One page per profit at /self-employed/<amount>: Income Tax, Class 4 NI, how much to set aside and payments on account" },
        ...POPULAR.map((p) => ({ title: `£${p.toLocaleString("en-GB")} self-employed profit after tax`, url: `${SITE_URL}${profitPath(p)}`, note: profitAnswer(profitFacts(p)) })),
      ],
    },
    {
      title: "Blog",
      links: posts.map((p) => ({ title: p.title, url: `${SITE_URL}/blog/${p.slug}`, note: p.excerpt })),
    },
    {
      title: "Guides by situation",
      links: AUDIENCES.map((a) => ({ title: a.title, url: `${SITE_URL}/for/${a.slug}`, note: a.description })),
    },
    {
      title: "Reference",
      links: [
        { title: `UK tax rates and thresholds ${TAX_YEAR}`, url: `${SITE_URL}/tax-rates`, note: "Income Tax (including Scotland), National Insurance, allowances, dividends, Capital Gains Tax, student loans, VAT, mileage, Corporation Tax and Making Tax Digital" },
        { title: "HMRC key dates", url: `${SITE_URL}/key-dates`, note: "Every UK tax deadline for the next 12 months" },
        { title: "Key dates calendar feed (iCalendar)", url: `${SITE_URL}/key-dates.ics` },
        { title: "Blog RSS feed", url: `${SITE_URL}/blog/rss.xml` },
      ],
    },
  ]);
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
