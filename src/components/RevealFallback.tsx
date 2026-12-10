import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";

/* Browsers without CSS scroll-driven animations (older iPhones, Firefox) get the same reveal the old way: each .rv
   element fades in once when it scrolls into view. Where the CSS works this does nothing at all. */
export const RevealFallback: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    const css = typeof CSS !== "undefined" && CSS.supports("animation-timeline", "view()");
    if (css || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    root.dataset.rvJs = "";
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("rv-in");
          io.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -60px 0px" }
    );
    const seen = new WeakSet<Element>();
    const scan = () =>
      document.querySelectorAll(".rv").forEach((n) => {
        if (seen.has(n)) return;
        seen.add(n);
        io.observe(n);
      });
    scan();
    const mo = new MutationObserver(scan); // sections below the hero mount later
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
      delete root.dataset.rvJs;
    };
  }, [pathname]);
  return null;
};
