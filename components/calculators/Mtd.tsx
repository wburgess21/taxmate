"use client";

import { useId } from "react";
import { RULES, gbp, mtdStart, parseMtdIncome, type MtdTaxYear } from "@/lib/taxRules";
import { Note, ResultHero, ResultRows, Warning, useQueryState } from "./fields";
import { Calc } from "./shared";

const queryKeys = {
  "2024/25": "income2024",
  "2025/26": "income2025",
  "2026/27": "income2026",
} as const satisfies Record<MtdTaxYear, string>;

function YearIncomeField({ year, value, onChange }: {
  year: MtdTaxYear; value: string; onChange: (value: string) => void;
}) {
  const id = useId();
  const invalid = value.trim() !== "" && parseMtdIncome(value) === undefined;
  return (
    <div className="field">
      <label htmlFor={id} className="field-label">{year} tax return</label>
      <div className="field-box">
        <span className="field-affix mr-1.5" aria-hidden>£</span>
        <input id={id} name={queryKeys[year]} type="text" inputMode="decimal" autoComplete="off"
          placeholder="Not entered" value={value} aria-invalid={invalid || undefined}
          aria-describedby={invalid ? `${id}-error` : undefined}
          onChange={(event) => onChange(event.currentTarget.value)} />
      </div>
      {invalid && <p id={`${id}-error`} className="field-hint">Enter a valid amount of £0 or more.</p>}
    </div>
  );
}

export function MtdCalculator() {
  const [s, set] = useQueryState({ income2024: "", income2025: "", income2026: "", trading: "", property: "" });
  const incomeByYear = {
    "2024/25": parseMtdIncome(s.income2024),
    "2025/26": parseMtdIncome(s.income2025),
    "2026/27": parseMtdIncome(s.income2026),
  };
  const anyEntered = Object.values(incomeByYear).some((income) => income !== undefined);
  const { match, income, missing } = mtdStart(incomeByYear);
  const legacyTrading = parseMtdIncome(s.trading);
  const legacyProperty = parseMtdIncome(s.property);
  const legacyFigures = [
    legacyTrading === undefined ? null : `${gbp(legacyTrading, !Number.isInteger(legacyTrading))} turnover`,
    legacyProperty === undefined ? null : `${gbp(legacyProperty, !Number.isInteger(legacyProperty))} property income`,
  ].filter(Boolean).join(" and ");

  let headline = "Enter your income";
  let summary = "Add qualifying income for at least one return to get started.";
  if (match && income !== undefined) {
    headline = `${missing.length ? "By " : ""}6 April ${match.from}`;
    summary = `${gbp(income, !Number.isInteger(income))} on your ${match.basedOn} return is over the ${gbp(match.over)} threshold.`;
    if (missing.length) summary += ` An earlier start may apply. Check ${missing.join(" and ")} to find out.`;
  } else if (anyEntered) {
    headline = missing.length ? "More years to check" : "No start date";
    summary = missing.length
      ? `None of the amounts entered exceed their thresholds. Check ${missing.join(" and ")} before ruling out a start date.`
      : "None of the amounts entered exceed the published thresholds for these three tax years.";
  }

  return (
    <Calc
      shareValues={s}
      inputs={<>
        <p className="field-hint">For each return, enter your gross self-employment turnover plus gross property income, before expenses. Enter £0 if you had none. Leave a year blank if you don’t know.</p>
        {legacyFigures && !anyEntered && (
          <Warning>This older link includes {legacyFigures} without a tax year. Enter the qualifying total under the right return.</Warning>
        )}
        {RULES.mtd.map(({ basedOn }) => (
          <YearIncomeField key={basedOn} year={basedOn} value={s[queryKeys[basedOn]]} onChange={set(queryKeys[basedOn])} />
        ))}
      </>}
      results={<>
        <ResultHero label="Making Tax Digital for Income Tax" value={headline} sub={summary} />
        <ResultRows rows={RULES.mtd.map((rule) => ({
          label: `Over ${gbp(rule.over)} on your ${rule.basedOn} return`,
          value: `6 April ${rule.from}`,
          strong: match?.from === rule.from,
        }))} />
        <Note>HMRC uses the earliest return that crosses its own threshold. Employment income and pensions don’t count, and this checker doesn’t assess exemptions. Once you’re in, you keep digital records in compatible software, send a quarterly update to HMRC, and file your return through the same software by 31 January.</Note>
      </>}
    />
  );
}
