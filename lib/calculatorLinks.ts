export type CalculatorValues = Record<string, string | number | string[]>;

const FIGURES = "#figures=";

/** Read opt-in links and older query-string links; leave unrelated URL state alone. */
export function readCalculatorLink<T extends CalculatorValues>(href: string, defaults: T) {
  const url = new URL(href);
  const fragment = url.hash.startsWith(FIGURES) ? new URLSearchParams(url.hash.slice(FIGURES.length)) : null;
  const values = { ...defaults };
  let changed = fragment !== null;
  for (const key of Object.keys(defaults)) {
    const raw = fragment?.get(key) ?? url.searchParams.get(key);
    if (url.searchParams.has(key)) {
      url.searchParams.delete(key);
      changed = true;
    }
    if (raw === null) continue;
    const fallback = defaults[key];
    (values as CalculatorValues)[key] = Array.isArray(fallback) ? raw.split(",").filter(Boolean)
      : typeof fallback === "number" ? Math.max(0, Number(raw) || 0) : raw;
  }
  if (fragment) url.hash = "";
  return { values, cleanHref: changed ? url.href : href };
}

/** Only explicit sharing encodes inputs. A fragment isn't sent in the initial HTTP request. */
export function calculatorShareLink(href: string, values?: CalculatorValues) {
  const { origin, pathname } = new URL(href);
  if (!values || Object.keys(values).length === 0) return origin + pathname;
  const figures = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    figures.set(key, Array.isArray(value) ? value.join(",") : String(value));
  }
  return `${origin}${pathname}${FIGURES}${figures}`;
}

/** Never include calculator query strings or fragments in site telemetry. */
export function calculatorTelemetryUrl(href: string) {
  try {
    const url = new URL(href, "https://www.taxmate-app.com");
    if (url.pathname === "/calculators" || url.pathname.startsWith("/calculators/")) {
      return href.split(/[?#]/, 1)[0];
    }
  } catch {
    // Leave other SDK event URLs unchanged.
  }
  return href;
}
