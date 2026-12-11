import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import CrewRequest from "@/components/rent/crew-request";
import RentHero from "@/components/rent/rent-hero";
import { getPublicBusinessWhatsapp, listPublicGear, presentPublicGear } from "@/lib/rent/catalog";
import { rentCopy } from "@/lib/rent/i18n";
import { getRentLocale } from "@/lib/rent/locale";
import { jsonLdScript, localBusinessJsonLd, shopMetadata } from "@/lib/rent/seo";
import type { EquipmentCategory } from "@/lib/supabase/types";
import alexaCutout from "@/public/gear/CAM-0005.png";
import pantherCutout from "@/public/gear/GRP-0040.png";
import stormCutout from "@/public/gear/LGT-0033.png";

const ORDER: EquipmentCategory[] = ["camera", "lighting", "grip"];

// The piece that stands for each category on the home page, cut out of its photo. shortcut: fixed barcodes; swap here to change a cover.
const COVERS: Record<EquipmentCategory, { barcode: string; image: StaticImageData }> = {
  camera: { barcode: "CAM-0005", image: alexaCutout },
  lighting: { barcode: "LGT-0033", image: stormCutout },
  grip: { barcode: "GRP-0040", image: pantherCutout },
};

export async function generateMetadata() {
  const locale = await getRentLocale();
  const copy = rentCopy(locale);
  return shopMetadata({ title: copy.metaTitle, description: copy.metaDescription, path: "/rent", locale });
}

export default async function RentIndexPage() {
  await connection();
  const locale = await getRentLocale();
  const copy = rentCopy(locale);
  // The crew request goes out on WhatsApp; without a business number the section has nowhere to send it.
  const [gear, whatsapp] = await Promise.all([listPublicGear(), getPublicBusinessWhatsapp().catch(() => null)]);
  const tiles = ORDER.map((category) => {
    const items = gear.filter((item) => item.category === category);
    const cover = items.find((item) => item.barcode === COVERS[category].barcode);
    return { category, count: presentPublicGear(items).length, cover };
  }).filter((tile) => tile.count > 0);

  const business = localBusinessJsonLd({ whatsapp, description: copy.metaDescription });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(business) }} />
      <RentHero copy={copy} />
      <section id="categories" className="rent-chapter border-t border-border">
        <div className="mx-auto flex w-full max-w-[90rem] flex-col gap-8 px-6 py-14 lg:px-10 lg:py-20">
          <h2 className="font-heading text-4xl leading-none font-bold sm:text-5xl">{copy.browseByCategory}</h2>
          <ul className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {tiles.map((tile) => (
              <li key={tile.category}>
                <Link
                  href={`/rent/gear/${tile.category}`}
                  className="rent-tile group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-[var(--product-paper)]"
                >
                  <div className="rent-tile-stage">
                    {tile.cover ? (
                      <Image
                        src={COVERS[tile.category].image}
                        alt={tile.cover.name}
                        sizes="(min-width: 768px) 30vw, 90vw"
                        className="rent-tile-image"
                      />
                    ) : null}
                  </div>
                  <div className="flex items-end justify-between gap-4 border-t border-border p-5">
                    <div className="flex flex-col gap-1">
                      <span className="font-heading text-3xl leading-tight font-bold">{copy.category[tile.category]}</span>
                      <span className="text-muted-foreground">{copy.pieceCount(tile.count)}</span>
                    </div>
                    <span
                      aria-hidden
                      className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:-translate-x-1 ltr:group-hover:translate-x-1 ltr:rotate-180"
                    >
                      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M19 12H5M11 6l-6 6 6 6" />
                      </svg>
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      {whatsapp ? (
        <section id="crew" className="rent-chapter crew-scene isolate overflow-hidden">
          {/* Stock footage: Elias Cherian on Pexels (free licence), two clips joined into one loop. Decorative, so muted and hidden from screen readers. */}
          <video
            className="crew-scene-video"
            src="/crew/on-set.mp4"
            poster="/crew/on-set.jpg"
            autoPlay
            muted
            loop
            playsInline
            aria-hidden="true"
          />
          <div className="relative mx-auto flex w-full max-w-[90rem] flex-col gap-8 px-6 py-14 lg:px-10 lg:py-20">
            <div className="flex flex-col gap-3">
              <h2 className="font-heading text-4xl leading-none font-bold sm:text-5xl">{copy.crewHeading}</h2>
              <p className="crew-scene-muted max-w-[52ch] text-lg">{copy.crewSupport}</p>
            </div>
            <CrewRequest locale={locale} whatsapp={whatsapp} />
          </div>
        </section>
      ) : null}
    </>
  );
}
