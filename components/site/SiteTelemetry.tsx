"use client";

import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { calculatorTelemetryUrl } from "@/lib/calculatorLinks";

function redactCalculatorUrl<T extends { url: string }>(event: T): T {
  return { ...event, url: calculatorTelemetryUrl(event.url) };
}

export function SiteTelemetry() {
  return <>
    <Analytics beforeSend={redactCalculatorUrl} />
    <SpeedInsights beforeSend={redactCalculatorUrl} />
  </>;
}
