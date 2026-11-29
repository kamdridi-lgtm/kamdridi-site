import { NextResponse } from "next/server";
import { logVisit } from "@/lib/tracker";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function clean(value: unknown, max = 500) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, max);
}

function decodeHeader(value: string | null) {
  if (!value) return null;
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const path = clean(body.path, 500) || "/";

    // Keep private/admin activity out of audience analytics.
    if (path.startsWith("/label/admin") || path.startsWith("/label/system-access") || path.startsWith("/api/")) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    const forwardedFor = req.headers.get("x-forwarded-for") || "";
    const ip = forwardedFor.split(",")[0]?.trim() || "Unknown";

    await logVisit({
      ip,
      country: decodeHeader(req.headers.get("x-vercel-ip-country")),
      countryRegion: decodeHeader(req.headers.get("x-vercel-ip-country-region")),
      city: decodeHeader(req.headers.get("x-vercel-ip-city")),
      latitude: req.headers.get("x-vercel-ip-latitude"),
      longitude: req.headers.get("x-vercel-ip-longitude"),
      vercelTimezone: decodeHeader(req.headers.get("x-vercel-ip-timezone")),
      path,
      referrer: clean(body.referrer, 1000) || req.headers.get("referer"),
      userAgent: req.headers.get("user-agent"),
      language: clean(body.language, 100),
      clientTimezone: clean(body.clientTimezone, 120),
      utmSource: clean(body.utmSource, 200),
      utmMedium: clean(body.utmMedium, 200),
      utmCampaign: clean(body.utmCampaign, 200)
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("[Traffic Tracker]", error);
    return NextResponse.json({ ok: false, error: "Traffic analytics unavailable." }, { status: 503 });
  }
}
