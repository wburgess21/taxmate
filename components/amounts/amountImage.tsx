import { ImageResponse } from "next/og";
import { MARK_RATIO, markSvg } from "@/lib/coins/markSvg";

export const AMOUNT_IMAGE_SIZE = { width: 1200, height: 630 };

const MARK = `data:image/svg+xml;base64,${Buffer.from(markSvg()).toString("base64")}`;

/** A salary or profit page's link preview: the amount as the headline and its figures on a card, in the calculator previews' style. */
export function amountImage({ kicker, headline, line, cardTitle, rows }: { kicker: string; headline: [string, string]; line: string; cardTitle: string; rows: [string, string][] }) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", gap: 56, padding: "0 80px", color: "#fff", background: "linear-gradient(135deg, #005424, #00351a)" }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 26, color: "#ddad44" }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain <img>, not next/image. */}
            <img src={MARK} width={44} height={Math.round(44 * MARK_RATIO)} alt="" />
            <span>{kicker}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 96, lineHeight: 1.02, marginTop: 26, letterSpacing: -3 }}>
            <span>{headline[0]}</span>
            <span style={{ color: "#ddad44" }}>{headline[1]}</span>
          </div>
          <div style={{ fontSize: 28, marginTop: 26, color: "rgba(255,255,255,0.8)", lineHeight: 1.35 }}>{line}</div>
        </div>
        <div style={{ width: 360, display: "flex", flexDirection: "column", padding: 30, borderRadius: 28, background: "#f8f6f1", color: "#0f1712" }}>
          <div style={{ fontSize: 17, letterSpacing: 1.6, color: "#5d6761", marginBottom: 10, textTransform: "uppercase" }}>{cardTitle}</div>
          {rows.map(([label, value], i) => (
            <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "14px 0", fontSize: 23, borderTop: "1px solid #e6e2d9", borderBottom: i === rows.length - 1 ? "1px solid #e6e2d9" : "0" }}>
              <span style={{ color: "#5d6761" }}>{label}</span>
              <span style={{ fontWeight: 600 }}>{value}</span>
            </div>
          ))}
        </div>
      </div>
    ),
    AMOUNT_IMAGE_SIZE,
  );
}
