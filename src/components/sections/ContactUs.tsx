import React from "react";
import { Mail, Phone, AtSign } from "lucide-react";
import { SITE } from "../../data/site";

/* Three ways to reach us, nothing else: email, phone, Instagram. */
const card =
  "group flex flex-col rounded-card border border-brand-border bg-brand-cream p-6 transition-colors hover:border-brand-blue/40";
const icon = "mb-4 flex size-11 items-center justify-center rounded-full bg-brand-blue-tint text-brand-blue";

export const ContactUs: React.FC = () => (
  <section id="contact" className="bg-brand-white px-site py-20 md:py-28">
    <div className="mx-auto max-w-7xl">
      <div className="rv [--rv-y:16px] mb-12 max-w-2xl">
        <span className="mb-4 block text-xs font-semibold uppercase tracking-widest text-brand-blue">Get in touch</span>
        <h1 className="font-display text-[clamp(3rem,9vw,7rem)] font-black uppercase leading-[0.92] text-brand-ink">Contact us</h1>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <a href={`mailto:${SITE.email}`} className={card}>
          <span className={icon}>
            <Mail size={20} aria-hidden />
          </span>
          <h2 className="mb-1 font-display text-2xl font-extrabold uppercase text-brand-ink">Email</h2>
          <span className="break-all text-sm font-semibold text-brand-blue group-hover:underline">{SITE.email}</span>
        </a>

        <a href={`tel:+${SITE.whatsappNumber}`} className={card}>
          <span className={icon}>
            <Phone size={20} aria-hidden />
          </span>
          <h2 className="mb-1 font-display text-2xl font-extrabold uppercase text-brand-ink">Phone</h2>
          <span className="text-sm font-semibold text-brand-blue group-hover:underline">{SITE.whatsappDisplay}</span>
        </a>

        <a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer" className={card}>
          <span className={icon}>
            <AtSign size={20} aria-hidden />
          </span>
          <h2 className="mb-1 font-display text-2xl font-extrabold uppercase text-brand-ink">Instagram</h2>
          <span className="text-sm font-semibold text-brand-blue group-hover:underline">{SITE.instagramHandle}</span>
        </a>
      </div>
    </div>
  </section>
);
