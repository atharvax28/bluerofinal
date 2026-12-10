import React, { useEffect, useRef } from "react";

/* Turns the cup as you scroll, using four photos of it (one per side) handed over one after another and ending back on
   the first. No extra scroll length and nothing pinned: progress is simply how far the cup has travelled through the
   screen. The next photo fades in, eased, on top of the current one (which stays solid underneath, so the cup never goes
   see-through). The scroll listener only runs while the cup is on screen, and writes straight to the images. Visitors who
   asked for reduced motion see the front view only. */

const FRAMES = [1, 2, 3, 4].map((n) => `/assets/spin/spin-${n}.webp`);

/* the slice of the trip through the screen that does the turning: it starts once the cup is well into view and is done
   before it leaves, so every side is seen while the cup is visible */
const FROM = 0.28;
const TO = 0.74;

export const ScrollSpin: React.FC<{ label: string; className?: string }> = ({ label, className }) => {
  const box = useRef<HTMLDivElement>(null);
  const imgs = useRef<(HTMLImageElement | null)[]>([]);

  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const paint = () => {
      const { top, height } = el.getBoundingClientRect();
      const trip = (window.innerHeight - top) / (window.innerHeight + height); // 0 = just entering, 1 = just gone
      const t = Math.min(1, Math.max(0, (trip - FROM) / (TO - FROM)));
      const f = t * FRAMES.length; // 0..4, where 4 is the front again
      const step = Math.min(FRAMES.length - 1, Math.floor(f));
      // a short hold on each side, then an eased blend into the next
      const x = Math.min(1, Math.max(0, (f - step - 0.15) / 0.7));
      const blend = t >= 1 ? 1 : x * x * (3 - 2 * x);
      const current = step % FRAMES.length;
      const next = (step + 1) % FRAMES.length;
      imgs.current.forEach((img, i) => {
        if (!img) return;
        img.style.opacity = i === current ? "1" : i === next ? blend.toFixed(3) : "0";
        img.style.zIndex = i === next ? "2" : i === current ? "1" : "0";
      });
    };

    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        paint();
      });
    };
    let listening = false;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !listening) {
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        listening = true;
        paint();
      } else if (!entry.isIntersecting && listening) {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
        listening = false;
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div ref={box} role="img" aria-label={label} className={`relative aspect-square ${className ?? ""}`}>
      {FRAMES.map((src, i) => (
        <img
          key={src}
          ref={(n) => {
            imgs.current[i] = n;
          }}
          src={src}
          alt=""
          width={1254}
          height={1254}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="absolute inset-0 h-full w-full select-none object-contain drop-shadow-[0_24px_28px_rgba(16,29,132,0.25)]"
          style={{ opacity: i === 0 ? 1 : 0 }}
        />
      ))}
    </div>
  );
};
