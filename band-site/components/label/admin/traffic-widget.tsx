"use client";

import { useEffect, useState } from "react";

type Traffic = {
  hoursBack: number;
  pageviews: number;
  uniqueVisitors: number;
  countries: Array<{ country: string; pageviews: number }>;
  cities: Array<{ country: string; country_region: string | null; city: string; pageviews: number }>;
  topPaths: Array<{ path: string; pageviews: number }>;
  recent: Array<{
    id: number;
    visited_at: string;
    country: string | null;
    country_region: string | null;
    city: string | null;
    vercel_timezone: string | null;
    path: string;
    referrer: string | null;
    language: string | null;
    client_timezone: string | null;
    utm_source: string | null;
    utm_medium: string | null;
    utm_campaign: string | null;
  }>;
};

function referrerLabel(value: string | null) {
  if (!value) return "Direct / unknown";
  try {
    const url = new URL(value);
    return url.hostname.replace(/^www\./, "");
  } catch {
    return value.slice(0, 60);
  }
}

export function TrafficWidget() {
  const [hours, setHours] = useState(24);
  const [traffic, setTraffic] = useState<Traffic | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setError("");

    fetch(`/api/label/admin/traffic?hours=${hours}`, { cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || "Traffic analytics unavailable.");
        if (!cancelled) setTraffic(payload.traffic);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Traffic analytics unavailable.");
      });

    return () => {
      cancelled = true;
    };
  }, [hours]);

  return (
    <section className="label-panel block">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-[#f4c66a]">Traffic Intelligence</p>
          <h2 className="mt-2 font-display text-3xl uppercase tracking-[0.08em] text-white">Real Visitors</h2>
          <p className="mt-2 text-sm text-stone-400">
            First-party pageviews, approximate unique visitors, locations, referrals and entry paths.
          </p>
        </div>
        <div className="flex gap-2">
          {[
            [24, "24H"],
            [168, "7D"],
            [720, "30D"]
          ].map(([value, label]) => (
            <button
              key={value}
              onClick={() => setHours(Number(value))}
              className={`rounded border px-3 py-2 text-[10px] font-black tracking-widest ${
                hours === value ? "border-[#f4c66a] text-[#f4c66a]" : "border-white/10 text-stone-500"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {error ? <p className="mt-5 rounded border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">{error}</p> : null}

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-white/10 p-4">
          <p className="text-[10px] uppercase tracking-[0.22em] text-stone-500">Pageviews</p>
          <p className="mt-2 font-display text-4xl text-white">{traffic?.pageviews ?? "—"}</p>
        </div>
        <div className="rounded-xl border border-white/10 p-4">
          <p className="text-[10px] uppercase tracking-[0.22em] text-stone-500">Approx. unique visitors</p>
          <p className="mt-2 font-display text-4xl text-white">{traffic?.uniqueVisitors ?? "—"}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.22em] text-stone-500">Top Locations</p>
          <div className="mt-3 grid gap-2">
            {(traffic?.cities || []).slice(0, 8).map((row) => (
              <div key={`${row.country}-${row.country_region}-${row.city}`} className="flex items-center justify-between rounded-lg border border-white/10 p-3 text-sm">
                <span>{row.city}{row.country ? `, ${row.country}` : ""}</span>
                <span className="text-[#f4c66a]">{row.pageviews}</span>
              </div>
            ))}
            {traffic && traffic.cities.length === 0 ? <p className="text-sm text-stone-500">No location data yet.</p> : null}
          </div>
        </div>

        <div>
          <p className="text-[10px] uppercase tracking-[0.22em] text-stone-500">Top Pages</p>
          <div className="mt-3 grid gap-2">
            {(traffic?.topPaths || []).slice(0, 8).map((row) => (
              <div key={row.path} className="flex items-center justify-between gap-3 rounded-lg border border-white/10 p-3 text-sm">
                <span className="min-w-0 truncate">{row.path}</span>
                <span className="shrink-0 text-[#f4c66a]">{row.pageviews}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <p className="text-[10px] uppercase tracking-[0.22em] text-stone-500">Recent Visitors</p>
          <div className="mt-3 grid gap-2">
            {(traffic?.recent || []).slice(0, 10).map((row) => (
              <div key={row.id} className="rounded-lg border border-white/10 p-3 text-xs">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-bold text-white">{row.city || "Unknown city"}{row.country ? ` · ${row.country}` : ""}</span>
                  <span className="shrink-0 text-stone-500">{new Date(row.visited_at).toLocaleString()}</span>
                </div>
                <p className="mt-1 truncate text-stone-300">{row.path}</p>
                <p className="mt-1 truncate text-stone-500">Ref: {referrerLabel(row.referrer)}</p>
                {(row.utm_source || row.utm_campaign) ? (
                  <p className="mt-1 truncate text-[#f4c66a]">
                    UTM: {[row.utm_source, row.utm_medium, row.utm_campaign].filter(Boolean).join(" / ")}
                  </p>
                ) : null}
              </div>
            ))}
            {traffic && traffic.recent.length === 0 ? <p className="text-sm text-stone-500">Waiting for the first real public visit.</p> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
