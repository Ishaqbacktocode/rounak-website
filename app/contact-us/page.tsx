import type { Metadata } from "next";
import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { contact, getTelLink } from "@/lib/site";
import { getSourceSeo } from "@/lib/source-seo";

const seo = getSourceSeo("/contact-us");
export const metadata: Metadata = {
  title: seo?.title,
  description: seo?.description,
  alternates: { canonical: "/contact-us" },
};

const details = [
  { icon: Phone, label: "Mobile", value: contact.mobile, href: getTelLink(contact.mobile) },
  { icon: Phone, label: "Landline", value: contact.landline, href: getTelLink(contact.landline) },
  { icon: MessageCircle, label: "WhatsApp", value: "Chat with us now", href: contact.whatsapp },
  { icon: Mail, label: "Email", value: contact.email, href: `mailto:${contact.email}` },
  { icon: MapPin, label: "Visit", value: contact.address },
];
const officeMapQuery = encodeURIComponent(`Al Rifaa Plaza, ${contact.address}`);
const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${officeMapQuery}`;

export default function ContactPage() {
  return (
    <section className="site-hero relative overflow-hidden px-6 pb-32 pt-44">
      <div className="aurora" />
      <div className="mx-auto grid max-w-6xl gap-16 md:grid-cols-5">
        <div className="md:col-span-2">
          <p className="text-sm text-[var(--brand)]">Home / Contact Us</p>
          <h1 className="mt-3 text-5xl font-semibold tracking-tight">Contact Us</h1>
          <p className="mt-5 text-lg text-muted-foreground">
            <span className="block text-2xl font-semibold text-foreground">
              Let Us Elevate Your Business
            </span>
            Ready to start a conversation?
          </p>
          <ul className="mt-10 space-y-6">
            {details.map((d) => (
              <li key={d.label} className="flex gap-4">
                <d.icon className="mt-1 size-5 text-[var(--brand)]" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">{d.label}</p>
                  {d.href ? (
                    <a href={d.href} className="hover:text-[var(--brand)]">{d.value}</a>
                  ) : (
                    <p>{d.value}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="site-contact-panel rounded-3xl border border-border p-8 backdrop-blur md:col-span-3">
          <ContactForm />
        </div>
      </div>

      <div className="mx-auto mt-24 max-w-6xl">
        <div className="mb-8 max-w-2xl">
          <p className="flex items-center gap-2 text-sm font-medium text-[var(--brand)]">
            <MapPin className="size-4" />
            Dubai, UAE
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Visit Our Office
          </h2>
        </div>

        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="flex flex-col items-start justify-center rounded-3xl border border-border bg-background/50 p-8 backdrop-blur sm:p-10">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-[var(--brand)]/10 text-[var(--brand)]">
              <MapPin className="size-6" />
            </div>
            <p className="mt-7 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Rounak Computers · Dubai
            </p>
            <p className="mt-3 text-xl font-medium leading-relaxed text-foreground">
              Al Rifaa Plaza
            </p>
            <address className="mt-2 max-w-md text-base leading-relaxed text-muted-foreground not-italic">
              {contact.address}
            </address>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--brand)] px-6 py-3 text-sm font-semibold text-background transition-colors hover:bg-[var(--brand)]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2"
            >
              Get Directions
              <ArrowUpRight className="size-4" />
            </a>
          </div>

          <div className="h-[320px] overflow-hidden rounded-3xl border border-border bg-muted shadow-lg shadow-black/5 sm:h-[400px] lg:h-full lg:min-h-[400px]">
            <iframe
              title="Map showing Al Rifaa Plaza in Dubai"
              src={`https://www.google.com/maps?q=${officeMapQuery}&output=embed`}
              className="size-full min-h-[320px] border-0 sm:min-h-[400px]"
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </section>
  );
}
