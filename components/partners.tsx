import Image from "next/image";
import { partners } from "@/lib/data";

export function Partners() {
  return (
    <section aria-labelledby="partners-heading" className="px-6 py-12 md:py-16">
      <div className="mx-auto max-w-7xl rounded-[2rem] border border-foreground/10 bg-card/60 p-6 shadow-sm sm:p-8 lg:p-10">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--brand)]">
              A trusted technology ecosystem
            </p>
            <h2
              id="partners-heading"
              className="mt-3 max-w-md text-2xl font-semibold tracking-tight sm:text-3xl"
            >
              Business and Technology Partners
            </h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
              Explore technology from the brands that power our business solutions.
            </p>
          </div>

          <ul className="home-scroll-reveal grid grid-cols-3 gap-3 sm:gap-4">
            {partners.map((partner) => (
              <li
                key={partner.name}
                className="group flex min-h-20 items-center justify-center rounded-2xl border border-foreground/10 bg-background px-3 py-4 transition-transform duration-200 ease-out hover:-translate-y-0.5 sm:min-h-24 sm:px-5"
              >
                <Image
                  src={partner.logo}
                  alt={`${partner.name} logo`}
                  width={160}
                  height={64}
                  sizes="(min-width: 1024px) 140px, (min-width: 640px) 28vw, 29vw"
                  className={`max-h-10 w-full object-contain transition-transform duration-200 ease-out group-hover:scale-[1.03] sm:max-h-12 ${
                    partner.name === "Sophos" ? "rounded-md bg-[#edf2f8] px-2" : ""
                  }`}
                />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
