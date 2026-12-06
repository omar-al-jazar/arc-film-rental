import { z } from "zod";
import { blankAsMissing, categorySchema, optionalSar, optionalText, requiredText } from "./common";

export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 100;
export const MIN_KIT_QTY = 1;
export const MAX_KIT_QTY = 999;
export const MAX_KIT_ITEMS = 40;

// Server Actions reject request bodies over 1 MB unless next.config.ts raises
// serverActions.bodySizeLimit. That limit must stay above MAX_PHOTO_BYTES plus
// multipart overhead, or oversized photos fail before reaching this check.
export const MAX_PHOTO_BYTES = 8 * 1024 * 1024;
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];

const quantityMessage = `العدد لازم يكون رقم صحيح بين ${MIN_QUANTITY} و ${MAX_QUANTITY}.`;
const kitQtyMessage = `العدد لازم يكون رقم صحيح بين ${MIN_KIT_QTY} و ${MAX_KIT_QTY}.`;

const kitContentItemSchema = z.object({
  label: requiredText("كل قطعة بالطقم تحتاج اسم.", 120),
  qty: z.coerce.number(kitQtyMessage).int(kitQtyMessage).min(MIN_KIT_QTY, kitQtyMessage).max(MAX_KIT_QTY, kitQtyMessage),
});

/** Form field is a JSON string of [{label, qty}]; empty / missing → []. */
export const kitContentsSchema = z.preprocess((value) => {
  if (value == null || value === "") return [];
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}, z.array(kitContentItemSchema, "محتويات الطقم لازم تكون قائمة.").max(MAX_KIT_ITEMS, `الحد ${MAX_KIT_ITEMS} قطع بالطقم.`));

export const MAX_SPECS = 12;

const specSchema = z.object({
  label: requiredText("كل مواصفة تحتاج اسم.", 40),
  value: requiredText("كل مواصفة تحتاج قيمة.", 120),
});

/** Form field is a JSON string of [{label, value}]; empty / missing → []. */
export const specsSchema = z.preprocess((value) => {
  if (value == null || value === "") return [];
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}, z.array(specSchema, "المواصفات لازم تكون قائمة.").max(MAX_SPECS, `الحد ${MAX_SPECS} مواصفات.`));

export const addEquipmentSchema = z.object({
  name: requiredText("الاسم مطلوب.", 120),
  category: categorySchema,
  description: optionalText(500),
  serialNumber: optionalText(120),
  imageUrl: optionalText(2048),
  barcode: optionalText(64),
  quantity: z.preprocess(
    blankAsMissing,
    z.coerce.number(quantityMessage).int(quantityMessage).min(MIN_QUANTITY, quantityMessage).max(MAX_QUANTITY, quantityMessage).default(MIN_QUANTITY)
  ),
});

export const updateEquipmentSchema = z.object({
  equipmentId: z.coerce.number("قطعة غير صالحة.").int("قطعة غير صالحة.").positive("قطعة غير صالحة."),
  name: requiredText("الاسم مطلوب.", 120),
  category: categorySchema,
  serialNumber: optionalText(120),
  imageUrl: optionalText(2048),
  dayRate: optionalSar("سعر اليوم"),
  kitContents: kitContentsSchema,
  description: optionalText(500),
  publicDescription: optionalText(500),
  specs: specsSchema,
});

export const equipmentStatusSchema = z.object({
  equipmentId: z.number().int().positive(),
  status: z.enum(["available", "maintenance"]),
});

export const stockImageQuerySchema = requiredText("اكتب اسم عشان تدوّر عليه.", 120);

export const identifyPhotoSchema = z.object({
  photo: z
    .instanceof(File, { error: "ما انرفعت صورة." })
    .refine((file) => file.size > 0, "ما انرفعت صورة.")
    .refine((file) => PHOTO_TYPES.includes(file.type), "استخدم صورة JPEG أو PNG أو WebP أو HEIC.")
    .refine((file) => file.size <= MAX_PHOTO_BYTES, "الصورة كبيرة مرّة (الحد 8 ميقا)."),
});
