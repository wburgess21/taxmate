import type { ReactNode } from "react";

/**
 * A card of figures: the first column labels each row, the rest are right-aligned numbers. Columns listed in
 * `phoneHidden` are left out on phones, so the table fits without scrolling sideways.
 */
export function FigureTable({ caption, head, rows, strongLast = false, phoneHidden = [] }: { caption: string; head: string[]; rows: ReactNode[][]; strongLast?: boolean; phoneHidden?: number[] }) {
  const cls = (i: number) => [i ? "num" : "", phoneHidden.includes(i) ? "max-sm:hidden" : ""].join(" ").trim();
  return (
    <div className="surface-card p-4 sm:p-8">
      <div className="table-wrap">
        <table className="data-table figure-table">
          <caption className="mb-4 text-left text-[0.9375rem] leading-relaxed text-muted">{caption}</caption>
          <thead><tr>{head.map((h, i) => <th key={i} scope="col" className={cls(i)}>{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((r, ri) => {
              const strong = strongLast && ri === rows.length - 1;
              return (
                <tr key={ri} className={strong ? "font-semibold" : ""}>
                  {r.map((c, i) => i ? <td key={i} className={cls(i)}>{c}</td> : <th key={i} scope="row" className="font-medium">{c}</th>)}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
