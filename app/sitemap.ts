import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { listPublicGear, presentPublicGear } from "@/lib/rent/catalog";

const SITE = "https://arcfilmrental.com";

/** The public shop for search engines: home, the three category pages, one kit page per piece. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Built per request: the Docker build has no database.
  await connection();
  const kits = presentPublicGear(await listPublicGear()).map(({ item }) => item.barcode);
  return [
    { url: `${SITE}/rent`, changeFrequency: "weekly", priority: 1 },
    ...["camera", "lighting", "grip"].map((category) => ({
      url: `${SITE}/rent/gear/${category}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...kits.map((barcode) => ({ url: `${SITE}/rent/${barcode}`, changeFrequency: "weekly" as const, priority: 0.6 })),
  ];
}
