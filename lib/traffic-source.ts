/**
 * First-touch traffic source for orders.
 *
 * Captures gclid / utm_* from the landing URL and keeps them in localStorage
 * for 30 days, so the admin can see which channel brought an order even when
 * the visitor declined marketing cookies. The data stays in our own database
 * and is never sent to any ad platform.
 */

const STORAGE_KEY = "paperok_traffic_source";
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

export interface TrafficSource {
  gclid?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  referrer?: string;
  landing_page?: string;
  captured_at: string;
}

const PARAM_KEYS = [
  "gclid",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
] as const;

function clip(value: string, max = 200) {
  return value.length > max ? value.slice(0, max) : value;
}

/** Store the first touch we see. Later visits do not overwrite it. */
export function captureTrafficSource() {
  if (typeof window === "undefined") return;

  try {
    const params = new URLSearchParams(window.location.search);
    const found: Partial<TrafficSource> = {};

    for (const key of PARAM_KEYS) {
      const value = params.get(key);
      if (value) found[key] = clip(value);
    }

    const hasAdParams = Object.keys(found).length > 0;
    const existing = readTrafficSource();

    // Keep the first touch unless this visit carries explicit campaign params.
    if (existing && !hasAdParams) return;
    if (!hasAdParams && !document.referrer) return;

    const source: TrafficSource = {
      ...found,
      captured_at: new Date().toISOString(),
      landing_page: clip(window.location.pathname),
    };

    if (document.referrer && !document.referrer.includes(window.location.host)) {
      source.referrer = clip(document.referrer);
    }

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...source, _ts: Date.now() }),
    );
  } catch {
    // localStorage can be blocked — tracking the source is best-effort only.
  }
}

/** Read the stored first touch, or null when absent or older than 30 days. */
export function readTrafficSource(): TrafficSource | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as TrafficSource & { _ts?: number };
    if (!parsed || typeof parsed !== "object") return null;

    if (parsed._ts && Date.now() - parsed._ts > MAX_AGE_MS) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }

    const { _ts, ...source } = parsed;
    return source;
  } catch {
    return null;
  }
}
