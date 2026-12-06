"use server";

import { revalidatePath } from "next/cache";
import { authorize } from "@/lib/auth/session";
import { OWNER_ONLY } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { dbErrorMessage } from "@/lib/supabase/errors";
import { parseForm } from "@/lib/validation";
import { productRateSchema, setRateSchema } from "@/lib/schemas/prices";

export type PriceState = { error?: string; success?: boolean };

export async function setProductRate(_prev: PriceState, formData: FormData): Promise<PriceState> {
  if (!(await authorize(OWNER_ONLY))) return { error: "الأسعار يعدّلها المالك بس." };
  const parsed = parseForm(productRateSchema, formData);
  if (!parsed.ok) return { error: parsed.error };

  const supabase = await createClient();
  const { error } = await supabase.from("equipment").update({ day_rate_sar: parsed.data.dayRate }).eq("name", parsed.data.name);
  if (error) return { error: dbErrorMessage(error, "ما انحفظ السعر، جرّب مرة ثانية.") };

  revalidatePath("/owner/prices");
  revalidatePath("/owner/inventory");
  revalidatePath("/rent", "layout");
  return { success: true };
}

export async function setSetRate(_prev: PriceState, formData: FormData): Promise<PriceState> {
  if (!(await authorize(OWNER_ONLY))) return { error: "الأسعار يعدّلها المالك بس." };
  const parsed = parseForm(setRateSchema, formData);
  if (!parsed.ok) return { error: parsed.error };

  const supabase = await createClient();
  const { error } = await supabase.from("gear_sets").update({ day_rate_sar: parsed.data.dayRate }).eq("slug", parsed.data.slug);
  if (error) return { error: dbErrorMessage(error, "ما انحفظ السعر، جرّب مرة ثانية.") };

  revalidatePath("/owner/prices");
  revalidatePath("/rent", "layout");
  return { success: true };
}
