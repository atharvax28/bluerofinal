import React from "react";
import { SITE } from "../../data/site";
import { Brand } from "../ui/brand";

/* The founder band, straight under the product section: "Meet Aryan" on the left and his full 4:3 photo on the right,
   borderless and flat inside the band. On phones it is one column with the photo first. */
export const Founder: React.FC = () => (
  <section id="founder" aria-labelledby="founder-title" className="band-blue relative overflow-clip px-site py-12 md:py-16">
    {/* oversized outlined name behind everything; decorative. Clipped in its own box so the photo can overhang the band. */}
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <span className="absolute -bottom-[0.18em] left-1/2 -translate-x-1/2 select-none whitespace-nowrap font-display font-black uppercase leading-none tracking-[-0.01em] text-transparent text-[clamp(8rem,30vw,26rem)] [-webkit-text-stroke:2px_rgba(255,255,255,0.12)]">
        Aryan
      </span>
    </div>
    <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
      <div className="rv [--rv-y:24px] order-2 lg:order-1 lg:col-span-6">
        <h2 id="founder-title" className="font-display text-[clamp(3rem,8vw,5.5rem)] font-black uppercase leading-[0.88] tracking-[-0.01em]">
          Meet Aryan
        </h2>
        <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/75">The founder</p>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-white/85 md:text-lg">
          In 2018, Aryan discovered jacket potatoes in Turkey and wanted to bring them to India. <Brand /> is built on one idea,
          Build Your Own: one product, infinite combinations, quality and taste first.
        </p>
        <blockquote className="mt-5 max-w-xl border-l-2 border-white/40 pl-5">
          <p className="text-sm leading-relaxed text-white/75 md:text-base">
            Really interested in the food industry and mental health. It's always been a dream to do where my heart leads, and for work to never feel like work.
          </p>
          <footer className="mt-3 text-sm font-semibold text-white">Aryan</footer>
        </blockquote>
      </div>

      <figure className="rv [--rv-y:32px] [animation-range:entry_15%_entry_70%] relative order-1 w-full max-w-[34rem] justify-self-center lg:order-2 lg:col-span-6 lg:max-w-none">
        <div className="relative aspect-[4/3]">
          <img
            src="/assets/images/founder/founder-aryan-with-dog.webp"
            srcSet="/assets/images/founder/founder-aryan-with-dog-640.webp 640w, /assets/images/founder/founder-aryan-with-dog.webp 1200w"
            sizes="(min-width: 1024px) 50vw, 92vw"
            width={1200}
            height={900}
            loading="lazy"
            decoding="async"
            alt="Aryan, founder of Bluero, smiling with his brown dog"
            className="absolute inset-0 h-full w-full rounded-[1.75rem] object-cover shadow-[0_34px_60px_-18px_rgba(0,0,40,0.6)]"
          />

          {/* the Instagram handle, a small pill on the photo's bottom-left corner */}
          <a
            href={SITE.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${SITE.instagramHandle} on Instagram`}
            className="absolute bottom-4 left-4 whitespace-nowrap rounded-pill bg-white px-3 py-1.5 text-[11px] font-bold text-brand-blue shadow-lg transition-transform hover:-translate-y-0.5"
          >
            {SITE.instagramHandle}
          </a>
        </div>
      </figure>
    </div>
  </section>
);
