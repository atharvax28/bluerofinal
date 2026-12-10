import React from "react";
import { Link } from "react-router-dom";

const LINKS: [string, string][] = [
  ["/", "Home"],
  ["/locations", "Location"],
  ["/make-your-own", "Make your own"],
  ["/dreams", "Dreams"],
  ["/#careers", "Careers"],
  ["/contact", "Contact"],
];

/* Mobile drawer, Swiss style: big flush-left type in numbered rows split by hairlines. Always mounted; `open` only flips
   data-open, and CSS does the rest (the panel grows from 0fr to 1fr, each row slides in after its neighbour). */
export const MobileNav: React.FC<{ open: boolean; onNavigate: () => void }> = ({ open, onNavigate }) => (
  <nav
    id="mobile-nav"
    aria-label="Mobile"
    inert={!open}
    data-open={open ? "" : undefined}
    className="group/nav lg:hidden grid grid-rows-[0fr] invisible bg-brand-cream opacity-0 transition-[grid-template-rows,opacity,visibility] duration-[350ms] ease-[cubic-bezier(0.23,1,0.32,1)] [transition-delay:0s,0s,350ms] data-[open]:visible data-[open]:grid-rows-[1fr] data-[open]:border-t data-[open]:border-brand-ink data-[open]:opacity-100 data-[open]:[transition-delay:0s,0s,0s]"
  >
    <div className="overflow-hidden">
      <div className="px-site pb-8">
        {LINKS.map(([href, label], i) => (
          <div
            key={href}
            style={{ "--i": i } as React.CSSProperties}
            className="-translate-x-4 border-b border-brand-ink/15 opacity-0 transition-[opacity,transform] duration-[350ms] ease-[cubic-bezier(0.23,1,0.32,1)] group-data-[open]/nav:translate-x-0 group-data-[open]/nav:opacity-100 group-data-[open]/nav:[transition-delay:calc(60ms+var(--i)*45ms)]"
          >
            <Link
              to={href}
              onClick={() => onNavigate()}
              className="flex items-center gap-4 py-3.5 font-display text-[2rem] font-black leading-none tracking-[-0.01em] text-brand-ink transition-colors hover:text-brand-blue"
            >
              <span aria-hidden className="w-6 shrink-0 font-mono text-[11px] font-medium tracking-normal text-brand-blue tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </span>
              {label}
            </Link>
          </div>
        ))}

      </div>
    </div>
  </nav>
);
