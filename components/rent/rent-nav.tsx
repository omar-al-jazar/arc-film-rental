import Image from "next/image";
import Link from "next/link";
import LocaleSwitch from "@/components/rent/locale-switch";
import { rentCopy, type RentLocale } from "@/lib/rent/i18n";
import { whatsappLink } from "@/lib/rent/whatsapp";

export default function RentNav({
  locale,
  whatsapp,
  cartCount,
}: {
  locale: RentLocale;
  whatsapp: string | null;
  cartCount: number;
}) {
  const copy = rentCopy(locale);

  return (
    <header className="rent-nav border-b border-border">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-6 px-6 py-4">
        <Link
          href="/rent"
          className="me-auto flex items-center gap-3 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <Image
            src="/lighting-mark.svg"
            unoptimized
            alt=""
            width={400}
            height={541}
            className="h-10 w-10 object-contain"
          />
          <span className="font-heading text-2xl font-bold leading-none" dir="ltr">
            {copy.heroBrand}
          </span>
        </Link>
        <Link href="/rent/gear" className="text-[13px] font-semibold text-foreground hover:text-primary">
          {copy.navGear}
        </Link>
        <Link href="/rent#crew" className="text-[13px] font-semibold text-foreground hover:text-primary">
          {copy.navCrew}
        </Link>
        <Link href="/rent/cart" className="text-[13px] font-semibold text-foreground hover:text-primary">
          {copy.cart}
          {cartCount > 0 ? (
            <span className="ms-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] leading-5 text-primary-foreground">
              {cartCount}
            </span>
          ) : null}
        </Link>
        <Link href="/login" className="text-[13px] text-muted-foreground hover:text-foreground">
          {copy.navAdmin}
        </Link>
        <LocaleSwitch locale={locale} label={copy.localeSwitchTo} />
        {whatsapp ? (
          <a
            href={whatsappLink(whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[13px] text-muted-foreground hover:text-foreground"
          >
            {copy.navHelp} <span className="font-semibold text-primary">{copy.navWhatsapp}</span>
          </a>
        ) : null}
      </div>
    </header>
  );
}
