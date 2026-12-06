import { z } from "zod";
import { isSaudiMobileDigits, normalizeWhatsappDigits } from "@/lib/rent/whatsapp";
import { optionalSar, optionalText } from "./common";

export const orderDecisionSchema = z.object({
  orderRef: z.uuid(),
  decision: z.enum(["confirm", "cancel"]),
});

export const orderRefSchema = z.uuid();

const isoDate = (message: string) => z.string().regex(/^\d{4}-\d{2}-\d{2}$/, message);

/** A booking staff take by phone, WhatsApp or walk-in. Confirmed on save. */
export const staffBookingSchema = z
  .object({
    barcodes: z
      .array(z.string().trim().min(1).max(64))
      .min(1, "اختر قطعة وحدة على الأقل.")
      .max(30, "الحد 30 قطعة بالحجز الواحد.")
      .transform((codes) => [...new Set(codes)]),
    start: isoDate("اختر تاريخ الاستلام."),
    end: isoDate("اختر تاريخ الإرجاع."),
    name: z.string().trim().min(2, "اكتب اسم العميل.").max(80, "الاسم طويل مرّة."),
    phone: z.string().trim().regex(/^\+?[0-9][0-9\s-]{7,18}$/, "اكتب جوال العميل."),
    fulfilment: z.enum(["delivery", "collect"], { error: "اختر توصيل أو استلام." }),
    deliveryZone: z.string().trim().optional().transform((value) => value || undefined),
    customTotal: optionalSar("المبلغ المتفق عليه"),
    note: optionalText(500),
  })
  .refine((value) => value.end > value.start, { message: "الإرجاع لازم يكون بعد الاستلام.", path: ["end"] });

export const deliveryFeeSchema = z.object({
  deliveryFee: optionalSar("رسوم التوصيل"),
});

/** Owner Settings: one fee field per zone slug (`fee_<slug>`). Blank clears. */
export const deliveryZonesSchema = z.object({
  zones: z
    .string()
    .trim()
    .min(1, "ما فيه مناطق تنحفظ.")
    .transform((raw) =>
      raw
        .split(",")
        .map((slug) => slug.trim())
        .filter(Boolean)
    )
    .refine((slugs) => slugs.length > 0, "ما فيه مناطق تنحفظ."),
});

/** Owner Settings: blank clears; otherwise store wa.me digits (9665…). */
export const businessWhatsappSchema = z.object({
  businessWhatsapp: z
    .string()
    .trim()
    .transform((value) => normalizeWhatsappDigits(value))
    .refine(
      (digits) => digits === null || isSaudiMobileDigits(digits),
      "اكتب رقم جوال سعودي (05xxxxxxxx)."
    ),
});
