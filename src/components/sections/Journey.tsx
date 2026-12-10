import React from "react";

/* The journey timeline (ported from the revamp): alternating photo + badge + caption rows that slide in
   from alternate sides. */
type Stop = {
  badge: string;
  badgeTone: "cheese" | "white";
  title: string;
  body: string;
  photo: string;
  alt: string;
  w: number;
  h: number;
};

const STOPS: Stop[] = [
  {
    badge: "2018",
    badgeTone: "white",
    title: "It began in Istanbul",
    body: "One loaded jacket potato on an Istanbul street corner, and Aryan knew Bombay needed its own.",
    photo: "/assets/images/products/bluerobowl-fresh-toppings.webp",
    alt: "A BLUERO cup held up at the stall",
    w: 1100,
    h: 1467,
  },
  {
    badge: "Pop-up no. 1",
    badgeTone: "cheese",
    title: "Our first stall",
    body: "One tent, one oven and a very long queue. For a weekend, Bombay had its first loaded potato bar.",
    photo: "/assets/images/location/event-popup-tent.webp",
    alt: "The Bluero pop-up tent at an event",
    w: 554,
    h: 984,
  },
  {
    badge: "On tour",
    badgeTone: "white",
    title: "Courts, campuses, cafés",
    body: "Pickleball games, college fests, markets. Wherever Bombay gathers, we bring the oven.",
    photo: "/assets/images/location/event-pickleball-player-with-cup.webp",
    alt: "A player at a pickleball event holding a Bluero cup",
    w: 900,
    h: 1199,
  },
  {
    badge: "Now open",
    badgeTone: "cheese",
    title: "Home in Bandra",
    body: "Our first store. The same hot, loaded cup, now with a permanent address.",
    photo: "/assets/images/location/event-stall-guests.webp",
    alt: "Guests gathered at the Bluero stall",
    w: 554,
    h: 984,
  },
];

const Badge: React.FC<{ tone: "cheese" | "white"; rotate: number; children: React.ReactNode }> = ({ tone, rotate, children }) => (
  <span
    style={{ transform: `rotate(${rotate}deg)` }}
    className={`inline-block rounded-full px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.06em] text-brand-ink shadow-[2px_2px_0_rgba(20,22,26,0.45)] ${
      tone === "cheese" ? "bg-[#ffc53d]" : "bg-white"
    }`}
  >
    {children}
  </span>
);

/* natural aspect ratio: photos show whole (no crop), width/height attrs reserve layout space */
const photoFrame = "block h-auto w-full rounded-[28px] border-[6px] border-white shadow-[6px_6px_0_#1b2fc4]";

export const Journey: React.FC = () => (
  <section id="journey" className="relative overflow-clip bg-brand-cream px-site py-20 md:py-32">
    <div className="mx-auto max-w-5xl">
      <div className="rv [--rv-y:24px] mb-14 text-center md:mb-20">
        <div className="mb-5">
          <Badge tone="cheese" rotate={3}>
            The journey
          </Badge>
        </div>
        <h2 className="font-display text-[clamp(2.4rem,6.5vw,5rem)] font-black uppercase leading-[0.95] tracking-[-0.01em] text-brand-ink">
          One cup,
          <span className="block text-brand-blue">all over town.</span>
        </h2>
      </div>

      <div className="relative flex flex-col gap-16 md:gap-24">
        {/* dashed spine down the middle on desktop */}
        <div aria-hidden className="absolute bottom-4 left-1/2 top-4 hidden w-0 border-l-2 border-dashed border-brand-blue/25 lg:block" />

        {STOPS.map((stop, i) => {
          const flip = i % 2 === 1;
          return (
            <div key={stop.badge} className={`grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-20 ${flip ? "lg:[&>*:first-child]:order-2" : ""}`}>
              <div className={`rv ${flip ? "[--rv-x:48px] [--rv-r:2deg]" : "[--rv-x:-48px] [--rv-r:-2deg]"} relative`}>
                <img src={stop.photo} alt={stop.alt} loading="lazy" width={stop.w} height={stop.h} className={photoFrame} />
                <div className="absolute -right-2 -top-4 z-10 md:-right-4">
                  <Badge tone={stop.badgeTone} rotate={flip ? 5 : -6}>
                    {stop.badge}
                  </Badge>
                </div>
              </div>

              <div className={`rv [animation-range:entry_15%_entry_70%] ${flip ? "[--rv-x:-48px]" : "[--rv-x:48px]"}`}>
                <h3 className="mb-3 font-display text-3xl font-black uppercase tracking-[-0.01em] text-brand-ink md:text-4xl">{stop.title}</h3>
                <p className="max-w-md text-base leading-relaxed text-brand-muted md:text-lg">{stop.body}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  </section>
);
