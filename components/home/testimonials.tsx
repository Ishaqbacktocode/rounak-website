"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play, Star } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { reviews } from "@/lib/home-content";

const platforms = [
  {
    name: "Google Reviews",
    source: "Google",
    logo: "/images/reviews/google.png",
    href: "https://www.google.com/search?q=rounak+computers+llc",
  },
  {
    name: "GoodFirms",
    source: "GoodFirms",
    logo: "/images/reviews/goodfirms.png",
    href: "https://www.goodfirms.co/company/rounak-computers-llc#reviews",
  },
] as const;

function Rating({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-1" aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          aria-hidden="true"
          className={`size-3.5 ${
            index < value
              ? "fill-[var(--brand)] text-[var(--brand)]"
              : "text-muted-foreground/30"
          }`}
        />
      ))}
    </div>
  );
}

function ReviewSlider({
  items,
  platform,
}: {
  items: typeof reviews;
  platform: (typeof platforms)[number];
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const activeReview = items[activeIndex];

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsVisible(entry.isIntersecting);
    });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReduceMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (!isPlaying || isHovered || isFocused || !isVisible || reduceMotion || items.length < 2) {
      return;
    }

    const interval = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % items.length);
    }, 6500);

    return () => window.clearInterval(interval);
  }, [isFocused, isHovered, isPlaying, isVisible, items.length, reduceMotion]);

  const showReview = (offset: number) => {
    setActiveIndex((index) => (index + offset + items.length) % items.length);
  };

  if (!activeReview) return null;

  return (
    <section
      className="flex h-full flex-col rounded-3xl border border-foreground/10 bg-card/75 p-5 shadow-sm sm:p-7"
      role="region"
      aria-roledescription="carousel"
      aria-label={`${platform.name} testimonials`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      ref={sectionRef}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsFocused(false);
        }
      }}
    >
      <div className="flex items-center justify-between gap-4 border-b border-foreground/10 pb-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-24 items-center justify-center rounded-xl bg-background px-2">
            <Image
              src={platform.logo}
              alt=""
              width={100}
              height={40}
              sizes="96px"
              className="max-h-7 w-auto max-w-full object-contain"
            />
          </div>
          <div>
            <h3 className="text-sm font-semibold">{platform.name}</h3>
            <p className="text-sm text-muted-foreground">{items.length} client reviews</p>
          </div>
        </div>
        <a
          href={platform.href}
          target="_blank"
          rel="noreferrer"
          aria-label={`View ${platform.name} reviews (opens in a new tab)`}
          className="flex size-10 shrink-0 items-center justify-center rounded-full border border-foreground/10 text-muted-foreground transition-colors hover:border-[var(--brand)]/30 hover:text-[var(--brand)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand)]"
        >
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </a>
      </div>

        <figure
          key={`${platform.source}-${activeIndex}`}
          className="flex flex-1 flex-col pt-5"
          aria-live={isPlaying && !isHovered && !isFocused && !reduceMotion ? "off" : "polite"}
          aria-atomic="true"
        >
          <Rating value={activeReview.rating} />
          <blockquote className="mt-4 flex-1 text-base leading-7 text-foreground/90">
            “{activeReview.text}”
          </blockquote>
          <figcaption className="mt-5 flex items-center gap-3">
            <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground">
              {activeReview.author.charAt(0)}
            </span>
            <span>
              <span className="block text-sm font-semibold">{activeReview.author}</span>
              <span className="block text-sm text-muted-foreground">{platform.name} reviewer</span>
            </span>
          </figcaption>
        </figure>

      <div className="mt-5 flex items-center justify-between gap-4 border-t border-foreground/10 pt-4">
        <span className="text-sm tabular-nums text-muted-foreground" aria-label={`Review ${activeIndex + 1} of ${items.length}`}>
          {String(activeIndex + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={isPlaying ? "Pause automatic reviews" : "Play automatic reviews"}
            onClick={() => setIsPlaying((playing) => !playing)}
            className="flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand)]"
          >
            {isPlaying ? <Pause aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="size-4" />}
          </button>
          <button
            type="button"
            aria-label="Previous review"
            onClick={() => showReview(-1)}
            className="flex size-9 items-center justify-center rounded-full border border-foreground/10 transition-colors hover:border-[var(--brand)]/30 hover:text-[var(--brand)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand)]"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Next review"
            onClick={() => showReview(1)}
            className="flex size-9 items-center justify-center rounded-full border border-foreground/10 transition-colors hover:border-[var(--brand)]/30 hover:text-[var(--brand)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand)]"
          >
            <ArrowRight aria-hidden="true" className="size-4" />
          </button>
        </div>
      </div>
    </section>
  );
}

export function Testimonials() {
  return (
    <section className="overflow-hidden px-6 py-16 md:py-20">
      <div className="mx-auto max-w-7xl">
        <Reveal className="home-scroll-reveal mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end md:mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--brand)]">
              Real people, real results
            </p>
            <h2 className="mt-3 max-w-2xl text-balance text-3xl font-semibold tracking-tight md:text-4xl">
              Trusted by businesses across the UAE
            </h2>
          </div>
          <p className="max-w-xs text-sm leading-6 text-muted-foreground">
            Read what clients say about working with the Rounak Computers team.
          </p>
        </Reveal>

        <div className="grid gap-4 md:grid-cols-2">
          {platforms.map((platform, index) => (
            <Reveal key={platform.source} delay={index * 0.08} className="home-scroll-reveal h-full">
              <ReviewSlider
                items={reviews.filter((review) => review.source === platform.source)}
                platform={platform}
              />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
