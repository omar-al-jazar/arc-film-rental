import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { listPublicGear, listPublicSets, presentPublicGear } from "@/lib/rent/catalog";

const SITE = "https://arcfilmrental.com";

/** The public shop for search engines: home, the three category pages, one kit page per piece. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Built per request: the Docker build has no database.
  await connection();
  const [gear, sets] = await Promise.all([listPublicGear(), listPublicSets()]);
  const kits = presentPublicGear(gear).map(({ item }) => item.barcode);
  return [
    { url: `${SITE}/rent`, changeFrequency: "weekly", priority: 1 },
    ...["camera", "lighting", "grip"].map((category) => ({
      url: `${SITE}/rent/gear/${category}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...sets.map((set) => ({ url: `${SITE}/rent/set/${set.slug}`, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...kits.map((barcode) => ({ url: `${SITE}/rent/${barcode}`, changeFrequency: "weekly" as const, priority: 0.6 })),
  ];
}
