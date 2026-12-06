import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import RentHero from "@/components/rent/rent-hero";
import { listPublicGear, presentPublicGear } from "@/lib/rent/catalog";
import { formatSar } from "@/lib/rent/dates";
import { rentCopy } from "@/lib/rent/i18n";
import { getRentLocale } from "@/lib/rent/locale";
import { shopMetadata } from "@/lib/rent/seo";
import type { EquipmentCategory } from "@/lib/supabase/types";
import alexaCutout from "@/public/gear/CAM-0005.png";
import appleBoxCutout from "@/public/gear/GRP-0006.png";
import skyPanelCutout from "@/public/gear/LGT-0069.png";

const ORDER: EquipmentCategory[] = ["camera", "lighting", "grip"];

// Chapter leads cut out of their photos, shown floating with no frame. shortcut: keyed by barcode; a new chapter lead needs its own cutout or falls back to the white frame.
const CUTOUTS: Record<string, StaticImageData> = {
  "CAM-0005": alexaCutout,
  "LGT-0069": skyPanelCutout,
  "GRP-0006": appleBoxCutout,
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
  const gear = await listPublicGear();
  const chapters = ORDER.map((category) => {
    const pieces = presentPublicGear(gear.filter((item) => item.category === category));
    // A full-screen chapter needs a picture; fall back to the top piece only if none has one.
    return { category, count: pieces.length, lead: pieces.find((piece) => piece.item.imageUrl) ?? pieces[0] };
  }).filter((chapter) => chapter.lead);

  return (
    <>
      <RentHero copy={copy} />
      {chapters.map((chapter) => {
        const item = chapter.lead.item;
        const day = copy.perDay.replace(/^\s*\/\s*/, "");
        return (
          <section
            key={chapter.category}
            id={chapter.category}
            className="rent-chapter flex min-h-[100svh] items-center border-t border-border"
          >
            <div className="mx-auto grid w-full max-w-[90rem] grid-cols-1 items-center gap-8 px-6 py-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12 lg:px-10">
              <div className="flex min-w-0 flex-col items-start gap-5">
                <h2 className="font-heading text-5xl leading-none font-bold sm:text-7xl">
                  {copy.category[chapter.category]}
                </h2>
                <p className="font-heading text-2xl leading-tight font-bold sm:text-3xl">{item.name}</p>
                {item.dayRateSar != null ? (
                  <p className="flex items-baseline gap-2 text-lg text-primary">
                    <span dir="ltr">{formatSar(item.dayRateSar, "")}</span>
                    <span>{day}</span>
                  </p>
                ) : null}
                <div className="flex flex-wrap gap-3">
                  <Link
                    href={`/rent/${item.barcode}`}
                    className="rent-hero-action inline-flex h-12 items-center justify-center rounded-md bg-primary px-6 text-base font-semibold text-primary-foreground"
                  >
                    {copy.reserve}
                  </Link>
                  <Link
                    href={`/rent/gear/${chapter.category}`}
                    className="inline-flex h-12 items-center justify-center rounded-md border border-foreground/25 px-6 text-base font-semibold text-foreground transition-colors hover:border-foreground hover:bg-foreground/5"
                  >
                    {copy.seeAll(chapter.category, chapter.count)}
                  </Link>
                </div>
              </div>
              {CUTOUTS[item.barcode] ? (
                <div className="rent-float order-first lg:order-none">
                  <Image src={CUTOUTS[item.barcode]} alt={item.name} sizes="(min-width: 1440px) 940px, (min-width: 1024px) 66vw, 100vw" />
                </div>
              ) : (
                <div className="rent-product order-first lg:order-none">
                  {item.imageUrl ? (
                    // Vendor photos come in every shape; the white frame shows each one whole, no crop, no bars.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.imageUrl} alt={item.name} className="size-full object-contain" />
                  ) : null}
                </div>
              )}
            </div>
          </section>
        );
      })}
    </>
  );
}
