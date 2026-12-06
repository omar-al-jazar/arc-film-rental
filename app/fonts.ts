import localFont from "next/font/local";

/** Self-hosted Thmanyah, shared by the shop and the staff pages — no Google Fonts fetch at Docker build time. */
export const thmanyahSans = localFont({
  src: [
    { path: "../public/fonts/thmanyah/thmanyahsans-Regular.woff2", weight: "400" },
    { path: "../public/fonts/thmanyah/thmanyahsans-Medium.woff2", weight: "500" },
    { path: "../public/fonts/thmanyah/thmanyahsans-Bold.woff2", weight: "700" },
    { path: "../public/fonts/thmanyah/thmanyahsans-Black.woff2", weight: "900" },
  ],
  variable: "--font-body",
  display: "swap",
});

export const thmanyahDisplay = localFont({
  src: [
    { path: "../public/fonts/thmanyah/thmanyahserifdisplay-Regular.woff2", weight: "400" },
    { path: "../public/fonts/thmanyah/thmanyahserifdisplay-Medium.woff2", weight: "500" },
    { path: "../public/fonts/thmanyah/thmanyahserifdisplay-Bold.woff2", weight: "700" },
    { path: "../public/fonts/thmanyah/thmanyahserifdisplay-Black.woff2", weight: "900" },
  ],
  variable: "--font-display",
  display: "swap",
});

/** Staff pages are Arabic, right to left; digits stay Western (formatters use en or -u-nu-latn). */
export const STAFF_ROOT = { dir: "rtl" as const, lang: "ar", className: `staff ${thmanyahSans.variable} ${thmanyahDisplay.variable}` };
