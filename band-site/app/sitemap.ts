import type { MetadataRoute } from "next";
import { siteMeta } from "@/data/site";
import { discoveryMarketRoutes, discoveryRegionRoutes, discoveryRoutes, discoveryTrackRoutes } from "@/data/discovery";

export default function sitemap(): MetadataRoute.Sitemap {
  let baseUrl = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || siteMeta.domain.trim());
  if (baseUrl && !baseUrl.startsWith("http")) {
    baseUrl = `https://${baseUrl}`;
  }
  baseUrl = baseUrl.replace(/\/$/, "");

  const routes = [
    "/",
    "/industry",
    "/discover",
    "/radio",
    "/sync",
    "/festival-booking",
    "/press",
    "/our-lost-dreams",
    "/music",
    "/releases",
    "/roster",
    "/releases/salieris-hands",
    "/media",
    "/news",
    "/band",
    "/tour",
    "/live",
    "/store",
    "/buy",
    "/contact",
    "/fan-club",
    "/games",
    "/visual-album",
    "/who-is-kam-dridi",
    "/australia",
    "/japan",
    "/new-zealand",
    "/app/war-machines-jp",
    "/label",
    "/label/ai-artists",
    "/label/ai-artists/iron-county-ghosts",
    "/iron-county-ghosts",
    "/iron-county-ghosts/music",
    "/iron-county-ghosts/lyrics",
    "/iron-county-ghosts/photos",
    "/iron-county-ghosts/epk",
    "/iron-county-ghosts/contact",
    ...discoveryRegionRoutes,
    ...discoveryMarketRoutes,
    ...discoveryTrackRoutes,
    ...discoveryRoutes
  ];

  return [...new Set(routes)].map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency:
      route === "/" ||
      route === "/industry" ||
      route === "/discover" ||
      route === "/radio" ||
      route === "/sync" ||
      route === "/festival-booking" ||
      route.startsWith("/discover/")
        ? "weekly"
        : "monthly",
    priority:
      route === "/"
        ? 1
        : ["/industry", "/discover", "/radio", "/sync", "/festival-booking", "/press", "/our-lost-dreams"].includes(route)
          ? 0.95
          : route.startsWith("/discover/")
            ? 0.86
            : route === "/music" || route === "/band" || route === "/media"
              ? 0.9
              : 0.7
  }));
}
