import Image from "next/image";
import HeroScrollLink from "@/components/rent/hero-scroll-link";
import type { RentCopy } from "@/lib/rent/i18n";

export default function RentHero({ copy }: { copy: RentCopy }) {
  return (
    <section className="rent-chapter rent-hero relative isolate flex min-h-[100svh] w-full">
      <div className="relative z-10 mx-auto grid min-h-[100svh] w-full max-w-6xl grid-cols-1 content-center items-center gap-10 px-6 pb-16 pt-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
        <div className="rent-hero-text flex min-w-0 flex-col items-start gap-6">
          <h1 className="rent-hero-title max-w-[13ch] font-heading text-5xl font-bold leading-[1.05] sm:text-6xl lg:text-7xl">
            {copy.heroHeadline}
          </h1>
          <p className="rent-hero-support max-w-[34ch] text-pretty text-lg leading-relaxed sm:text-xl">
            {copy.heroSupport}
          </p>
          <HeroScrollLink
            href="#camera"
            className="rent-hero-action mt-2 inline-flex h-12 items-center justify-center rounded-md bg-primary px-6 text-base font-semibold text-primary-foreground"
          >
            {copy.heroCta}
          </HeroScrollLink>
        </div>
        <div className="rent-hero-stage relative order-first min-w-0 lg:order-none">
          {/* The original drawing, untouched; only the light and its shadow move. */}
          <div className="logo-lit mx-auto w-[min(220px,52vw)] lg:w-[min(340px,100%)]">
            <Image
              src="/lighting-mark.svg"
              unoptimized
              alt="Lighting Equipment"
              width={400}
              height={541}
              priority
              sizes="(min-width: 1024px) 340px, 52vw"
              className="relative h-auto w-full"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
