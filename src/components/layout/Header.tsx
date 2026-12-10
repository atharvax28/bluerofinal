import React, { Suspense, lazy, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useCart } from "../../lib/cart-context";
import { HyperText } from "../ui/hyper-text";
import { MobileNav } from "./MobileNav";

// the desktop menu library only loads on desktop
const DesktopNav = lazy(() => import("./DesktopNav").then((m) => ({ default: m.DesktopNav })));

const pill =
  "press group-data-[over]/hdr:text-white group-data-[over]/hdr:hover:bg-white/15 group-data-[over]/hdr:hover:text-white group-data-[over]/hdr:aria-[current=page]:bg-white/15 group-data-[over]/hdr:aria-[current=page]:text-white inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-pill px-3.5 font-display text-[16px] font-bold text-brand-ink outline-none transition-colors hover:bg-brand-blue-tint hover:text-brand-blue focus-visible:ring-2 focus-visible:ring-brand-blue/40";

export const Header: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [wide, setWide] = useState(() => typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches);
  const [onDark, setOnDark] = useState(false);
  const { itemCount, open } = useCart();
  const location = useLocation();

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setWide(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  // The bar floats transparent while a section marked data-nav-dark sits under its centre line (the hero), and turns
  // solid otherwise. IntersectionObserver watches a 1px line at the bar's centre, so there is no per-scroll work.
  useEffect(() => {
    const dark = document.querySelectorAll("[data-nav-dark]");
    if (!dark.length) {
      setOnDark(false);
      return;
    }
    let io: IntersectionObserver | undefined;
    const hit = new Set<Element>();
    const watch = () => {
      io?.disconnect();
      hit.clear();
      const bottom = Math.max(0, window.innerHeight - 37);
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) hit.add(e.target);
            else hit.delete(e.target);
          }
          setOnDark(hit.size > 0);
        },
        { rootMargin: `-36px 0px -${bottom}px 0px` }
      );
      dark.forEach((el) => io!.observe(el));
    };
    watch();
    window.addEventListener("resize", watch);
    return () => {
      io?.disconnect();
      window.removeEventListener("resize", watch);
    };
  }, [location.pathname]);

  const over = onDark && !mobileOpen;

  return (
    <header
      data-over={over ? "" : undefined}
      className={`site-header group/hdr sticky top-0 z-50 w-full border-b transition-colors duration-300 ${
        location.pathname === "/" ? "-mb-[4.5rem]" : ""
      } ${over ? "border-transparent bg-transparent" : "border-brand-border bg-brand-cream/95 backdrop-blur-sm"}`}
    >
      {/* fixed height: a header that resizes on scroll shifts the whole page (and the pinned hero) */}
      <div className="px-site">
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-4">
        <Link to="/" className="flex shrink-0 items-center">
          <span className="sr-only">Bluero, home</span>
          <span aria-hidden className="inline-block min-w-[3.6em] text-[1.8rem] md:text-[2.1rem] leading-[1.2]">
          <HyperText
            as="span"
            duration={700}
            delay={3000}
            animateOnHover={false}
            className="font-display text-[1.8rem] md:text-[2.1rem] font-black tracking-[-0.01em] uppercase leading-none text-brand-ink group-data-[over]/hdr:text-white py-0 overflow-visible"
          >
            Bluero
          </HyperText>
          </span>
        </Link>

        {/* Desktop nav: shadcn Navigation Menu (Base UI), fetched only when the screen is wide enough to show it */}
        {wide && (
          <Suspense fallback={<div className="hidden h-10 w-[34rem] lg:block" aria-hidden />}>
            <DesktopNav />
          </Suspense>
        )}

        <div className="flex items-center gap-1">
          <button onClick={open} className={pill}>
            Bag{" "}
            <span
              key={itemCount}
              className={`grid min-w-5 place-items-center rounded-pill px-1.5 py-0.5 font-mono motion-safe:animate-[badge-pop_300ms_cubic-bezier(0.23,1,0.32,1)] text-[11px] tabular-nums ${
                itemCount > 0 ? "bg-brand-blue text-brand-white group-data-[over]/hdr:bg-white group-data-[over]/hdr:text-brand-blue" : "bg-brand-ink/10 text-brand-ink group-data-[over]/hdr:bg-white/20 group-data-[over]/hdr:text-white"
              }`}
            >
              {itemCount}
            </span>
            <span className="sr-only"> {itemCount === 1 ? "item" : "items"} in your order, open order bag</span>
          </button>

          <button
            className={`${pill} size-11 h-11! justify-center px-0! lg:hidden`}
            onClick={() => setMobileOpen((v) => !v)}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {/* three lines that turn into a cross while the menu is open */}
            <span aria-hidden className="relative block h-3.5 w-5">
              <span className={`absolute left-0 h-0.5 w-full rounded-full bg-current transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] top-0 ${mobileOpen ? "translate-y-1.5 rotate-45" : ""}`} />
              <span className={`absolute left-0 h-0.5 w-full rounded-full bg-current transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] top-1.5 ${mobileOpen ? "opacity-0" : ""}`} />
              <span className={`absolute left-0 h-0.5 w-full rounded-full bg-current transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] top-3 ${mobileOpen ? "-translate-y-1.5 -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </div>
      </div>

      <MobileNav open={mobileOpen} onNavigate={() => setMobileOpen(false)} />
    </header>
  );
};
