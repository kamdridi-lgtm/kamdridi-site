"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function DemographicsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/label/admin") || pathname.startsWith("/label/system-access")) {
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const payload = {
      path: pathname + window.location.search,
      referrer: document.referrer || null,
      language: navigator.language || null,
      clientTimezone: Intl.DateTimeFormat().resolvedOptions().timeZone || null,
      utmSource: params.get("utm_source"),
      utmMedium: params.get("utm_medium"),
      utmCampaign: params.get("utm_campaign")
    };

    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
      cache: "no-store",
      credentials: "omit"
    }).catch(() => {});
  }, [pathname]);

  return null;
}
