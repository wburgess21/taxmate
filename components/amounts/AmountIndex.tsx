import type { ReactNode } from "react";
import Link from "next/link";
import { SITE_URL } from "@/lib/site";
import { gbp } from "@/lib/taxRules";
import { InnerPage, PageHeading } from "@/components/site/InnerPage";
import { JsonLd } from "@/components/site/JsonLd";
import { AppCta } from "@/components/site/AppCta";

const GROUPS: [number, number][] = [[10_000, 30_000], [31_000, 50_000], [51_000, 75_000], [76_000, 100_000], [105_000, 200_000]];

/** The /salary and /self-employed index pages: every amount, grouped, each with one figure beneath it. */
export function AmountIndex(props: {
  crumb: [string, string];
  listName: string;
  kicker: string;
  h1: [string, string];
  lede: string;
  amounts: number[];
  path: (n: number) => string;
  itemName: (n: number) => string;
  sub: (n: number) => string;
  footnote: ReactNode;
  cta: { title: [string, string]; body: string; placement: string };
}) {
  return (
    <InnerPage crumbs={[props.crumb]}>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: props.listName,
        itemListElement: props.amounts.map((n, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}${props.path(n)}`, name: props.itemName(n) })),
      }} />
      <PageHeading kicker={props.kicker} h1={props.h1} lede={props.lede} />
      <div className="mx-auto mt-14 grid max-w-[1240px] gap-14 px-5 sm:px-8 lg:mt-20">
        {GROUPS.map(([from, to]) => (
          <section key={from} aria-labelledby={`g-${from}`}>
            <h2 id={`g-${from}`} className="text-2xl font-light tracking-tight sm:text-3xl">{gbp(from)} to {gbp(to)}</h2>
            <ul className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
              {props.amounts.filter((n) => n >= from && n <= to).map((n) => (
                <li key={n}>
                  <Link href={props.path(n)} className="surface-card link-card !gap-0.5 !p-4">
                    <span className="font-medium">{gbp(n)}</span>
                    <span className="text-[0.875rem] text-muted tabular-nums">{props.sub(n)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <p className="text-[0.875rem] leading-relaxed text-muted">{props.footnote}</p>
      </div>
      <AppCta {...props.cta} />
    </InnerPage>
  );
}
