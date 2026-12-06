import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { addToCart } from "@/app/actions/rent-cart-actions";
import GearPhoto from "@/components/rent/gear-photo";
import { getCart } from "@/lib/rent/cart";
import { listPublicGear, listPublicSets, presentPublicGear, setDayRate } from "@/lib/rent/catalog";
import { formatSar } from "@/lib/rent/dates";
import { rentCopy } from "@/lib/rent/i18n";
import { getRentLocale } from "@/lib/rent/locale";
import { shopMetadata } from "@/lib/rent/seo";
import type { EquipmentCategory } from "@/lib/supabase/types";

const ORDER: EquipmentCategory[] = ["camera", "lighting", "grip"];

function asCategory(value: string): EquipmentCategory | null {
  return (ORDER as string[]).includes(value) ? (value as EquipmentCategory) : null;
}

export async function generateMetadata({ params }: PageProps<"/rent/gear/[category]">) {
  const category = asCategory((await params).category);
  const locale = await getRentLocale();
  const copy = rentCopy(locale);
  if (!category) return { title: copy.metaTitle };
  return shopMetadata({
    title: `${copy.category[category]} — ARC`,
    description: copy.metaDescription,
    path: `/rent/gear/${category}`,
    locale,
  });
}

export default async function CategoryPage({ params }: PageProps<"/rent/gear/[category]">) {
  const category = asCategory((await params).category);
  if (!category) notFound();
  await connection();
  const locale = await getRentLocale();
  const copy = rentCopy(locale);
  const [gear, cart, sets] = await Promise.all([listPublicGear(), getCart(), listPublicSets(category)]);
  const counts = Object.fromEntries(
    ORDER.map((c) => [c, presentPublicGear(gear.filter((item) => item.category === c)).length]),
  ) as Record<EquipmentCategory, number>;
  const pieces = presentPublicGear(gear.filter((item) => item.category === category));
  const day = copy.perDay.replace(/^\s*\/\s*/, "");

  return (
    <main className="mx-auto flex w-full max-w-[90rem] flex-col gap-8 px-6 py-10 lg:px-10">
      <nav aria-label={copy.gearHeading} className="flex flex-wrap gap-2">
        {ORDER.filter((c) => counts[c] > 0).map((c) => (
          <Link
            key={c}
            href={`/rent/gear/${c}`}
            aria-current={c === category ? "page" : undefined}
            className={
              c === category
                ? "inline-flex h-10 items-center gap-2 rounded-full bg-foreground px-4 text-sm font-semibold text-background"
                : "inline-flex h-10 items-center gap-2 rounded-full border border-border px-4 text-sm font-semibold text-foreground hover:border-foreground"
            }
          >
            {copy.category[c]}
            <span className="opacity-60" dir="ltr">
              {counts[c]}
            </span>
          </Link>
        ))}
      </nav>

      <header className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h1 className="font-heading text-5xl leading-tight font-bold sm:text-6xl">{copy.category[category]}</h1>
        <p className="text-muted-foreground">{copy.pieces(pieces.length)}</p>
      </header>

      {sets.length > 0 ? (
        <section className="flex flex-col gap-4">
          <h2 className="font-heading text-2xl font-bold">{copy.setsHeading}</h2>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {sets.map((set) => {
              const rate = setDayRate(set);
              return (
                <li key={set.slug}>
                  <Link
                    href={`/rent/set/${set.slug}`}
                    className="group flex items-center gap-4 rounded-xl border border-border bg-card p-3 transition-colors hover:border-foreground/40"
                  >
                    <div className="flex size-24 shrink-0 items-center overflow-hidden rounded-lg border border-border bg-[var(--product-paper)]">
                      <GearPhoto src={set.members.find((piece) => piece.imageUrl)?.imageUrl ?? null} className="size-full object-contain p-1" />
                    </div>
                    <div className="flex min-w-0 flex-col gap-1">
                      <span className="font-heading text-lg font-bold leading-snug group-hover:underline">{set.name}</span>
                      <span className="text-sm text-muted-foreground">{copy.setOf(set.members.length)}</span>
                      {rate != null ? (
                        <span className="flex items-baseline gap-2 text-sm text-primary">
                          <span dir="ltr" className="font-semibold">{formatSar(rate, "")}</span>
                          <span>{day}</span>
                        </span>
                      ) : null}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {pieces.length === 0 ? (
        <p className="text-muted-foreground">{copy.gearEmpty}</p>
      ) : (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 xl:grid-cols-4">
          {pieces.map(({ item, count }) => (
            <li key={item.barcode} className="flex flex-col gap-3">
              <Link href={`/rent/${item.barcode}`} className="group flex flex-col gap-3">
                <div className="rent-product flex items-center overflow-hidden transition-colors group-hover:border-foreground/40">
                  <GearPhoto src={item.imageUrl} />
                </div>
                <span className="font-medium leading-snug group-hover:underline">{item.name}</span>
              </Link>
              <p className="flex items-baseline gap-2 text-sm text-primary">
                {item.dayRateSar != null ? (
                  <>
                    <span dir="ltr" className="font-semibold">
                      {formatSar(item.dayRateSar, "")}
                    </span>
                    <span>{day}</span>
                  </>
                ) : null}
                {count > 1 ? (
                  <span dir="ltr" className="text-muted-foreground">{`×${count}`}</span>
                ) : null}
              </p>
              {cart.includes(item.barcode) ? (
                <Link href="/rent/cart" className="mt-auto text-sm font-semibold text-muted-foreground hover:text-foreground">
                  {copy.inCart}
                </Link>
              ) : (
                <form action={addToCart.bind(null, item.barcode)} className="mt-auto">
                  <button
                    type="submit"
                    className="h-10 w-full rounded-md border border-border text-sm font-semibold hover:border-foreground"
                  >
                    {copy.addToCart}
                  </button>
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
