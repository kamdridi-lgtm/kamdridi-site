import { createHash } from "node:crypto";

type VisitInput = {
  ip: string;
  country?: string | null;
  countryRegion?: string | null;
  city?: string | null;
  latitude?: string | null;
  longitude?: string | null;
  vercelTimezone?: string | null;
  path: string;
  referrer?: string | null;
  userAgent?: string | null;
  language?: string | null;
  clientTimezone?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
};

export type TrafficSummary = {
  hoursBack: number;
  pageviews: number;
  uniqueVisitors: number;
  countries: Array<{ country: string; pageviews: number }>;
  cities: Array<{ country: string; country_region: string | null; city: string; pageviews: number }>;
  topPaths: Array<{ path: string; pageviews: number }>;
  recent: Array<{
    id: number;
    visited_at: string;
    visitor_hash: string;
    country: string | null;
    country_region: string | null;
    city: string | null;
    vercel_timezone: string | null;
    path: string;
    referrer: string | null;
    user_agent: string | null;
    language: string | null;
    client_timezone: string | null;
    utm_source: string | null;
    utm_medium: string | null;
    utm_campaign: string | null;
  }>;
};

function supabaseConfig() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Traffic analytics storage is not configured.");
  }
  return { url: url.replace(/\/$/, ""), key };
}

function dailyVisitorHash(ip: string, userAgent: string) {
  const day = new Date().toISOString().slice(0, 10);
  return createHash("sha256").update(`${day}|${ip}|${userAgent}`).digest("hex").slice(0, 32);
}

function isLikelyBot(userAgent: string) {
  return /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|discordbot|whatsapp|telegrambot|headless|lighthouse/i.test(userAgent);
}

function numberOrNull(value?: string | null) {
  if (!value) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export async function logVisit(input: VisitInput) {
  const { url, key } = supabaseConfig();
  const userAgent = input.userAgent || "Unknown";
  const payload = {
    visitor_hash: dailyVisitorHash(input.ip || "Unknown", userAgent),
    country: input.country || null,
    country_region: input.countryRegion || null,
    city: input.city || null,
    latitude: numberOrNull(input.latitude),
    longitude: numberOrNull(input.longitude),
    vercel_timezone: input.vercelTimezone || null,
    path: input.path,
    referrer: input.referrer || null,
    user_agent: userAgent,
    language: input.language || null,
    client_timezone: input.clientTimezone || null,
    utm_source: input.utmSource || null,
    utm_medium: input.utmMedium || null,
    utm_campaign: input.utmCampaign || null,
    is_bot: isLikelyBot(userAgent)
  };

  const response = await fetch(`${url}/rest/v1/site_visits`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal"
    },
    body: JSON.stringify(payload),
    cache: "no-store"
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Traffic analytics insert failed (${response.status})${detail ? `: ${detail.slice(0, 300)}` : ""}`);
  }
}

export async function getTrafficSummary(hoursBack = 24): Promise<TrafficSummary> {
  const { url, key } = supabaseConfig();
  const boundedHours = Math.max(1, Math.min(Math.round(hoursBack || 24), 720));
  const response = await fetch(`${url}/rest/v1/rpc/get_site_traffic_summary`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ hours_back: boundedHours }),
    cache: "no-store"
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Traffic analytics query failed (${response.status})${detail ? `: ${detail.slice(0, 300)}` : ""}`);
  }

  return (await response.json()) as TrafficSummary;
}

export async function getDemographics() {
  const summary = await getTrafficSummary(720);
  return {
    countries: summary.countries.map((row) => ({ country: row.country, count: row.pageviews })),
    recent: summary.recent,
    total: summary.pageviews
  };
}
