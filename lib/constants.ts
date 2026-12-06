import type { EquipmentCategory } from "@/lib/supabase/types";

type CategoryMeta = {
  value: EquipmentCategory;
  /** Full name, used in forms and detail views. */
  label: string;
  /** Compact name, used for section headings and stat rows. */
  shortLabel: string;
};

/** Display order is the order of this array. */
export const EQUIPMENT_CATEGORIES: readonly CategoryMeta[] = [
  { value: "camera", label: "كاميرات وعدسات", shortLabel: "كاميرات" },
  { value: "lighting", label: "إضاءة", shortLabel: "إضاءة" },
  { value: "grip", label: "قبضة ومساند", shortLabel: "قبضة" },
];
