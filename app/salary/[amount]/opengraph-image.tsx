import { ImageResponse } from "next/og";
import { SALARIES, salaryFacts } from "@/lib/salaries";
import { MARK_RATIO, markSvg } from "@/lib/coins/markSvg";
import { RULES, gbp } from "@/lib/taxRules";

export const alt = "A UK salary after tax, from TaxMate";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const generateStaticParams = () => SALARIES.map((s) => ({ amount: String(s) }));

const MARK = `data:image/svg+xml;base64,${Buffer.from(markSvg()).toString("base64")}`;

/** Each salary's link preview: the salary as the headline and its take-home figures, in the calculator previews' style. */
export default async function Image({ params }: { params: Promise<{ amount: string }> }) {
  const f = salaryFacts(Number((await params).amount));
  const rows: [string, string][] = [
    ["A year", gbp(f.keep)],
    ["A month", gbp(f.keep / 12)],
    ["A week", gbp(f.keep / 52)],
    ["Tax and NI", gbp(f.deducted)],
  ];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", gap: 56, padding: "0 80px", color: "#fff", background: "linear-gradient(135deg, #005424, #00351a)" }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 26, color: "#ddad44" }}>
            <img src={MARK} width={44} height={Math.round(44 * MARK_RATIO)} alt="" />
            <span>TaxMate · Salary after tax · {RULES.taxYear}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 96, lineHeight: 1.02, marginTop: 26, letterSpacing: -3 }}>
            <span>{gbp(f.salary)}</span>
            <span style={{ color: "#ddad44" }}>after tax.</span>
          </div>
          <div style={{ fontSize: 28, marginTop: 26, color: "rgba(255,255,255,0.8)", lineHeight: 1.35 }}>
            {`${gbp(f.keep / 12)} a month in England, Wales and Northern Ireland.`}
          </div>
        </div>
        <div style={{ width: 360, display: "flex", flexDirection: "column", padding: 30, borderRadius: 28, background: "#f8f6f1", color: "#0f1712" }}>
          <div style={{ fontSize: 17, letterSpacing: 1.6, color: "#5d6761", marginBottom: 10, textTransform: "uppercase" }}>Take-home pay</div>
          {rows.map(([label, value], i) => (
            <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "14px 0", fontSize: 23, borderTop: "1px solid #e6e2d9", borderBottom: i === rows.length - 1 ? "1px solid #e6e2d9" : "0" }}>
              <span style={{ color: "#5d6761" }}>{label}</span>
              <span style={{ fontWeight: 600 }}>{value}</span>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
