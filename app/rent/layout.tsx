import localFont from "next/font/local";
import RentNav from "@/components/rent/rent-nav";
import { getCart } from "@/lib/rent/cart";
import { getPublicBusinessWhatsapp } from "@/lib/rent/catalog";
import { rentCopy } from "@/lib/rent/i18n";
import { getRentLocale } from "@/lib/rent/locale";
import { whatsappLink } from "@/lib/rent/whatsapp";

const BUSINESS_EMAIL = "rakan@arcfilmrental.com";

/** Self-hosted Thmanyah — no Google Fonts fetch at Docker build time. */
const thmanyahSans = localFont({
  src: [
    { path: "../../public/fonts/thmanyah/thmanyahsans-Regular.woff2", weight: "400" },
    { path: "../../public/fonts/thmanyah/thmanyahsans-Medium.woff2", weight: "500" },
    { path: "../../public/fonts/thmanyah/thmanyahsans-Bold.woff2", weight: "700" },
    { path: "../../public/fonts/thmanyah/thmanyahsans-Black.woff2", weight: "900" },
  ],
  variable: "--font-body",
  display: "swap",
});

const thmanyahDisplay = localFont({
  src: [
    { path: "../../public/fonts/thmanyah/thmanyahserifdisplay-Regular.woff2", weight: "400" },
    { path: "../../public/fonts/thmanyah/thmanyahserifdisplay-Medium.woff2", weight: "500" },
    { path: "../../public/fonts/thmanyah/thmanyahserifdisplay-Bold.woff2", weight: "700" },
    { path: "../../public/fonts/thmanyah/thmanyahserifdisplay-Black.woff2", weight: "900" },
  ],
  variable: "--font-display",
  display: "swap",
});

export default async function RentLayout({ children }: LayoutProps<"/rent">) {
  const locale = await getRentLocale();
  const copy = rentCopy(locale);
  // The header link is a convenience; a settings read failure must not take the shop down.
  const [whatsapp, cart] = await Promise.all([getPublicBusinessWhatsapp().catch(() => null), getCart()]);
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <div
      className={`rent ${thmanyahSans.variable} ${thmanyahDisplay.variable} min-h-screen`}
      lang={locale}
      dir={dir}
      data-locale={locale}
    >
      <RentNav locale={locale} whatsapp={whatsapp} cartCount={cart.length} />
      {children}
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-[90rem] flex-wrap items-center gap-x-8 gap-y-3 px-6 py-10 text-sm text-muted-foreground lg:px-10">
          <span className="me-auto font-heading text-xl font-bold text-foreground" dir="ltr">
            {copy.heroBrand}
          </span>
          <a href={`mailto:${BUSINESS_EMAIL}`} dir="ltr" className="hover:text-foreground">
            {BUSINESS_EMAIL}
          </a>
          {whatsapp ? (
            <a href={whatsappLink(whatsapp)} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">
              {copy.navWhatsapp}
            </a>
          ) : null}
          <p className="basis-full text-xs">{copy.vatNote}</p>
        </div>
      </footer>
      <span className="sr-only">{copy.brandPlaceholder}</span>
    </div>
  );
}
