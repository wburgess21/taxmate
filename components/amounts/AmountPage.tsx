import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { faqSchema } from "@/lib/schema";
import { TAX_YEAR } from "@/lib/site";
import { InnerPage, PageHeading, SectionHeading } from "@/components/site/InnerPage";
import { JsonLd } from "@/components/site/JsonLd";
import { AppCta } from "@/components/site/AppCta";
import { Faq } from "@/components/sections/Faq";

type Step = { href: string; label: string };

/**
 * The frame shared by the /salary and /self-employed pages: headline and answer, four figure tiles, the article with
 * a nearby-amounts sidebar, questions and the app call to action. Each page supplies its own figures and prose.
 */
export function AmountPage(props: {
  crumbs: [string, string][];
  kicker: string;
  h1: [string, string];
  lede: string;
  calc: Step;
  tiles: [figure: string, label: string][];
  children: ReactNode;
  nearby: { title: string; items: { href: string; amount: string; sub: string }[]; prev: Step | null; next: Step | null; index: Step };
  faq: { q: string; a: string }[];
  faqTitle: string;
  cta: { title: [string, string]; body: string; points: string[]; placement: string };
}) {
  const { nearby } = props;
  const link = "inline-flex items-center gap-1.5 text-accent underline-offset-4 hover:underline";
  return (
    <InnerPage crumbs={props.crumbs}>
      <JsonLd data={faqSchema(props.faq)} />
      <PageHeading kicker={props.kicker} h1={props.h1} lede={props.lede}>
        <Link href={props.calc.href} className={`mt-7 text-[0.9375rem] font-medium ${link}`}>
          {props.calc.label} <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </PageHeading>

      <ul className="mx-auto mt-12 grid max-w-[1240px] grid-cols-2 gap-3 px-5 sm:px-8 lg:grid-cols-4">
        {props.tiles.map(([figure, label]) => (
          <li key={label} className="surface-card p-4 sm:p-6">
            <p className="text-[clamp(1.25rem,6.5vw,1.875rem)] font-light tracking-tight tabular-nums sm:text-4xl" style={{ color: "var(--tint)" }}>{figure}</p>
            <p className="mt-2 text-[0.9375rem] text-muted">{label}</p>
          </li>
        ))}
      </ul>
      <p className="mx-auto mt-4 max-w-[1240px] px-5 text-[0.8125rem] leading-relaxed text-muted sm:px-8">
        Guidance only, using {TAX_YEAR} HMRC rates and thresholds. Your own circumstances may change the figures, so check anything important with HMRC or an accountant.
      </p>

      <div className="mx-auto mt-20 grid max-w-[1240px] grid-cols-[minmax(0,1fr)] gap-16 px-5 sm:px-8 lg:mt-28 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-20">
        <article className="min-w-0">{props.children}</article>

        <aside className="lg:sticky lg:top-28 lg:self-start" aria-labelledby="nearby-heading">
          <h2 id="nearby-heading" className="kicker">{nearby.title}</h2>
          <ul className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
            {nearby.items.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="surface-card link-card !gap-0.5 !p-4">
                  <span className="font-medium tabular-nums">{n.amount}</span>
                  <span className="text-[0.875rem] text-muted tabular-nums">{n.sub}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-[0.9375rem] font-medium">
            {nearby.prev ? <Link href={nearby.prev.href} className={link}><ArrowLeft className="h-4 w-4" aria-hidden />{nearby.prev.label}</Link> : <span />}
            {nearby.next && <Link href={nearby.next.href} className={link}>{nearby.next.label}<ArrowRight className="h-4 w-4" aria-hidden /></Link>}
          </div>
          <Link href={nearby.index.href} className={`mt-4 text-[0.9375rem] font-medium ${link}`}>{nearby.index.label} <ArrowRight className="h-4 w-4" aria-hidden /></Link>
        </aside>
      </div>

      <section className="mx-auto mt-24 max-w-[1240px] px-5 sm:px-8 lg:mt-32" aria-labelledby="faq-heading">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div id="faq-heading"><SectionHeading kicker="Questions">{props.faqTitle}, <em>answered.</em></SectionHeading></div>
          <Faq items={props.faq} />
        </div>
      </section>

      <AppCta {...props.cta} />
    </InnerPage>
  );
}

/** Generated notes as prose sections. */
export function Notes({ notes }: { notes: { h: string; p: string[] }[] }) {
  return notes.map((n) => (
    <section key={n.h} className="mt-12 first:mt-0">
      <h2>{n.h}</h2>
      {n.p.map((p) => <p key={p} className="mt-4">{p}</p>)}
    </section>
  ));
}
