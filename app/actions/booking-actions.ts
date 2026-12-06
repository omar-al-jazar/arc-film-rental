"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { dbErrorMessage } from "@/lib/supabase/errors";
import { authorize } from "@/lib/auth/session";
import { OWNER_ONLY, STAFF } from "@/lib/auth/roles";
import { parseForm, parseInput } from "@/lib/validation";
import {
  businessWhatsappSchema,
  deliveryFeeSchema,
  deliveryZonesSchema,
  orderDecisionSchema,
  orderRefSchema,
  staffBookingSchema,
} from "@/lib/schemas/bookings";
import { agreedRows, quoteCart } from "@/lib/rent/cart-rules";
import { getPublicGear, isFreeBetween, resolveDeliveryFee } from "@/lib/rent/catalog";
import { rentalDays } from "@/lib/rent/dates";
import { optionalSar } from "@/lib/schemas/common";
import type { BookingStatus } from "@/lib/supabase/types";

export type BookingActionState = {
  error?: string;
  success?: boolean;
};

// Which statuses each decision may move an order out of. Gear that is out comes back through Return.
const FROM: Record<"confirm" | "cancel", BookingStatus[]> = {
  confirm: ["held"],
  cancel: ["held", "confirmed"],
};

function revalidateBookings() {
  revalidatePath("/manager", "layout");
  revalidatePath("/owner", "layout");
  revalidatePath("/rent", "layout");
}

/** Confirm or cancel every piece of one order (a web cart or a staff booking) together. */
export async function decideOrder(orderRef: string, decision: "confirm" | "cancel"): Promise<BookingActionState> {
  if (!(await authorize(STAFF))) {
    return { error: "سجّل دخول كموظف عشان تعدّل الحجز." };
  }

  const parsed = parseInput(orderDecisionSchema, { orderRef, decision });
  if (!parsed.ok) return { error: "الطلب غير صالح." };

  const supabase = await createClient();

  // Do not confirm a hold past its deadline: its dates are already open to the public again.
  if (parsed.data.decision === "confirm") {
    const { data: rows, error: readError } = await supabase
      .from("bookings")
      .select("status, held_until")
      .eq("order_ref", parsed.data.orderRef)
      .eq("status", "held");
    if (readError) return { error: dbErrorMessage(readError, "ما تحدّث الحجز، جرّب مرة ثانية.") };
    if (rows.some((row) => row.held_until != null && new Date(row.held_until).getTime() <= Date.now())) {
      return { error: "انتهى وقت الحجز المؤقت. ألغه، أو أضفه من جديد كحجز من الموظفين إذا التواريخ للحين فاضية." };
    }
  }

  const { data, error } = await supabase
    .from("bookings")
    .update(
      parsed.data.decision === "confirm" ? { status: "confirmed", held_until: null } : { status: "cancelled" }
    )
    .eq("order_ref", parsed.data.orderRef)
    .in("status", FROM[parsed.data.decision])
    .select("id");

  if (error) return { error: dbErrorMessage(error, "ما تحدّث الحجز، جرّب مرة ثانية.") };
  // Zero rows: it changed between the page loading and this click.
  if (data.length === 0) return { error: "الحجز تغيّر قبل شوي. حدّث الصفحة عشان تشوفه." };

  revalidateBookings();
  return { success: true };
}

/** Pickup: every confirmed piece of the order goes out on one desk checkout. */
export async function handOverOrder(orderRef: string): Promise<BookingActionState> {
  if (!(await authorize(STAFF))) {
    return { error: "سجّل دخول كموظف عشان تسلّم المعدات." };
  }
  const parsed = parseInput(orderRefSchema, orderRef);
  if (!parsed.ok) return { error: "الطلب غير صالح." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("hand_over_booking", { p_order_ref: parsed.data });
  if (error) return { error: dbErrorMessage(error, "ما تم تسليم المعدات، جرّب مرة ثانية.") };

  revalidateBookings();
  return { success: true };
}

/** A booking taken by phone, WhatsApp or walk-in. It blocks the dates on the website straight away. */
export async function addStaffBooking(_prev: BookingActionState, formData: FormData): Promise<BookingActionState> {
  if (!(await authorize(STAFF))) {
    return { error: "سجّل دخول كموظف عشان تضيف حجز." };
  }

  const parsed = parseInput(staffBookingSchema, {
    ...Object.fromEntries(formData),
    barcodes: formData.getAll("barcode"),
  });
  if (!parsed.ok) return { error: parsed.error };
  const input = parsed.data;

  const gears = await Promise.all(input.barcodes.map((code) => getPublicGear(code)));
  const missing = input.barcodes.find((_, index) => !gears[index]);
  if (missing) return { error: `ما فيه قطعة بالباركود ${missing}.` };
  const pieces = gears.filter((gear) => gear != null);

  const free = await Promise.all(pieces.map((gear) => isFreeBetween(gear, input.start, input.end)));
  const taken = pieces.filter((_, index) => !free[index]);
  if (taken.length > 0) {
    return { error: `محجوزة ببعض هالأيام: ${taken.map((gear) => `${gear.name} (${gear.barcode})`).join("، ")}.` };
  }

  const delivery = await resolveDeliveryFee(input.fulfilment === "delivery" ? input.deliveryZone : undefined);
  const days = rentalDays(input.start, input.end);
  const priced = quoteCart(days, pieces.map((gear) => gear.dayRateSar), input.fulfilment, delivery.feeSar).rows;
  const rows = input.customTotal != null ? agreedRows(priced, input.customTotal) : priced;
  const orderRef = crypto.randomUUID();

  const supabase = await createClient();
  const { error } = await supabase.from("bookings").insert(
    pieces.map((gear, index) => ({
      equipment_id: gear.id,
      start_date: input.start,
      end_date: input.end,
      fulfilment: input.fulfilment,
      status: "confirmed" as const,
      held_until: null,
      customer_name: input.name,
      customer_phone: input.phone,
      day_rate_sar: gear.dayRateSar,
      delivery_fee_sar: rows[index].fee,
      delivery_zone_id: input.fulfilment === "delivery" ? delivery.zoneId : null,
      vat_sar: rows[index].vat,
      total_sar: rows[index].total,
      source: "staff" as const,
      order_ref: orderRef,
      note: input.note,
    }))
  );

  if (error) {
    // The overlap constraint caught a booking made a moment ago.
    if (error.code === "23P01") return { error: "أحد حجز وحدة من هالقطع بنفس الأيام قبل شوي. حدّث الصفحة وجرّب مرة ثانية." };
    return { error: dbErrorMessage(error, "ما انحفظ الحجز، جرّب مرة ثانية.") };
  }

  revalidateBookings();
  return { success: true };
}

export async function setDeliveryFee(_prev: BookingActionState, formData: FormData): Promise<BookingActionState> {
  if (!(await authorize(OWNER_ONLY))) {
    return { error: "رسوم التوصيل يحددها المالك بس." };
  }

  const parsed = parseForm(deliveryFeeSchema, formData);
  if (!parsed.ok) return { error: parsed.error };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rental_settings")
    .update({ delivery_fee_sar: parsed.data.deliveryFee })
    .eq("id", true)
    .select("id");

  if (error) return { error: dbErrorMessage(error, "ما انحفظت رسوم التوصيل، جرّب مرة ثانية.") };
  if (data.length === 0) return { error: "ما انحفظت رسوم التوصيل، جرّب مرة ثانية." };

  revalidatePath("/owner/settings");
  return { success: true };
}

export async function setDeliveryZones(
  _prev: BookingActionState,
  formData: FormData
): Promise<BookingActionState> {
  if (!(await authorize(OWNER_ONLY))) {
    return { error: "مناطق التوصيل يحددها المالك بس." };
  }

  const slugsParsed = parseForm(deliveryZonesSchema, formData);
  if (!slugsParsed.ok) return { error: slugsParsed.error };

  const updates: { slug: string; fee_sar: number | null }[] = [];
  for (const slug of slugsParsed.data.zones) {
    const feeParsed = parseInput(optionalSar(`رسوم ${slug}`), formData.get(`fee_${slug}`));
    if (!feeParsed.ok) return { error: feeParsed.error };
    updates.push({ slug, fee_sar: feeParsed.data });
  }

  const supabase = await createClient();
  for (const row of updates) {
    const { data, error } = await supabase
      .from("delivery_zones")
      .update({ fee_sar: row.fee_sar })
      .eq("slug", row.slug)
      .select("id");
    if (error) return { error: dbErrorMessage(error, "ما انحفظت رسوم المناطق، جرّب مرة ثانية.") };
    if (data.length === 0) return { error: `منطقة غير معروفة: ${row.slug}.` };
  }

  revalidatePath("/owner/settings");
  revalidatePath("/rent");
  return { success: true };
}

export async function setBusinessWhatsapp(
  _prev: BookingActionState,
  formData: FormData
): Promise<BookingActionState> {
  if (!(await authorize(OWNER_ONLY))) {
    return { error: "رقم واتساب المحل يحدده المالك بس." };
  }

  const parsed = parseForm(businessWhatsappSchema, formData);
  if (!parsed.ok) return { error: parsed.error };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rental_settings")
    .update({ business_whatsapp: parsed.data.businessWhatsapp })
    .eq("id", true)
    .select("id");

  if (error) return { error: dbErrorMessage(error, "ما انحفظ رقم الواتساب، جرّب مرة ثانية.") };
  if (data.length === 0) return { error: "ما انحفظ رقم الواتساب، جرّب مرة ثانية." };

  revalidatePath("/owner/settings");
  return { success: true };
}
