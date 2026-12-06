"use client";

import { useActionState } from "react";
import { setProductRate, setSetRate, type PriceState } from "@/app/actions/price-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initial: PriceState = {};

/** One product or set: name, units, day-rate box, save. Blank on a set means its lenses added up. */
export default function PriceRow({
  kind,
  id,
  label,
  note,
  dayRateSar,
  placeholder,
}: {
  kind: "product" | "set";
  id: string;
  label: string;
  note: string;
  dayRateSar: number | null;
  placeholder?: string;
}) {
  const [state, action, pending] = useActionState(kind === "set" ? setSetRate : setProductRate, initial);
  const inputId = `rate-${kind}-${id}`;
  return (
    <form action={action} className="flex flex-wrap items-center gap-3 px-4 py-3">
      <input type="hidden" name={kind === "set" ? "slug" : "name"} value={id} />
      <label htmlFor={inputId} className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-medium" dir="auto">
          {label}
        </span>
        <span className="text-xs text-muted-foreground">{note}</span>
      </label>
      <div className="flex items-center gap-2">
        <Input
          id={inputId}
          name="dayRate"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          dir="ltr"
          defaultValue={dayRateSar ?? ""}
          placeholder={placeholder}
          className="h-10 w-28 text-end"
        />
        <span className="text-sm text-muted-foreground">ريال / يوم</span>
        <Button type="submit" size="sm" variant="outline" disabled={pending} className="h-10">
          {pending ? "يحفظ…" : "احفظ"}
        </Button>
      </div>
      <p role="status" className="w-full text-xs empty:hidden">
        {state.error ? <span className="text-destructive">{state.error}</span> : state.success ? <span className="text-good">انحفظ.</span> : null}
      </p>
    </form>
  );
}
