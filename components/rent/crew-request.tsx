"use client";

import { useState } from "react";
import { arSA, enGB } from "react-day-picker/locale";
import { buttonVariants } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Field, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { CREW_ROLES, crewRequestText, type CrewDepartment, type CrewSlug } from "@/lib/rent/crew";
import { riyadhToday } from "@/lib/rent/dates";
import { rentCopy, type RentLocale } from "@/lib/rent/i18n";
import { whatsappLink } from "@/lib/rent/whatsapp";

const DEPARTMENTS: CrewDepartment[] = ["camera", "lighting", "grip", "sound"];
const MAX_PER_ROLE = 9;

export default function CrewRequest({ locale, whatsapp }: { locale: RentLocale; whatsapp: string }) {
  const copy = rentCopy(locale);
  const [counts, setCounts] = useState<Partial<Record<CrewSlug, number>>>({});
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [note, setNote] = useState("");
  const firstDay = toDate(riyadhToday());
  const people = Object.values(counts).reduce((sum, n) => sum + (n ?? 0), 0);
  const ready = people > 0 && start && end;
  const bump = (slug: CrewSlug, by: number) =>
    setCounts((now) => ({ ...now, [slug]: Math.min(MAX_PER_ROLE, Math.max(0, (now[slug] ?? 0) + by)) }));

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12">
      <div className="grid grid-cols-1 content-start gap-x-8 gap-y-6 sm:grid-cols-2">
        {DEPARTMENTS.map((department) => (
          <div key={department} className="flex flex-col gap-2">
            <h3 className="crew-scene-muted text-sm font-semibold">{copy.crewDepartment[department]}</h3>
            <ul className="grid grid-cols-2 gap-2 sm:flex sm:flex-col">
              {CREW_ROLES.filter((role) => role.department === department).map((role) => {
                const n = counts[role.slug] ?? 0;
                const label = locale === "ar" ? role.ar : role.en;
                return (
                  <li
                    key={role.slug}
                    data-picked={n > 0 || undefined}
                    className="crew-role flex flex-col justify-between gap-2 rounded-xl border border-border bg-[var(--product-paper)] p-3 text-foreground sm:flex-row sm:items-center sm:gap-3 sm:py-2.5 sm:ps-4 sm:pe-2"
                  >
                    <span className="flex min-w-0 flex-col gap-1">
                      <span className="font-heading text-base leading-[1.3] font-bold sm:text-lg">{label}</span>
                      {locale === "ar" ? (
                        <span className="text-xs text-muted-foreground" dir="ltr">
                          {role.en}
                        </span>
                      ) : null}
                    </span>
                    <span className="flex shrink-0 items-center gap-1 self-end sm:self-auto">
                      {n > 0 ? (
                        <>
                          <StepButton label={copy.crewRemove(label)} onClick={() => bump(role.slug, -1)}>
                            −
                          </StepButton>
                          <span className="w-6 text-center font-semibold tabular-nums" aria-live="polite">
                            {n}
                          </span>
                        </>
                      ) : null}
                      <StepButton label={copy.crewAdd(label)} onClick={() => bump(role.slug, 1)} strong>
                        +
                      </StepButton>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        {people > 0 ? (
          // Phones: the roles list is long, so a bar sticks to the screen bottom until the dates card scrolls in.
          <a
            href="#crew-dates"
            className="sticky bottom-3 z-10 flex h-12 items-center justify-between rounded-full bg-primary px-5 text-base font-semibold text-primary-foreground shadow-lg sm:col-span-2 lg:hidden"
          >
            <span>{copy.crewPicked(people)}</span>
            <span>{copy.crewDates} ↓</span>
          </a>
        ) : null}
      </div>

      <div id="crew-dates" className="flex scroll-mt-20 flex-col gap-4 rounded-2xl border border-border bg-card p-5 text-foreground">
        <FieldSet className="gap-2">
          <FieldLegend variant="label">{copy.crewDates}</FieldLegend>
          <Calendar
            mode="range"
            dir={locale === "ar" ? "rtl" : "ltr"}
            locale={locale === "ar" ? arSA : enGB}
            numerals="latn"
            weekStartsOn={0}
            showOutsideDays={false}
            startMonth={firstDay}
            selected={{ from: start ? toDate(start) : undefined, to: end ? toDate(end) : undefined }}
            // First tap is the first shoot day, second the last (the same day works for a one-day shoot).
            onSelect={(_range, tapped) => {
              const day = toIso(tapped);
              if (!start || end || day < start) {
                setStart(day);
                setEnd("");
              } else {
                setEnd(day);
              }
            }}
            disabled={{ before: firstDay }}
            className="w-full bg-transparent p-0 [--cell-size:--spacing(9)]"
            classNames={{ root: "w-full" }}
          />
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {start && end ? (
              <span className="font-semibold text-foreground">
                {shortDate(start, locale)}
                {end !== start ? ` – ${shortDate(end, locale)}` : ""}
              </span>
            ) : start ? (
              copy.crewPickEnd
            ) : (
              copy.crewPickStart
            )}
          </p>
        </FieldSet>
        <Field>
          <FieldLabel htmlFor="crew-note">{copy.crewNote}</FieldLabel>
          <Input
            id="crew-note"
            value={note}
            maxLength={200}
            placeholder={copy.crewNotePlaceholder}
            onChange={(event) => setNote(event.target.value)}
          />
        </Field>
        {ready ? (
          <a
            href={whatsappLink(whatsapp, crewRequestText({ counts, start, end, name: "", note }, locale))}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ className: "h-12 w-full text-base" })}
          >
            {copy.crewSend} · {copy.crewPicked(people)}
          </a>
        ) : (
          <button type="button" disabled className={buttonVariants({ className: "h-12 w-full text-base" })}>
            {copy.crewSend}
          </button>
        )}
        <p className="text-center text-xs text-muted-foreground">
          {people === 0 ? copy.crewPickRoles : copy.crewSendHint}
        </p>
      </div>
    </div>
  );
}

function StepButton({
  label,
  onClick,
  strong,
  children,
}: {
  label: string;
  onClick: () => void;
  strong?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`inline-flex size-10 items-center justify-center rounded-full text-xl leading-none transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
        strong ? "bg-primary text-primary-foreground" : "border border-border bg-background"
      }`}
    >
      {children}
    </button>
  );
}

function shortDate(date: string, locale: RentLocale) {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB", {
    weekday: "short",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
}

// Shoot days are plain YYYY-MM-DD Riyadh dates; the calendar works in local Date objects at midnight.
function toDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function toIso(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
