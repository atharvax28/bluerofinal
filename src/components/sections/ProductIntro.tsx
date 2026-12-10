import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Brand } from "../ui/brand";

const facts = [
  { n: "01", title: "Slow-baked whole", body: "Roasted in its jacket until the skin blisters and the inside turns fluffy." },
  { n: "02", title: "Mashed in the cup", body: "Split hot, then mashed with cultured butter and melted cheese by hand." },
  { n: "03", title: "Assembled with everything", body: "Sweetcorn, olives, salsa, jalapeños and more." },
];

const PHOTOS = [
  { name: "cup-front", alt: "A loaded Bluero cup with melted cheese, black olives and baked beans" },
  { name: "cup-back", alt: "The back of the cup, printed with: Where dreams come alive!" },
  { name: "cup-loaded-v2", alt: "A Bluero cup with macaroni salad, caramelised onions, sweetcorn and mint mayo" },
];

/* Cup cut-outs, colour-matched, that cross-fade every few seconds. Moving content needs a way to stop it, hence the button;
   reduced motion stays on the first photo. */
const CupPhotos: React.FC = () => {
  const [shown, setShown] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setShown((i) => (i + 1) % PHOTOS.length), 4000);
    return () => clearInterval(timer);
  }, [paused]);

  return (
    <div className="relative mx-auto aspect-[25/18] w-full max-w-[640px] lg:mx-0">
      <span aria-hidden className="absolute inset-x-[12%] bottom-0 h-[7%] rounded-[50%] bg-brand-ink/25 blur-[14px]" />
      {PHOTOS.map((p, i) => (
        <img
          key={p.name}
          src={`/assets/bowls-newlogo/${p.name}.webp`}
          srcSet={`/assets/bowls-newlogo/${p.name}-640.webp 640w, /assets/bowls-newlogo/${p.name}.webp 1000w`}
          sizes="(min-width: 700px) 640px, 100vw"
          alt={p.alt}
          aria-hidden={i !== shown}
          width={1000}
          height={720}
          loading="lazy"
          decoding="async"
          className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-700 ${i === shown ? "opacity-100" : "opacity-0"}`}
        />
      ))}
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={`${paused ? "Play" : "Pause"} the photo slideshow`}
        className="press absolute -bottom-12 right-0 min-h-11 rounded-pill border border-brand-border px-4 text-xs font-medium text-brand-muted motion-reduce:hidden"
      >
        {paused ? "Play" : "Pause"}
      </button>
    </div>
  );
};

export const ProductIntro: React.FC = () => (
  <section id="product" className="py-20 md:py-32 px-site bg-brand-cream overflow-clip">
    <div className="max-w-7xl mx-auto">
      <div className="rv [--rv-y:24px] mb-12 md:mb-16 max-w-4xl">
        <span className="text-brand-blue font-semibold text-xs tracking-[0.18em] uppercase mb-5 block">
          The product
        </span>
        <h2 className="font-display font-black uppercase tracking-[-0.05em] leading-[0.9] text-brand-ink text-[clamp(2.6rem,7.5vw,6rem)]">
          A whole potato,
          <span className="block text-brand-blue">loaded.</span>
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        <div className="lg:col-span-7">
          <CupPhotos />
        </div>

        <div className="rv [--rv-y:24px] [animation-range:entry_15%_entry_70%] lg:col-span-5 lg:pt-10">
          <p className="text-brand-ink text-xl md:text-2xl font-medium leading-snug mb-8">
            A <Brand /> cup is Istanbul's loaded jacket potato: one whole potato, split and whipped with
            butter and cheese, then piled with whatever you choose. We make ours to order, in front
            of you.
          </p>

          <dl className="mb-10 divide-y divide-brand-border border-y border-brand-border">
            {facts.map((f) => (
              <div key={f.n} className="flex gap-5 py-5">
                <dt className="font-mono text-xs text-brand-blue pt-1 shrink-0">{f.n}</dt>
                <dd>
                  <p className="font-bold text-brand-ink mb-1">{f.title}</p>
                  <p className="text-brand-muted text-sm leading-relaxed">{f.body}</p>
                </dd>
              </div>
            ))}
          </dl>

          <Link
            to="/make-your-own"
            className="group inline-flex items-center gap-2 bg-brand-blue hover:bg-brand-blue-deep text-brand-white transition-colors rounded-pill px-7 py-3.5 font-bold text-sm"
          >
            Build your cup
            <ArrowRight size={17} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  </section>
);
