import { z } from "zod";
import { requiredText } from "./common";

const REQUIRED = "المشروع والمستأجر وموعد الإرجاع لازمة.";
const NO_ITEMS = "امسح قطعة وحدة على الأقل قبل التسليم.";

export const createCheckoutSchema = z.object({
  projectName: requiredText(REQUIRED, 120),
  renterName: requiredText(REQUIRED, 120),
  dueDate: z
    .string(REQUIRED)
    .min(1, REQUIRED)
    .refine((value) => !Number.isNaN(new Date(value).getTime()), "موعد الإرجاع غلط."),
  equipmentIds: z
    .array(z.number().int().positive(), NO_ITEMS)
    .min(1, NO_ITEMS)
    .max(200, "القطع كثيرة على تسليم واحد."),
});

export type CreateCheckoutInput = z.input<typeof createCheckoutSchema>;
