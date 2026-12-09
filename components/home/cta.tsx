import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/reveal";

export function HomeCta() {
  return (
    <section className="px-6 pb-16">
      <Reveal className="home-scroll-reveal home-cta-panel site-cta-panel mx-auto max-w-6xl rounded-[2rem] border p-10 text-center md:p-16">
        <p className="text-sm text-[var(--brand)]">Let&apos;s get started</p>
        <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight md:text-5xl">
          Ready to move to the cloud or put AI to work?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
          Tell us what your business needs. Our Dubai team will help you explore the right cloud and AI solutions.
        </p>
        <Button
          render={<Link href="/contact-us" />}
          nativeButton={false}
          size="lg"
          className="mt-8 rounded-full"
        >
          Book a consultation
        </Button>
      </Reveal>
    </section>
  );
}
