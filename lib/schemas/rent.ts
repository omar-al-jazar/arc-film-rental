import { z } from "zod";

export const reserveSchema = z
  .object({
    barcodes: z
      .array(z.string().trim().min(1).max(64))
      .min(1, "Choose a piece of gear.")
      .max(10, "Choose a piece of gear.")
      .transform((codes) => [...new Set(codes)]),
    fromCart: z.string().optional(),
    set: z.string().trim().max(64).optional(),
    start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a pickup date."),
    end: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a return date."),
    fulfilment: z.enum(["delivery", "collect"], { error: "Choose delivery or collection." }),
    deliveryZone: z
      .string()
      .trim()
      .optional()
      .transform((value) => (value && value.length > 0 ? value : undefined)),
    name: z.string().trim().min(2, "Enter your name.").max(80, "Name is too long."),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[0-9][0-9\s-]{7,18}$/, "Enter a WhatsApp number."),
    locale: z.enum(["en", "ar"]).optional().default("ar"),
  })
  .refine((value) => value.end > value.start, { message: "Return must be after pickup.", path: ["end"] })
  .refine((value) => value.fulfilment === "collect" || Boolean(value.deliveryZone), {
    message: "Choose a delivery zone.",
    path: ["deliveryZone"],
  });
