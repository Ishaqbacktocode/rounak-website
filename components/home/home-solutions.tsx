import Link from "next/link";
import { ArrowRight, Cloud, Shield, Sparkles } from "lucide-react";
import { Reveal } from "@/components/reveal";

const solutions = [
  {
    href: "/cloud-services",
    icon: Cloud,
    label: "Cloud migration & management",
    description: "Move your data and applications to the cloud, with guidance on Microsoft Azure, Microsoft 365 and more.",
    action: "Explore cloud services",
  },
  {
    href: "/products/microsoft-copilot",
    icon: Sparkles,
    label: "Microsoft Copilot & AI",
    description: "Help your team find information, draft content and work more efficiently with AI in Microsoft apps.",
    action: "Explore Microsoft Copilot",
  },
  {
    href: "/security",
    icon: Shield,
    label: "Cloud security & backup",
    description: "Protect business data and support continuity with security, cloud backup and disaster recovery solutions.",
    action: "Explore security solutions",
  },
] as const;

export function HomeSolutions() {
  return (
    <section
      id="home-solutions"
      className="scroll-mt-28 overflow-hidden px-6 py-20 md:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <Reveal className="home-scroll-reveal mb-10 flex flex-col justify-between gap-5 md:mb-14 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--brand)]">
              What we do
            </p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight md:text-5xl">
              Cloud and AI, built around your business
            </h2>
          </div>
          <p className="max-w-sm leading-relaxed text-muted-foreground md:pb-1">
            Practical solutions to help your people work smarter, stay protected and grow with confidence.
          </p>
        </Reveal>

        <div className="grid gap-4 md:grid-cols-3">
          {solutions.map(({ href, icon: Icon, label, description, action }, index) => (
            <Reveal key={href} delay={index * 0.05} className="home-scroll-reveal h-full">
              <Link
                href={href}
                className="site-card group relative flex h-full min-h-[19rem] flex-col overflow-hidden rounded-[1.75rem] border border-foreground/10 bg-card/70 p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[var(--brand)]/30 hover:bg-card hover:shadow-xl hover:shadow-[var(--brand)]/10 sm:p-7"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-20 -top-20 size-56 rounded-full bg-[var(--brand)] opacity-[0.05] blur-3xl transition-opacity duration-300 group-hover:opacity-[0.14]"
                />
                <div className="relative flex items-center justify-between">
                  <span className="flex size-12 items-center justify-center rounded-2xl border border-[var(--brand)]/15 bg-[var(--brand)]/5 text-[var(--brand)] transition-colors group-hover:bg-[var(--brand)]/10">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <span className="text-xs font-medium tabular-nums text-muted-foreground/70">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="relative mt-8 text-xl font-semibold tracking-tight sm:text-2xl">
                  {label}
                </h3>
                <p className="relative mt-3 min-h-[4.5rem] text-sm leading-6 text-muted-foreground">
                  {description}
                </p>
                <span className="relative mt-auto inline-flex items-center gap-2 border-t border-foreground/10 pt-5 text-sm font-medium">
                  {action}
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 text-[var(--brand)] transition-transform group-hover:translate-x-1"
                  />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
          <p className="text-muted-foreground">Also supporting your IT infrastructure:</p>
          <Link href="/it-services" className="font-medium transition-colors hover:text-[var(--brand)]">Managed IT &amp; cabling</Link>
          <Link href="/products" className="font-medium transition-colors hover:text-[var(--brand)]">Hardware &amp; CCTV</Link>
        </div>
      </div>
    </section>
  );
}
