import { z } from "zod";

const blankAsNull = (value: unknown) => (typeof value === "string" && value.trim() === "" ? null : value);

const rate = z.preprocess(
  blankAsNull,
  z.coerce.number("السعر لازم يكون رقم.").min(0, "السعر ما يصير بالسالب.").max(1_000_000, "السعر كبير مرّة.").nullable(),
);

/** One product's day rate: every unit with this exact name gets it. */
export const productRateSchema = z.object({
  name: z.string().trim().min(1).max(200),
  dayRate: rate,
});

/** A set's own day rate; blank means its lenses added up. */
export const setRateSchema = z.object({
  slug: z.string().trim().min(1).max(64),
  dayRate: rate,
});
