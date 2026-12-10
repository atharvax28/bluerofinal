import React from "react";
import { ArrowUpRight } from "lucide-react";
import { CAREER_OPTIONS, careerTarget } from "../../data/forms";

/* Three big choices and nothing in between: each one goes straight to its form (a Google Form when its link is set in
   data/forms.ts, otherwise a WhatsApp enquiry). */
export const CareersSection: React.FC = () => (
  <section id="careers" aria-labelledby="careers-title" className="bg-brand-cream px-site py-16 md:py-24">
    <div className="mx-auto max-w-7xl">
      <div className="rv [--rv-y:24px] mb-10 max-w-2xl md:mb-14">
        <span className="mb-4 block text-xs font-semibold uppercase tracking-widest text-brand-blue">Careers</span>
        <h2 id="careers-title" className="font-display text-[clamp(2.4rem,6.5vw,5rem)] font-black uppercase leading-[0.95] text-brand-ink">
          Build Bluero
          <span className="block text-brand-blue">with us.</span>
        </h2>
      </div>

      <ul className="grid gap-4 md:grid-cols-3 md:gap-6">
        {CAREER_OPTIONS.map((o, i) => {
          const { href } = careerTarget(o);
          const cls =
            "group press flex h-full min-h-44 flex-col justify-between rounded-card border border-brand-border bg-brand-white p-6 transition-colors hover:border-brand-blue/50 hover:bg-brand-blue-tint md:min-h-56";
          const body = (
            <>
              <span className="flex items-start justify-between gap-4">
                <span className="font-display text-3xl font-black uppercase text-brand-ink md:text-4xl">{o.title}</span>
                <ArrowUpRight size={24} aria-hidden className="shrink-0 text-brand-blue transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
              <span className="mt-6 block text-sm leading-relaxed text-brand-muted">{o.line}</span>
            </>
          );
          return (
            <li key={o.kind} className="rv [--rv-y:24px]" style={{ animationRange: `entry ${5 + i * 6}% entry ${60 + i * 6}%` }}>
              <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
                {body}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  </section>
);
