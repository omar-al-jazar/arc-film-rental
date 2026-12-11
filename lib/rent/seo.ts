import type { Metadata } from "next";
import type { RentLocale } from "@/lib/rent/i18n";
import { normalizeWhatsappDigits } from "@/lib/rent/whatsapp";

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

export const BUSINESS_EMAIL = "rakan@arcfilmrental.com";

/**
 * schema.org LocalBusiness for the shop home page, so search engines and AI
 * answers can name the business, where it is and how to reach it. Address and
 * pin are from OpenStreetMap for Omar's map link; open 24 hours, every day.
 * No building number (Saudi National Address) until the owner gives it.
 */
export function localBusinessJsonLd({ whatsapp, description }: { whatsapp: string | null; description: string }) {
  const site = "https://arcfilmrental.com";
  const phone = whatsapp ? normalizeWhatsappDigits(whatsapp) : null;
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${site}/#business`,
    name: "ARC",
    alternateName: "ARC Film Rental",
    description,
    url: `${site}/rent`,
    logo: `${site}/lighting-mark.png`,
    image: `${site}/og.png`,
    email: BUSINESS_EMAIL,
    ...(phone ? { telephone: `+${phone}` } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: "Al Aqtar Street, Ad Duraihimiyah",
      addressLocality: "Riyadh",
      postalCode: "12791",
      addressCountry: "SA",
    },
    geo: { "@type": "GeoCoordinates", latitude: 24.59032, longitude: 46.69236 },
    hasMap: "https://www.google.com/maps?q=24.59032,46.69236",
    areaServed: { "@type": "City", name: "Riyadh" },
    currenciesAccepted: "SAR",
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "00:00",
      closes: "23:59",
    },
  };
}

/** JSON for a <script type="application/ld+json">; `<` is escaped so the JSON can't close the tag. */
export function jsonLdScript(data: object) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
