"use client";

import { useActionState, useMemo, useState } from "react";
import { reserveGear, type ReserveState } from "@/app/actions/rent-actions";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { arSA, enGB } from "react-day-picker/locale";
import { Calendar } from "@/components/ui/calendar";
import { Card } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  defaultStay,
  rentalDays,
  RIYADH,
  type Fulfilment,
} from "@/lib/rent/dates";
import { quoteCart } from "@/lib/rent/cart-rules";
import { formatSarLocale, rentCopy, type RentLocale } from "@/lib/rent/i18n";

type Day = { date: string; booked: boolean };

type DeliveryZoneOption = {
  id: number;
  slug: string;
  nameEn: string;
  nameAr: string;
  feeSar: number | null;
};

const initialState: ReserveState = {};

export type BookingPiece = { barcode: string; dayRateSar: number | null };

export default function KitBooking({
  pieces,
  fromCart = false,
  set,
  zones,
  fallbackFeeSar,
  days,
  locale,
}: {
  pieces: BookingPiece[];
  fromCart?: boolean;
  /** Booking a whole set: its slug and day rate (null = singles added up). */
  set?: { slug: string; rateSar: number | null };
  zones: DeliveryZoneOption[];
  fallbackFeeSar: number | null;
  days: Day[];
  locale: RentLocale;
}) {
  // Resolve copy here — never pass RentCopy from a Server Component (it holds functions).
  const copy = rentCopy(locale);
  const stay = defaultStay(days);
  const [start, setStart] = useState(stay?.start ?? days[0]?.date ?? "");
  const [end, setEnd] = useState(stay?.end ?? "");
  const [fulfilment, setFulfilment] = useState<Fulfilment>("delivery");
  const [zoneSlug, setZoneSlug] = useState(zones[0]?.slug ?? "");
  const [state, action, pending] = useActionState(reserveGear, initialState);

  const selectedZone = zones.find((zone) => zone.slug === zoneSlug);
  const deliveryFeeSar =
    fulfilment === "collect" ? 0 : (selectedZone?.feeSar ?? fallbackFeeSar);

  // The same cart price the server stores: rates added up, delivery fee once.
  // A set with its own rate is priced as one piece at that rate, like the server does.
  const priced = useMemo(
    () =>
      quoteCart(
        start && end ? rentalDays(start, end) : 0,
        set?.rateSar != null ? [set.rateSar] : pieces.map((piece) => piece.dayRateSar),
        fulfilment,
        deliveryFeeSar,
      ),
    [start, end, pieces, set, fulfilment, deliveryFeeSar],
  );
  const { dayRateSar } = priced;
  const firstDay = toDate(days[0]?.date ?? toIso(new Date()));
  const bookedDays = days.filter((day) => day.booked).map((day) => toDate(day.date));
  const taken = days.some((day) => day.booked && day.date >= start && day.date < end);
  const heldLabel = state.heldUntil
    ? new Intl.DateTimeFormat(locale === "ar" ? "ar-SA-u-nu-latn" : "en-GB", {
        timeZone: RIYADH,
        hour: "2-digit",
        minute: "2-digit",
        day: "numeric",
        month: "short",
      }).format(new Date(state.heldUntil))
    : null;

  const money = (amount: number | null, placeholder: string) =>
    formatSarLocale(amount, placeholder, locale);

  return (
    <Card className="h-fit w-full gap-4 p-5">
      <p className="flex items-baseline gap-2">
        <span className="font-heading text-3xl font-bold text-primary">{money(dayRateSar, "[RATE]")}</span>
        <span className="text-sm text-muted-foreground">{copy.perDay}</span>
      </p>

      {heldLabel ? (
        <div className="flex flex-col gap-3">
          <Alert>
            <AlertDescription>{copy.heldUntil(heldLabel)}</AlertDescription>
          </Alert>
          {state.whatsappUrl ? (
            <>
              <a
                href={state.whatsappUrl}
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
        <form action={action} className="flex flex-col gap-4">
          {pieces.map((piece) => (
            <input key={piece.barcode} type="hidden" name="barcode" value={piece.barcode} />
          ))}
          {fromCart ? <input type="hidden" name="fromCart" value="1" /> : null}
          {set ? <input type="hidden" name="set" value={set.slug} /> : null}
          <input type="hidden" name="fulfilment" value={fulfilment} />
          <input type="hidden" name="locale" value={locale} />
          {fulfilment === "delivery" ? (
            <input type="hidden" name="deliveryZone" value={zoneSlug} />
          ) : null}
          <input type="hidden" name="start" value={start} />
          <input type="hidden" name="end" value={end} />
          <FieldSet className="gap-2">
            <FieldLegend variant="label">{copy.chooseDates}</FieldLegend>
            <Calendar
              mode="range"
              dir={locale === "ar" ? "rtl" : "ltr"}
              locale={locale === "ar" ? arSA : enGB}
              numerals="latn"
              weekStartsOn={0}
              showOutsideDays={false}
              startMonth={firstDay}
              selected={{ from: start ? toDate(start) : undefined, to: end ? toDate(end) : undefined }}
              // First tap is pickup, second is return; a tap after a full range starts over.
              onSelect={(_range, tapped) => {
                const day = toIso(tapped);
                const spansBooked = days.some((d) => d.booked && d.date >= start && d.date < day);
                if (!start || end || day <= start || spansBooked) {
                  setStart(day);
                  setEnd("");
                } else {
                  setEnd(day);
                }
              }}
              disabled={[{ before: firstDay }, ...bookedDays]}
              modifiers={{ booked: bookedDays }}
              modifiersClassNames={{ booked: "line-through decoration-2" }}
              className="w-full bg-transparent p-0 [--cell-size:--spacing(10)]"
              classNames={{ root: "w-full" }}
            />
            <p id="date-summary" className="text-sm text-muted-foreground" aria-live="polite">
              {start && end ? (
                <>
                  {copy.pickup}: <span className="font-semibold text-foreground">{longDate(start, locale)}</span>
                  <br />
                  {copy.return}: <span className="font-semibold text-foreground">{longDate(end, locale)}</span>
                </>
              ) : start ? (
                copy.pickReturn
              ) : (
                copy.pickPickup
              )}
            </p>
          </FieldSet>

          <FieldSet className="gap-2">
            <FieldLegend variant="label">{copy.howYouGetIt}</FieldLegend>
            <ToggleGroup
              value={[fulfilment]}
              onValueChange={(value) => {
                const next = value[0];
                if (next === "delivery" || next === "collect") setFulfilment(next);
              }}
              className="w-full"
            >
              <ToggleGroupItem value="delivery" className="min-h-11 flex-1">
                {copy.deliverInRiyadh}
              </ToggleGroupItem>
              <ToggleGroupItem value="collect" className="min-h-11 flex-1">
                {copy.collect}
              </ToggleGroupItem>
            </ToggleGroup>
          </FieldSet>

          {fulfilment === "delivery" ? (
            <Field>
              <FieldLabel htmlFor="delivery-zone">{copy.deliveryZone}</FieldLabel>
              <select
                id="delivery-zone"
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={zoneSlug}
                onChange={(event) => setZoneSlug(event.target.value)}
                required
              >
                {zones.length === 0 ? (
                  <option value="">{copy.chooseZone}</option>
                ) : (
                  zones.map((zone) => (
                    <option key={zone.slug} value={zone.slug}>
                      {locale === "ar" ? zone.nameAr : zone.nameEn}
                      {zone.feeSar != null
                        ? ` — ${formatSarLocale(zone.feeSar, "", locale)}`
                        : ""}
                    </option>
                  ))
                )}
              </select>
            </Field>
          ) : null}

          <Separator />
          <div className="flex flex-col gap-2 text-sm">
            <PriceRow
              label={`${money(dayRateSar, "[RATE]")} × ${copy.daysUnit(Math.max(priced.days, 0))}`}
              value={money(priced.subtotal, "[SUBTOTAL]")}
            />
            <PriceRow
              label={fulfilment === "delivery" ? copy.feeDelivery : copy.feeCollect}
              value={money(priced.fee, "[FEE]")}
            />
            <Separator />
            <PriceRow label={copy.total} value={money(priced.total, "[TOTAL]")} strong />
            <PriceRow label={copy.vat} value={money(priced.vat, "[VAT]")} />
          </div>

          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="name">{copy.name}</FieldLabel>
              <Input id="name" name="name" autoComplete="name" required />
            </Field>
            <Field>
              <FieldLabel htmlFor="phone">{copy.phone}</FieldLabel>
              <Input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                placeholder={copy.phonePlaceholder}
                required
              />
            </Field>
          </FieldGroup>

          {state.error ? (
            <Alert>
              <AlertDescription>{state.error}</AlertDescription>
            </Alert>
          ) : null}
          {taken ? <p className="text-sm text-muted-foreground">{copy.rangeTaken}</p> : null}

          <Button
            type="submit"
            className="h-12 w-full text-base"
            disabled={pending || taken || priced.days < 1 || (fulfilment === "delivery" && !zoneSlug)}
          >
            {pending ? copy.reserving : copy.reserve}
          </Button>
          <p className="text-center text-xs text-muted-foreground">{copy.holdHint}</p>
        </form>
      )}
    </Card>
  );
}

function PriceRow({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <p className="flex items-baseline justify-between gap-3">
      <span className={strong ? "font-semibold text-foreground" : "text-muted-foreground"}>{label}</span>
      <span className={strong ? "font-heading text-xl font-bold text-primary" : "font-semibold"}>{value}</span>
    </p>
  );
}

function longDate(date: string, locale: RentLocale) {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
}

// Rental dates are plain YYYY-MM-DD Riyadh dates; the calendar works in local Date objects at midnight.
function toDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function toIso(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
