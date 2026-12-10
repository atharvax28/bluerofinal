import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MapPin } from "lucide-react";
import { SITE } from "../../data/site";

/* Extras for the hero's first screen (layout 1, desktop). Everything here is added around the bowl; the bowl, the
   headline and the existing text are untouched.
     - a ground shadow under the bowl, so it sits on the page instead of floating
     - ingredient callouts that point at what is really in the photo
     - a clear primary action under the headline (the old small bubble stays)
     - a "Visit us" card with the real address, filling the empty right side
   The wrapper takes the hero's own scroll fade (the "extras" key in HeroStory), so it leaves with the intro text. The
   entrance is staged once on load (~90ms apart); it is first-visit motion, so it is allowed to be a little generous. */

/* where each callout points inside the bowl box (percent of the bowl's width/height), and where its label sits */
const CALLOUTS = [
  { label: "Jalapeños", at: [46.5, 9], pill: [33, -18], to: [46.5, -10], align: "start" }, // straight up from the dot, well clear of the "Make your own" bubble
  { label: "Melted cheese", at: [63, 21], pill: [113, 30], align: "start" },
  { label: "Black olives", at: [66, 37], pill: [113, 46], align: "start" },
  { label: "Fresh salsa", at: [68, 58], pill: [113, 62], align: "start" },
] as const;

const enter = (i: number) => ({ animationDelay: `${650 + i * 90}ms` });

export const HeroExtras: React.FC<{ setRef: (n: HTMLElement | null) => void }> = ({ setRef }) => {
  const { address, mapsUrl } = SITE;
  return (
    <div ref={setRef} className="pointer-events-none absolute inset-0 max-md:hidden" style={{ opacity: 1 }}>
      {/* ground shadow under the bowl: a dark core with a soft blue-white glow. Everything above the bowl's lowest edge is
          cut away (and faded in below it), so the glow never touches the bowl or anything above it. */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 overflow-hidden"
        style={{
          top: "calc(46% + var(--bowl) * 0.42)",
          maskImage: "linear-gradient(to bottom, transparent 0, black calc(var(--bowl) * 0.1))",
          WebkitMaskImage: "linear-gradient(to bottom, transparent 0, black calc(var(--bowl) * 0.1))",
        }}
      >
        <div
          className="absolute left-1/2 h-[calc(var(--bowl)*0.1)] w-[calc(var(--bowl)*0.78)] -translate-x-1/2 rounded-[50%] bg-[rgba(0,0,40,0.5)] shadow-[0_0_70px_34px_rgba(150,180,255,0.95)] blur-[16px]"
          style={{ top: "calc(var(--bowl) * 0.03)" }}
        />
      </div>

      {/* ingredient callouts: dot on the food, thin line, label */}
      <div aria-hidden className="absolute left-1/2 top-[46%] aspect-square w-[var(--bowl)] -translate-x-1/2 -translate-y-1/2">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
          {CALLOUTS.map((c, i) => (
            <line
              key={c.label}
              x1={c.at[0]}
              y1={c.at[1]}
              x2={"to" in c ? c.to[0] : c.pill[0] - 1.5}
              y2={"to" in c ? c.to[1] : c.pill[1] + 3}
              stroke="white"
              strokeOpacity="0.55"
              strokeWidth="1"
              strokeDasharray="2 3"
              vectorEffect="non-scaling-stroke"
              className="hx-in"
              style={enter(i)}
            />
          ))}
        </svg>
        {CALLOUTS.map((c, i) => (
          <React.Fragment key={c.label}>
            <span
              className="hx-in absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_0_3px_rgba(255,255,255,0.25)]"
              style={{ left: `${c.at[0]}%`, top: `${c.at[1]}%`, ...enter(i) }}
            />
            <span
              className="hx-in absolute whitespace-nowrap rounded-pill bg-white/12 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white ring-1 ring-white/25"
              style={{ left: `${c.pill[0]}%`, top: `${c.pill[1]}%`, ...enter(i) }}
            >
              {c.label}
            </span>
          </React.Fragment>
        ))}
      </div>

      {/* primary action under the headline block */}
      <div className="hx-in pointer-events-auto absolute left-0 top-[66%] flex items-center gap-3" style={enter(4)}>
        <Link
          to="/make-your-own"
          className="press group inline-flex min-h-11 items-center gap-2 rounded-pill bg-white px-6 text-sm font-semibold text-brand-blue [@media(hover:hover)]:hover:bg-brand-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Build your cup
          <ArrowRight size={16} strokeWidth={2} aria-hidden className="transition-transform duration-150 ease-out [@media(hover:hover)]:group-hover:translate-x-0.5" />
        </Link>
        <Link
          to="/locations"
          className="press inline-flex min-h-11 items-center rounded-pill px-5 text-sm font-semibold text-white ring-1 ring-white/40 [@media(hover:hover)]:hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Find us
        </Link>
      </div>

      {/* visit card: real address, fills the empty right side */}
      {address && (
        <div
          className="hx-in pointer-events-auto absolute bottom-[15vh] right-0 w-[min(19rem,22vw)] min-w-[16rem] rounded-card bg-white/10 p-5 ring-1 ring-white/20"
          style={enter(5)}
        >
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/75">
            <MapPin size={14} strokeWidth={1.5} aria-hidden /> Visit us
          </p>
          <p className="mt-3 text-sm leading-relaxed text-white/90">
            {address[0]}, {address[1]}, {address[2]}
          </p>
          <div className="mt-4 flex items-center justify-between gap-3 text-xs">
            <span className="font-semibold uppercase tracking-[0.12em] text-white/70">100% vegetarian</span>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="press inline-flex min-h-11 items-center font-semibold text-white underline underline-offset-4 [@media(hover:hover)]:hover:text-[#ffc53d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Get directions
              <span className="sr-only"> (opens Google Maps in a new tab)</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

/* The same ground glow for the second view (the front-on cup). It sits inside the bowl's own box so it moves and grows
   with the cup, starts below the cup's lowest edge (91.5% of the box) so it never touches the cup, and fades in with the
   front view through the "glow2" key in HeroStory. */
export const BowlGlow: React.FC<{ setRef: (n: HTMLElement | null) => void }> = ({ setRef }) => (
  <div ref={setRef} aria-hidden className="pointer-events-none absolute inset-x-[-30%] top-[91.5%] h-[45%] max-md:hidden" style={{ opacity: 0 }}>
    <div
      className="absolute inset-0 overflow-hidden"
      style={{
        maskImage: "linear-gradient(to bottom, transparent 0, black calc(var(--bowl) * 0.1))",
        WebkitMaskImage: "linear-gradient(to bottom, transparent 0, black calc(var(--bowl) * 0.1))",
      }}
    >
      <div
        className="absolute left-1/2 h-[calc(var(--bowl)*0.1)] w-[calc(var(--bowl)*0.78)] -translate-x-1/2 rounded-[50%] bg-[rgba(0,0,40,0.5)] shadow-[0_0_70px_34px_rgba(150,180,255,0.95)] blur-[16px]"
        style={{ top: "calc(var(--bowl) * 0.03)" }}
      />
    </div>
  </div>
);
