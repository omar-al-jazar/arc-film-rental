import Link from "next/link";
import { notFound } from "next/navigation";
import GearPhoto from "@/components/rent/gear-photo";
import KitBooking from "@/components/rent/kit-booking";
import {
  availabilityFor,
  getPublicDeliveryFee,
  getPublicSet,
  listPublicDeliveryZones,
  setDayRate,
} from "@/lib/rent/catalog";
import { formatSarLocale, rentCopy } from "@/lib/rent/i18n";
import { getRentLocale } from "@/lib/rent/locale";
import { shopMetadata } from "@/lib/rent/seo";

export async function generateMetadata({ params }: PageProps<"/rent/set/[slug]">) {
  const { slug } = await params;
  const [set, locale] = await Promise.all([getPublicSet(slug), getRentLocale()]);
  const copy = rentCopy(locale);
  if (!set) return { title: copy.metaTitle };
  return shopMetadata({
    title: copy.metaKitTitle(set.name),
    description: copy.metaKitDescription(set.name),
    path: `/rent/set/${set.slug}`,
    locale,
    image: set.members[0]?.imageUrl ?? null,
  });
}

export default async function SetPage({ params }: PageProps<"/rent/set/[slug]">) {
  const { slug } = await params;
  const set = await getPublicSet(slug);
  if (!set || set.members.length === 0) notFound();

  const locale = await getRentLocale();
  const copy = rentCopy(locale);
  const [strips, deliveryFeeSar, zones] = await Promise.all([
    Promise.all(set.members.map((gear) => availabilityFor(gear))),
    getPublicDeliveryFee(),
    listPublicDeliveryZones(),
  ]);
  // The set goes out whole, so a day is free only if every lens is free.
  const days = strips[0].days.map((day, index) => ({
    date: day.date,
    booked: strips.some((strip) => strip.days[index]?.booked),
  }));
  const free = days.filter((day) => !day.booked).length;
  const photo = set.members.find((gear) => gear.imageUrl)?.imageUrl ?? null;

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-7">
      <p className="text-[13px] text-muted-foreground">
        <Link href="/rent">{copy.breadcrumbHome}</Link>
        <span className="px-1.5">/</span>
        <Link href={`/rent/gear/${set.category}`}>{copy.category[set.category]}</Link>
        <span className="px-1.5">/</span>
        <span className="text-foreground">{set.name}</span>
      </p>

      <div className="flex flex-col items-start gap-8 lg:flex-row">
        <div className="flex min-w-0 flex-1 flex-col gap-8">
          <div className="rent-product flex items-center overflow-hidden">
            <GearPhoto src={photo} />
          </div>

          <div className="flex flex-col gap-3">
            <p className="text-[13px] font-semibold text-[var(--daylight)]">{copy.freeDays(free, days.length)}</p>
            <h1 className="font-heading text-3xl font-bold">{set.name}</h1>
            {set.descriptionAr && locale === "ar" ? (
              <p className="max-w-[62ch] text-base text-muted-foreground">{set.descriptionAr}</p>
            ) : null}
          </div>

          <section className="flex flex-col gap-3">
            <h2 className="font-heading text-lg">{copy.whatArrives}</h2>
            <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border">
              {set.members.map((gear) => (
                <li key={gear.barcode} className="flex items-center justify-between gap-3 bg-card px-4 py-3">
                  <Link href={`/rent/${gear.barcode}`} className="hover:underline">
                    {gear.name}
                  </Link>
                  <span className="text-sm text-muted-foreground">
                    {copy.singleLens}: {formatSarLocale(gear.dayRateSar, "[RATE]", locale)} {copy.perDay}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="w-full lg:sticky lg:top-6 lg:w-[340px]">
          <KitBooking
            pieces={set.members.map((gear) => ({ barcode: gear.barcode, dayRateSar: gear.dayRateSar }))}
            set={{ slug: set.slug, rateSar: set.setRateSar ?? setDayRate(set) }}
            zones={zones}
            fallbackFeeSar={deliveryFeeSar}
            days={days}
            locale={locale}
          />
        </div>
      </div>
    </main>
  );
}
