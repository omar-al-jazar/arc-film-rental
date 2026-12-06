import { z } from "zod";

export const categorySchema = z.enum(["camera", "lighting", "grip"], "اختر فئة صحيحة.");
export const staffRoleSchema = z.enum(["manager", "owner"], "اختر دور صحيح.");

export const barcodeSchema = z.string().trim().min(1).max(64);

/** A string field that must be present and non-blank. */
export const requiredText = (message: string, max: number) =>
  z.string(message).trim().min(1, message).max(max, message);

/** A free-text field that may be absent or blank; blank becomes null. */
export const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, "القيمة طويلة مرّة.")
    .transform((value) => value || null)
    .default(null);

/** Form fields arrive as "" when left empty — treat that as not provided. */
export const blankAsMissing = (value: unknown) => (value === "" ? undefined : value);

/** A price in SAR that may be left blank; blank becomes null ("not set yet"). */
export const optionalSar = (label: string) =>
  z.preprocess(
    blankAsMissing,
    z.coerce
      .number(`${label} لازم يكون رقم.`)
      .min(0, `${label} ما يصير بالسالب.`)
      .max(1_000_000, `${label} كبير مرّة.`)
      .nullable()
      .default(null)
  );
