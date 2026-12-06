import { z } from "zod";
import { requiredText, staffRoleSchema } from "./common";

const PIN_MESSAGE = "الرمز لازم يكون 6 أرقام بالضبط.";

export const createStaffSchema = z.object({
  name: requiredText("الاسم مطلوب.", 80),
  role: staffRoleSchema,
  pin: z.string(PIN_MESSAGE).regex(/^\d{6}$/, PIN_MESSAGE),
});
