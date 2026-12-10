import React, { useEffect, useRef, useState } from "react";

const photos = [
  { src: "/assets/images/location/event-players-holding-cups.webp", alt: "Players at a Bluero pop-up holding Bluero cups" },
  { src: "/assets/images/location/event-pickleball-player-with-cup.webp", alt: "A pickleball player with a Bluero cup" },
  { src: "/assets/images/location/event-guest-with-loaded-cup.webp", alt: "A guest enjoying a loaded Bluero cup at a pop-up" },
  { src: "/assets/images/location/event-stall-guests.webp", alt: "Guests at the Bluero stall" },
  { src: "/assets/images/location/event-guest-eating-kumpir.webp", alt: "A guest tucking into a Bluero cup" },
  { src: "/assets/images/location/event-popup-tent.webp", alt: "The Bluero pop-up tent" },
];

const rows = [
  { items: photos, anim: "animate-marquee" },
  { items: [...photos].reverse(), anim: "animate-marquee-reverse" },
];

export const Proof: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  // Phones keep decoding and compositing the whole strip even off screen, so only run it while in view.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
  <section ref={ref} id="photo-wall" aria-label="Photos from our pop-ups" className="py-16 md:py-20 bg-brand-cream overflow-hidden">
    <div className="flex flex-col gap-4 md:gap-6">
      {rows.map((row) => (
        <div key={row.anim} className={`flex gap-4 md:gap-6 w-max ${row.anim}`}
          style={{ animationPlayState: visible ? "running" : "paused" }}>
          {/* duplicated once so the -50% loop is seamless; the second copy is decorative */}
          {[...row.items, ...row.items].map((p, i) => (
            <img
              key={`${p.src}-${i}`}
              src={p.src}
              alt={i < row.items.length ? p.alt : ""}
              aria-hidden={i < row.items.length ? undefined : true}
              loading="lazy"
              className="w-56 sm:w-72 aspect-[4/5] object-cover object-top rounded-card shrink-0"
            />
          ))}
        </div>
      ))}
    </div>

  </section>
  );
};
