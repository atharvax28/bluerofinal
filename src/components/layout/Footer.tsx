import React from "react";
import { Link } from "react-router-dom";
import { SITE } from "../../data/site";
import { inquiryWhatsAppUrl } from "../../lib/whatsapp";
import { Brand } from "../ui/brand";

export const Footer: React.FC = () => {
  return (
    <footer className="bg-brand-ink text-brand-white">
      <div className="max-w-7xl mx-auto px-site pt-16 pb-16 grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="md:col-span-1">
          <Link to="/" className="mb-3 inline-block font-display text-3xl font-black uppercase tracking-[-0.01em]">
            Bluero<span className="text-[#ffc53d]">.</span>
          </Link>
          <p className="text-brand-white/60 text-sm leading-relaxed">
            {SITE.tagline}
          </p>
          <p className="mt-4 text-xs font-semibold tracking-widest uppercase text-[#ffc53d]">Now open in Bandra</p>
          <a
            href={SITE.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-block py-1 text-sm leading-relaxed text-brand-white/60 hover:text-brand-blue-tint transition-colors"
          >
            {SITE.address?.join(", ")}
          </a>
        </div>

        <div>
          <p className="text-xs font-semibold tracking-widest uppercase text-brand-white/50 mb-4">
            Explore
          </p>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/make-your-own" className="inline-block py-1 hover:text-brand-blue-tint transition-colors">
                Make your own
              </Link>
            </li>
            <li>
              <Link to="/dreams" className="inline-block py-1 hover:text-brand-blue-tint transition-colors">
                Write your dream
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold tracking-widest uppercase text-brand-white/50 mb-4">
            Work with us
          </p>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/#careers" className="inline-block py-1 hover:text-brand-blue-tint transition-colors">
                Jobs &amp; internships
              </Link>
            </li>
            <li>
              <Link to="/#careers" className="inline-block py-1 hover:text-brand-blue-tint transition-colors">
                Franchise with us
              </Link>
            </li>
            <li>
              <Link to="/contact" className="inline-block py-1 hover:text-brand-blue-tint transition-colors">
                Contact and stalls
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold tracking-widest uppercase text-brand-white/50 mb-4">
            Book us
          </p>
          <p className="text-brand-white/60 text-sm mb-4">
            Bring <Brand /> to your college fest, event or private party.
          </p>
          <a
            href={inquiryWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block rounded-pill bg-[#ffc53d] px-5 py-2.5 font-display text-sm font-bold uppercase text-brand-ink shadow-[3px_3px_0_#ffffff] transition-transform hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0_#ffffff]"
          >
            WhatsApp us →
          </a>
          <p className="mt-4 text-sm">
            <a
              href={SITE.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block py-1 text-brand-white/60 hover:text-brand-blue-tint transition-colors"
            >
              {SITE.instagramHandle} on Instagram
            </a>
          </p>
        </div>
      </div>

      <div className="border-t border-brand-white/10">
        <div className="max-w-7xl mx-auto px-site py-6 flex flex-col sm:flex-row justify-between gap-2 text-xs text-brand-white/60">
          <p>© {new Date().getFullYear()} <Brand />. All rights reserved.</p>
          <p>Made in Bombay for potato people.</p>
        </div>
      </div>
    </footer>
  );
};
