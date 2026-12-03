import { Trash2 } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";
import { removeFromCart } from "@/app/actions/rent-cart-actions";
import GearPhoto from "@/components/rent/gear-photo";
import KitBooking from "@/components/rent/kit-booking";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { getCart, getLastHold } from "@/lib/rent/cart";
import {
  availabilityFor,
  getPublicDeliveryFee,
  getPublicGear,
  listPublicDeliveryZones,
} from "@/lib/rent/catalog";
import { shopPhoto } from "@/lib/rent/cutouts";
import { RIYADH } from "@/lib/rent/dates";
import { formatSarLocale, rentCopy } from "@/lib/rent/i18n";
import { getRentLocale } from "@/lib/rent/locale";

export async function generateMetadata() {
  const locale = await getRentLocale();
  return { title: `${rentCopy(locale).cart} — ARC` };
}

export default async function CartPage() {
  await connection();
  const locale = await getRentLocale();
  const copy = rentCopy(locale);
  const [cart, lastHold] = await Promise.all([getCart(), getLastHold()]);
  const pieces = (await Promise.all(cart.map((code) => getPublicGear(code)))).filter((gear) => gear != null);

  if (pieces.length === 0) {
    const held = lastHold && new Date(lastHold.heldUntil) > new Date() ? lastHold : null;
    return (
      <main className="mx-auto flex w-full max-w-xl flex-col items-start gap-5 px-6 py-16">
        <h1 className="font-heading text-4xl font-bold">{copy.cart}</h1>
        {held ? (
          <div className="flex w-full flex-col gap-3">
            <Alert>
              <AlertDescription>
                {copy.heldUntil(
                  new Intl.DateTimeFormat(locale === "ar" ? "ar-SA-u-nu-latn" : "en-GB", {
                    timeZone: RIYADH,
                    hour: "2-digit",
                    minute: "2-digit",
                    day: "numeric",
                    month: "short",
                  }).format(new Date(held.heldUntil))
                )}
              </AlertDescription>
            </Alert>
            {held.whatsappUrl ? (
              <>
                <a
                  href={held.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants({ className: "h-12 w-full text-base" })}
                >
                  {copy.openWhatsapp}
                </a>
                <p className="text-center text-xs text-muted-foreground">{copy.openWhatsappHint}</p>
              </>
            ) : null}
          </div>
        ) : (
          <>
            <p className="text-lg text-muted-foreground">{copy.cartEmpty}</p>
            <Link href="/rent/gear" className={buttonVariants({ className: "h-12 px-6 text-base" })}>
              {copy.heroCta}
            </Link>
          </>
        )}
      </main>
    );
  }

  const [strips, deliveryFeeSar, zones] = await Promise.all([
    Promise.all(pieces.map((gear) => availabilityFor(gear))),
    getPublicDeliveryFee(),
    listPublicDeliveryZones(),
  ]);
  // Every piece goes out on the same dates, so a day is free only if it is free for all of them.
  const days = strips[0].days.map((day, index) => ({
    date: day.date,
    booked: strips.some((strip) => strip.days[index]?.booked),
  }));

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-10">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-4xl font-bold">{copy.cart}</h1>
        <p className="text-muted-foreground">{copy.cartPieces(pieces.length)}</p>
      </div>
      <div className="flex flex-col items-start gap-8 lg:flex-row">
        <ul className="flex w-full min-w-0 flex-1 flex-col divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          {pieces.map((gear) => (
            <li key={gear.barcode} className="flex items-center gap-4 p-4">
              <div className="flex size-20 shrink-0 items-center overflow-hidden rounded-lg border border-border bg-[var(--product-paper)]">
                <GearPhoto src={shopPhoto(gear.barcode, gear.imageUrl)} className="size-full object-contain p-1" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <Link href={`/rent/${gear.barcode}`} className="truncate font-heading text-lg font-bold hover:underline">
                  {gear.name}
                </Link>
                <p className="text-sm text-primary">
                  {formatSarLocale(gear.dayRateSar, "[RATE]", locale)} {copy.perDay}
                </p>
              </div>
              <form action={removeFromCart.bind(null, gear.barcode)}>
                <button
                  type="submit"
                  aria-label={`${copy.remove}: ${gear.name}`}
                  title={copy.remove}
                  className="inline-flex size-10 items-center justify-center rounded-full text-red-600 transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-red-600"
                >
                  <Trash2 className="size-5" aria-hidden />
                </button>
              </form>
            </li>
          ))}
        </ul>
        <div className="w-full lg:sticky lg:top-6 lg:w-[340px]">
          <KitBooking
            pieces={pieces.map((gear) => ({ barcode: gear.barcode, dayRateSar: gear.dayRateSar }))}
            fromCart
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
