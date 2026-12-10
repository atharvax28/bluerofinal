import React from "react";
import { Link } from "react-router-dom";
import { Brand } from "../components/ui/brand";

export const NotFoundPage: React.FC = () => (
  <section className="bg-brand-cream px-site py-28 md:py-40">
    <div className="mx-auto max-w-5xl md:grid md:grid-cols-2 md:items-center md:gap-12">
      <div>
      <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-brand-muted">404</p>
      <h1 className="font-display text-[clamp(2.75rem,8vw,6rem)] font-black leading-[0.95] tracking-[-0.01em] text-[#00115c]">
        Nothing here.
      </h1>
      <p className="mt-6 max-w-md text-lg text-brand-muted">The page you wanted doesn't exist. The cup is on the home page.</p>
      <Link to="/" className="mt-8 inline-block rounded-pill bg-[#ffc53d] px-7 py-3.5 font-bold text-[#00093f] transition-colors hover:bg-[#ffd166]">
        Back to <Brand />
      </Link>
      </div>
      <img src="/assets/bowls-0025cc-flat/cup-still.webp" alt="" width={640} height={640} className="mx-auto mt-10 h-auto w-full max-w-sm md:mt-0" />
    </div>
  </section>
);
