import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import RentHero from "@/components/rent/rent-hero";
import { listPublicGear, presentPublicGear } from "@/lib/rent/catalog";
import { formatSar } from "@/lib/rent/dates";
import { rentCopy } from "@/lib/rent/i18n";
import { getRentLocale } from "@/lib/rent/locale";
import type { EquipmentCategory } from "@/lib/supabase/types";
import alexaCutout from "@/public/gear/CAM-0005.png";

const ORDER: EquipmentCategory[] = ["camera", "lighting", "grip"];

// Gear cut out of its photo, shown floating with no frame. shortcut: one hand-made cutout; add more as they are made.
const CUTOUTS: Record<string, StaticImageData> = { "CAM-0005": alexaCutout };

export async function generateMetadata() {
  const locale = await getRentLocale();
  return { title: rentCopy(locale).metaTitle };
}

export default async function RentIndexPage() {
  await connection();
  const locale = await getRentLocale();
  const copy = rentCopy(locale);
  const gear = await listPublicGear();
  const chapters = ORDER.map((category) => {
    const pieces = presentPublicGear(gear.filter((item) => item.category === category));
    // A full-screen chapter needs a picture; fall back to the top piece only if none has one.
    return { category, lead: pieces.find((piece) => piece.item.imageUrl) ?? pieces[0] };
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
            <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-6 py-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
              <div className="flex min-w-0 flex-col items-start gap-6">
                <h2 className="font-heading text-6xl leading-none font-bold sm:text-8xl">
                  {copy.category[chapter.category]}
                </h2>
                <p className="font-heading text-3xl leading-tight font-bold sm:text-4xl">{item.name}</p>
                {item.dayRateSar != null ? (
                  <p className="flex items-baseline gap-2 text-lg text-primary">
                    <span dir="ltr">{formatSar(item.dayRateSar, "")}</span>
                    <span>{day}</span>
                  </p>
                ) : null}
                <Link
                  href={`/rent/${item.barcode}`}
                  className="rent-hero-action inline-flex h-12 items-center justify-center rounded-md bg-primary px-6 text-base font-semibold text-primary-foreground"
                >
                  {copy.reserve}
                </Link>
              </div>
              {CUTOUTS[item.barcode] ? (
                <div className="rent-float order-first lg:order-none">
                  <Image src={CUTOUTS[item.barcode]} alt={item.name} sizes="(min-width: 1024px) 600px, 92vw" />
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
