import type { MetadataRoute } from "next";
import { siteMeta } from "@/data/site";

export default function robots(): MetadataRoute.Robots {
  let baseUrl = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || siteMeta.domain.trim());
  if (baseUrl && !baseUrl.startsWith("http")) {
    baseUrl = `https://${baseUrl}`;
  }
  baseUrl = baseUrl.replace(/\/$/, "");

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/submit", "/label/apply"]
    },
    sitemap: `${baseUrl}/sitemap.xml`
  };
}
