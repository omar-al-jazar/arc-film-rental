import type { Metadata } from "next";
import type { RentLocale } from "@/lib/rent/i18n";

/**
 * Title, description and link preview for one shop page. Every page sets the
 * whole openGraph block because a page's openGraph replaces the layout's.
 * Without `image`, the preview is the shop card in public/og.png.
 */
const SHOP_CARD = { url: "/og.png", width: 1200, height: 630, alt: "ARC — تأجير معدات تصوير بالرياض" };

export function shopMetadata({
  title,
  description,
  path,
  locale,
  image,
}: {
  title: string;
  description: string;
  path: string;
  locale: RentLocale;
  image?: string | null;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: "ARC",
      locale: locale === "ar" ? "ar_SA" : "en_US",
      type: "website",
      images: [image ?? SHOP_CARD],
    },
    twitter: { card: "summary_large_image", title, description, images: [image ?? SHOP_CARD] },
  };
}
