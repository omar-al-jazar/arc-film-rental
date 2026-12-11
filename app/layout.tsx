import type { Metadata } from "next";
import { Unbounded, Figtree, IBM_Plex_Mono } from "next/font/google";
import { getRentLocale } from "@/lib/rent/locale";
import "./globals.css";

const unbounded = Unbounded({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "700"],
});

const figtree = Figtree({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-data",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  // Link previews need absolute URLs; staff pages are not indexed (robots.ts).
  metadataBase: new URL("https://arcfilmrental.com"),
  title: "ARC",
  description: "Film equipment checkout and inventory",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Search engines read the language from <html>; the shop is Arabic unless the visitor picked English.
  const locale = await getRentLocale();
  return (
    <html
      lang={locale}
      className={`dark ${unbounded.variable} ${figtree.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
