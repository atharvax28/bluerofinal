import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

/* Closing shout (ported from the revamp): a hard-stop blue-to-cheese split with one button. */
export const CtaBand: React.FC = () => (
  <section aria-label="Make your own Bluero" className="overflow-clip">
    <div className="flex flex-col md:flex-row">
      <div className="flex min-h-[19rem] items-center justify-center bg-brand-blue px-site py-12 text-brand-white md:min-h-0 md:w-[38%] md:py-24">
        <h2 className="rv [--rv-x:-40px] text-center font-display text-[clamp(3rem,13.5vw,5.5rem)] font-black uppercase leading-[0.95] tracking-[-0.01em] md:text-[clamp(2.6rem,7vw,5.5rem)] md:text-right">
          Come
          <span className="block">hungry.</span>
        </h2>
      </div>

      <div className="flex min-h-[19rem] flex-col items-center justify-center gap-7 bg-[#ffc53d] px-site py-12 text-brand-ink sm:flex-row md:min-h-0 md:w-[62%] md:gap-14 md:py-24">
        <p className="rv [--rv-x:40px] text-center font-display text-[clamp(3rem,13.5vw,5.5rem)] font-black uppercase leading-[0.95] tracking-[-0.01em] sm:text-[clamp(2.6rem,7vw,5.5rem)] sm:text-left">
          Leave
          <span className="block">loaded.</span>
        </p>

        <div className="rv [--rv-x:40px] [animation-range:entry_20%_entry_75%]">
          <Link
            to="/make-your-own"
            className="group inline-flex items-center gap-2 whitespace-nowrap rounded-pill bg-brand-white px-7 py-4 font-display text-sm font-bold text-brand-blue shadow-[4px_4px_0_#14161a] press hover:-translate-y-0.5 active:shadow-[2px_2px_0_#14161a] md:text-base"
          >
            Make your own
            <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </div>
  </section>
);
