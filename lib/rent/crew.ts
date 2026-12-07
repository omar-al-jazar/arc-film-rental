import { rentalDays } from "@/lib/rent/dates";
import { rentCopy, type RentLocale } from "@/lib/rent/i18n";

export type CrewDepartment = "camera" | "lighting" | "grip" | "sound";

/** Crew the shop can send out by the day. The English name is the set term, shown under the Arabic one. */
export const CREW_ROLES = [
  { slug: "camera-operator", department: "camera", ar: "مصوّر", en: "Camera operator" },
  { slug: "camera-assistant", department: "camera", ar: "مساعد كاميرا", en: "Camera assistant" },
  { slug: "dit", department: "camera", ar: "مسؤول الداتا", en: "DIT" },
  { slug: "autocue-operator", department: "camera", ar: "مشغّل أوتوكيو", en: "Autocue operator" },
  { slug: "gaffer", department: "lighting", ar: "رئيس الإضاءة", en: "Gaffer" },
  { slug: "key-light", department: "lighting", ar: "فني الإضاءة الرئيسي", en: "Key light" },
  { slug: "light-assistant", department: "lighting", ar: "مساعد إضاءة", en: "Light assistant" },
  { slug: "key-grip", department: "grip", ar: "رئيس القريب", en: "Key grip" },
  { slug: "grip-assistant", department: "grip", ar: "مساعد قريب", en: "Grip assistant" },
  { slug: "sound-engineer", department: "sound", ar: "مهندس صوت", en: "Sound engineer" },
  { slug: "sound-assistant", department: "sound", ar: "مساعد صوت", en: "Sound assistant" },
] as const satisfies readonly { slug: string; department: CrewDepartment; ar: string; en: string }[];

export type CrewSlug = (typeof CREW_ROLES)[number]["slug"];

/** Crew work shoot days, so a request from the 10th to the 12th is 3 days (gear counts nights). */
export function crewDays(start: string, end: string) {
  return rentalDays(start, end) + 1;
}

/** The WhatsApp message a customer sends the house to ask for crew. Roles with no one picked are left out. */
export function crewRequestText(
  details: { counts: Partial<Record<CrewSlug, number>>; start: string; end: string; name: string; note: string },
  locale: RentLocale
) {
  const lines = CREW_ROLES.filter((role) => (details.counts[role.slug] ?? 0) > 0).map(
    (role) => `- ${locale === "ar" ? `${role.ar} (${role.en})` : role.en} × ${details.counts[role.slug]}`
  );
  const days = crewDays(details.start, details.end);
  const name = details.name.trim();
  const note = details.note.trim();
  if (locale === "ar") {
    return [
      "هلا، أبي طاقم تصوير:",
      ...lines,
      `من ${details.start} إلى ${details.end} (${rentCopy("ar").daysUnit(days)}).`,
      name ? `الاسم: ${name}` : "",
      note ? `ملاحظة: ${note}` : "",
      "وش السعر اليومي؟",
    ]
      .filter(Boolean)
      .join("\n");
  }
  return [
    "Hello, I'd like to book crew:",
    ...lines,
    `From ${details.start} to ${details.end} (${rentCopy("en").daysUnit(days)}).`,
    name ? `Name: ${name}` : "",
    note ? `Note: ${note}` : "",
    "What's the day rate?",
  ]
    .filter(Boolean)
    .join("\n");
}
