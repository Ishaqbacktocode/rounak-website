import type { Metadata } from "next";
import { HomeHero } from "@/components/home/home-hero";
import { HomeSolutions } from "@/components/home/home-solutions";
import { Partners } from "@/components/partners";
import { AboutIntro } from "@/components/home/about-intro";
import { Approach } from "@/components/home/approach";
import { BusinessPartners } from "@/components/home/business-partners";
import { Testimonials } from "@/components/home/testimonials";
import { HomeFaq } from "@/components/home/faq";
import { HomeCta } from "@/components/home/cta";
import { contact, SITE_URL, socials } from "@/lib/site";
import { getSourceSeo } from "@/lib/source-seo";
import { faqJsonLd } from "@/lib/faq";

const seo = getSourceSeo("/");
export const metadata: Metadata = {
  title: seo?.title,
  description:
    "Cloud migration, Microsoft 365, Copilot and cloud security for businesses in Dubai. Work with Rounak Computers to move forward with confidence.",
  alternates: { canonical: "/" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: "Rounak Computers LLC",
  url: SITE_URL,
  email: contact.email,
  telephone: contact.mobile.replace(/\s/g, ""),
  address: {
    "@type": "PostalAddress",
    streetAddress: "602, 6th Floor, Al Rifaa Plaza, Khalid Bin Al Waleed Road",
    addressLocality: "Dubai",
    addressCountry: "AE",
  },
  sameAs: socials.map(({ href }) => href),
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <HomeHero />
      <Partners />
      <HomeSolutions />
      <Testimonials />
      <AboutIntro />
      <Approach />
      <BusinessPartners />
      <HomeCta />
      <HomeFaq />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
    </>
  );
}
