import React, { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { TRIAL_SCROLL_DRIVEN_HERO } from "../../lib/trial";
import { BowlGlow, HeroExtras } from "./HeroExtras";
import { withBrand } from "../ui/brand";

/* Scroll-pinned hero, recreated from the reference animation: the bowl tips from top-down to side-on while
   one caption swaps in around it. One 0..1 progress value drives everything, written straight to the
   DOM from a scroll listener (no React re-renders, and no animation library on the first load). */

const GRADIENT = "linear-gradient(115deg, #001a99 0%, #001270 48%, #00093f 100%)";

/* Two chapters in all: the top view (headline and tagline), then the front view with this one caption. */
const STEPS = [
  {
    eyebrow: "Bluero",
    title: "One product, one vision, infinite combinations.",
    body: "Inspired by the streets of Turkey, built your way.",
    bullets: ["Build your own, as many toppings as you like", "Butter and cheese in every cup", "Mashed to order, every time"],
    left: true,
    arrows: ["M 205 346 C 215 400 258 424 308 414"],
  },
];

/* Layout variant 2 uses this story as the chapter-02 caption instead of the line above (same words as the
   "First bite in Istanbul" step of the Journey section). */
const STORY = {
  title: "First bite in Istanbul",
  body: "On a street corner in Istanbul, Aryan bit into a loaded jacket potato and knew Bombay needed one of its own.",
};

/* Flat colour themes for the revamped layouts 4 and 5 (1-3 keep the original blue gradient). Colours are the site's own
   tokens plus the cheese yellow already used in the footer. `light` themes drop the white transparent header over the hero. */
type Theme = { bg: string; fg: string; head: string; cta: string; light: boolean };
const THEMES: (Theme | null)[] = [
  null,
  null,
  null,
  { bg: "#f6f4ee", fg: "#14161a", head: "text-brand-blue", cta: "bg-brand-blue text-white", light: true }, // 4 cream with ticker
  { bg: "#101d84", fg: "#f6f4ee", head: "text-brand-cream", cta: "bg-[#ffc53d] text-brand-ink", light: false }, // 5 deep blue, name on the bottom edge
];

/** piecewise-linear map: xs ascending, clamped at both ends */
function pw(p: number, xs: number[], ys: number[]): number {
  if (p <= xs[0]) return ys[0];
  for (let i = 1; i < xs.length; i++) {
    if (p <= xs[i]) {
      const t = (p - xs[i - 1]) / (xs[i] - xs[i - 1]);
      return ys[i - 1] + (ys[i] - ys[i - 1]) * t;
    }
  }
  return ys[ys.length - 1];
}

type Frame = Record<string, { o?: number; t?: string }>;

/** Everything the hero animates, as a pure function of scroll progress p (0..1). `lift` renders the phone bowl's rise:
    the JS path gives it pixels, the CSS path gives it calc(var(--lift) * f). */
function compute(p: number, phone: boolean, lift: (f: number) => string): Frame {
  const f: Frame = {};
  const o = (k: string, v: number) => {
    (f[k] ??= {}).o = v;
  };
  const t = (k: string, v: string) => {
    (f[k] ??= {}).t = v;
  };

  // Easing on every hand-over (smoothstep), so nothing starts or stops mechanically. The last stretch of the pin is not
  // dead scroll either: the bowl keeps drifting slowly to the very end, so the page never feels stuck before it releases.
  const sm = (x: number) => x * x * (3 - 2 * x);
  const fade = (a: number, b: number) => sm(pw(p, [a, b], [0, 1]));

  // the headline block ("Bluero" and the tagline) eases out to the left as the bowl turns
  const w = fade(0.04, 0.22);
  o("word", 1 - w);
  t("word", `translateX(${-12 * w}%)`);
  const intro = fade(0.04, 0.16);
  o("cta", 1 - intro);
  o("extras", 1 - intro); // layout 1's extra callouts and buttons leave with the intro text
  o("cue", 1 - pw(p, [0, 0.03], [0, 1]));

  // the bowl: seen from above, then handed over to the front view
  if (phone) {
    // The copy takes the bottom of the screen; lift the bowl until it ends just above the copy, whatever the screen
    // height. All numbers come from the live layout, so nothing is guessed per device.
    const rise = sm(pw(p, [0.04, 0.3], [0, 1]));
    t("bowl", `translate3d(-50%, calc(-50% + ${lift(rise)}), 0) scale(${pw(p, [0, 1], [1, 1.06])})`);
  } else {
    const sc = pw(p, [0, 1], [1, 1.14]);
    const y = -2 + 5 * sm(pw(p, [0.3, 0.55], [0, 1]));
    t("bowl", `translate(-50%, calc(-50% + ${y}vh)) scale(${sc})`);
  }
  // two camera views, handed over once: top-down for chapter 01, then the front view
  // the new view arrives on top before the old one leaves, so the bowl never goes see-through half way
  o("top", 1 - fade(0.46, 0.58));
  t("top", "translate(-50%, -50%)"); // centred on the bowl; no rotation (the three-quarter photo must stay upright)
  o("side", fade(0.34, 0.5));
  o("glow2", fade(0.34, 0.54)); // the glow under the front view arrives with it

  // chapter 02: the caption for the front view
  o("ch0", fade(0.54, 0.7));
  t("chText0", `translateY(${24 * (1 - fade(0.54, 0.72))}px)`);
  return f;
}

/* Bowl images that are fully transparent are also hidden, so the phone does not keep four big layers alive. */
const HIDE_WHEN_CLEAR = new Set(["top", "side", "cta", "extras", "glow2"]);

const NUM = /-?\d*\.?\d+(?:e-?\d+)?/g;
const rounded = (s: string) => s.replace(NUM, (m) => String(+(+m).toFixed(4)));

/** CSS @keyframes sampled from compute() every 1%; every breakpoint sits on a whole percent, so this is exact, and
    stops that lie on a straight line between their neighbours are dropped. */
function keyframesCss(phone: boolean, only?: string): string {
  const lift = (f: number) => `calc(var(--lift) * ${+f.toFixed(4)})`;
  const frames = Array.from({ length: 101 }, (_, i) => compute(i / 100, phone, lift));
  let css = "";
  for (const k of Object.keys(frames[0])) {
    if (only && k !== only) continue;
    const hide = HIDE_WHEN_CLEAR.has(k);
    const vec = frames.map((fr) => [fr[k].o ?? 0, ...(fr[k].t?.match(NUM) ?? []).map(Number)]);
    const rows: string[] = [];
    for (let i = 0; i <= 100; i++) {
      const edge = i === 0 || i === 100;
      const bend = !edge && vec[i].some((v, d) => Math.abs(v - (vec[i - 1][d] + vec[i + 1][d]) / 2) > 1e-6);
      const flip = hide && !edge && (frames[i][k].o ?? 0) > 0 !== (frames[i - 1][k].o ?? 0) > 0;
      if (!edge && !bend && !flip) continue;
      const fr = frames[i][k];
      const parts = [
        fr.o !== undefined ? `opacity:${+fr.o.toFixed(4)}` : "",
        hide ? `visibility:${(fr.o ?? 0) > 0 ? "visible" : "hidden"}` : "",
        fr.t !== undefined ? `transform:${rounded(fr.t)}` : "",
      ].filter(Boolean);
      rows.push(`${i}%{${parts.join(";")}}`);
    }
    css += `@keyframes hs-${k}-${phone ? "p" : "d"}{${rows.join("")}}`;
  }
  return css;
}

let heroCssCache = "";
function heroCss(): string {
  if (heroCssCache) return heroCssCache;
  const keys = Object.keys(compute(0, false, () => "0px"));
  const rules = keys.map((k) => (k === "bowl" ? "" : `#home[data-driven] [data-hs="${k}"]{animation-name:hs-${k}-d}`)).join("");
  heroCssCache =
    keyframesCss(false) +
    keyframesCss(true, "bowl") +
    "#home[data-driven]{view-timeline:--hs block;view-timeline-inset:0px}" + // 0 inset: ignore the page's scroll-padding-top
    "#home[data-driven] [data-hs]{animation-duration:auto;animation-timing-function:linear;animation-fill-mode:both;animation-timeline:--hs;animation-range:contain 0% contain 100%}" +
    rules +
    '@media (min-width:768px){#home[data-driven] [data-hs="bowl"]{animation-name:hs-bowl-d}}' +
    '@media (max-width:767px){#home[data-driven] [data-hs="bowl"]{animation-name:hs-bowl-p}}';
  return heroCssCache;
}

const timelineSupported = () => typeof CSS !== "undefined" && CSS.supports("animation-timeline", "view()");
const wantsCssDriven = () =>
  TRIAL_SCROLL_DRIVEN_HERO && timelineSupported() && new URLSearchParams(window.location.search).get("hero") !== "js";

const prefersReducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const HeroStory: React.FC = () => {
  const [reduce] = useState(prefersReducedMotion);
  // five first-screen layouts to compare (1 is the current one, 4-5 are full revamps): the small button in the hero cycles them, or open /?v=1 ... /?v=5
  const [params, setParams] = useSearchParams();
  const variant = Math.min(5, Math.max(1, Number(params.get("v")) || 1));
  const [cssMode] = useState(() => !prefersReducedMotion() && wantsCssDriven());
  const [ready, setReady] = useState(false);
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const el = useRef<Record<string, HTMLElement | null>>({});
  const lift = useRef(0);
  const set = (k: string) => (n: HTMLElement | null) => {
    el.current[k] = n;
    if (n) n.dataset.hs = k; // the CSS keyframes find each animated part through this
  };

  // the first bowl is the LCP; the front view is only needed once you scroll, so fetch them when idle
  useEffect(() => {
    const go = () => setReady(true);
    const idle = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const id = idle ? idle(go, { timeout: 2500 }) : window.setTimeout(go, 1800);
    window.addEventListener("scroll", go, { once: true, passive: true }); // scrolled before idle: fetch the front view now
    return () => {
      window.removeEventListener("scroll", go);
      if (idle) (window as unknown as { cancelIdleCallback: (n: number) => void }).cancelIdleCallback(id);
      else clearTimeout(id);
    };
  }, []);

  // the static first frame from the HTML (see scripts/prerender.mjs) can go as soon as the real bowl has painted over it
  useEffect(() => {
    const shell = document.querySelector("[data-shell]");
    if (!shell) return;
    const top = el.current.top as HTMLImageElement | null;
    let raf = 0;
    const drop = () => {
      raf = requestAnimationFrame(() => {
        raf = requestAnimationFrame(() => shell.remove());
      });
    };
    if (top?.decode) top.decode().then(drop, drop);
    else drop();
    return () => cancelAnimationFrame(raf);
  }, []);

  // trial: decode the front view ahead of time, so the first frame it shows costs nothing
  useEffect(() => {
    if (!ready || !TRIAL_SCROLL_DRIVEN_HERO) return;
    ["side"].forEach((k) => (el.current[k] as HTMLImageElement | null)?.decode?.().catch(() => {}));
  }, [ready]);

  useEffect(() => {
    if (reduce) return;
    const g = (k: string) => el.current[k];
    const mq = window.matchMedia("(max-width: 767px)");
    // phones: how far the bowl must rise to end above the chapter copy. Layout is read here, on load/resize only.
    const measure = () => {
      const bowl = g("bowl");
      if (!bowl || !mq.matches) return;
      const size = bowl.offsetWidth;
      const copyTop = Math.min(...[0].map((i) => g(`chText${i}`)?.offsetTop ?? Infinity));
      const targetCentre = Math.max(copyTop - 34 - size / 2, size / 2 + 96);
      lift.current = Math.min(0, targetCentre - bowl.offsetTop);
      bowl.style.setProperty("--lift", `${lift.current}px`);
    };
    measure();
    void document.fonts?.ready.then(measure); // the caption re-flows once Asap Condensed has loaded, so measure again then

    if (cssMode) {
      // CSS scroll-driven: the browser animates everything from the scroll position, no scroll listener at all
      const onResize = () => measure();
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    }

    const apply = (p: number) => {
      const frame = compute(p, mq.matches, (f) => `${f * lift.current}px`);
      for (const [k, v] of Object.entries(frame)) {
        const n = g(k);
        if (!n) continue;
        if (v.o !== undefined) {
          n.style.opacity = String(v.o);
          if (TRIAL_SCROLL_DRIVEN_HERO && HIDE_WHEN_CLEAR.has(k)) n.style.visibility = v.o > 0 ? "visible" : "hidden";
        }
        if (v.t !== undefined) n.style.transform = v.t;
      }
      const cta = g("cta");
      if (cta) {
        const live = (frame.cta?.o ?? 0) > 0.5;
        cta.tabIndex = live ? 0 : -1;
        cta.style.pointerEvents = live ? "auto" : "none";
        cta.setAttribute("aria-hidden", live ? "false" : "true");
      }
    };

    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const s = section.current;
        if (!s) return;
        const { top, height } = s.getBoundingClientRect();
        // measure the pinned stage itself: on iOS/Android window.innerHeight changes as the browser toolbar slides
        const range = height - (stage.current?.offsetHeight ?? window.innerHeight);
        apply(range > 0 ? Math.min(1, Math.max(0, -top / range)) : 0);
      });
    };
    apply(0);
    onScroll();
    // listen to scroll only while the hero is on screen; once you are past it nothing measures or writes
    let listening = false;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !listening) {
        window.addEventListener("scroll", onScroll, { passive: true });
        listening = true;
        onScroll();
      } else if (!e.isIntersecting && listening) {
        window.removeEventListener("scroll", onScroll);
        listening = false;
      }
    });
    if (section.current) io.observe(section.current);
    const onResize = () => {
      measure();
      onScroll();
    };
    window.addEventListener("resize", onResize);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [reduce, cssMode]);

  if (reduce) {
    return (
      <section id="home" data-nav-dark className="relative overflow-hidden px-site py-20 text-center text-white" style={{ backgroundImage: GRADIENT }}>
        <h1 className="font-display font-black uppercase text-[clamp(3rem,13vw,9rem)] tracking-[-0.01em] leading-[0.9]">Bluero</h1>
        <img src="/assets/bowls-0025cc-flat/bowl-top.webp" width={940} height={887} alt="A loaded Bluero Kumpir in its cup" className="mx-auto mt-8 w-[min(70vw,420px)] h-auto" />
        <p className="mt-6 text-white/80">Where dreams come alive.</p>
        <Link to="/make-your-own" className="mt-6 inline-block rounded-pill bg-white px-6 py-3 font-bold text-brand-blue">
          Make your own
        </Link>
      </section>
    );
  }

  // The three text pieces, then where each layout variant puts them (desktop only; phones stack them at the top).
  const firstPhoto = variant === 1 ? "bowl-top" : "bowl-topdown"; // layout 1: three-quarter photo; layouts 2-5: the original top-down one (no blue in it, so not recoloured)
  const firstDir = variant === 1 ? "/assets/bowls-0025cc-flat" : "/assets/photos";
  const theme = THEMES[variant - 1];
  const br = variant === 2 ? "hidden" : "max-md:hidden";
  const headSize = [
    "md:text-[6.4vw] xl:text-[min(8vw,8rem)]", // 1 current: left of the bowl
    "md:text-[8.5vw] xl:text-[min(9vw,8rem)]", // 2 centred above the bowl
    "md:text-[10vw] xl:text-[min(11vw,10rem)]", // 3 big, bottom left
    "md:text-[9vw] xl:text-[min(10vw,9rem)]", // 4 cream, top left
    "md:text-[17vw] md:leading-[0.78] xl:text-[min(18vw,16rem)]", // 5 deep blue, across the bottom edge
  ][variant - 1];
  const bSize = variant === 4 ? "md:text-[2.6vw]" : "md:text-2xl";
  const a = (
    <h1 className={`font-display font-black uppercase leading-[0.88] tracking-[-0.01em] max-md:text-[min(17vw,8svh)] ${headSize} ${theme?.head ?? ""}`}>
      Bluero
    </h1>
  );
  const b = (
    <p className={`font-display text-lg font-extrabold uppercase leading-tight tracking-tight [word-spacing:0.14em] text-current/90 max-md:mt-2 max-md:text-base max-md:tracking-[0.02em] md:not-first:mt-3 ${bSize}`}>
      Where dreams
      <br className={br} /> come alive.
    </p>
  );
  const c = (
    <p className="text-[11px] font-semibold uppercase leading-relaxed tracking-[0.16em] text-current/65 max-md:mt-3 max-md:max-w-[17rem] max-md:[text-wrap:balance] md:text-xs md:not-first:mt-4">
      Good food.
      <br className={br} /> Real ingredients.
      <br className={br} /> Made for you.
    </p>
  );
  const groups: { items: React.ReactNode[]; pos: string }[] = [
    [{ items: [a, b, c], pos: "md:left-0 md:top-[41%] md:-translate-y-1/2" }], // 1 current
    [
      // 2 name and tagline stacked above the bowl, the small line centred below it
      { items: [a, b], pos: "md:inset-x-0 md:top-[10vh] md:text-center" },
      { items: [c], pos: "md:inset-x-0 md:bottom-[13vh] md:text-center" },
    ],
    [
      // 3 big name bottom left, the small line top left
      { items: [a, b], pos: "md:left-0 md:bottom-[9vh]" },
      { items: [c], pos: "md:left-0 md:top-[14vh]" },
    ],
    [
      // 4 cream: name top left, tagline top right, and a ticker band along the bottom (below)
      { items: [a], pos: "md:left-0 md:top-[13vh]" },
      { items: [b], pos: "md:right-0 md:top-[16vh] md:text-right" },
    ],
    [
      // 5 deep blue: the name sits on the bottom edge like a film title, the lines above it
      { items: [a], pos: "md:inset-x-0 md:bottom-[3vh] md:text-center" },
      { items: [b], pos: "md:left-0 md:top-[14vh]" },
      { items: [c], pos: "md:right-0 md:top-[14vh] md:text-right" },
    ],
  ][variant - 1];
  const chapters = variant === 2 ? [{ ...STEPS[0], ...STORY }] : STEPS;

  return (
    <section
      id="home"
      ref={section}
      {...(theme?.light ? {} : { "data-nav-dark": "" })}
      data-driven={cssMode ? "" : undefined}
      className="relative h-[250vh] text-white"
      style={{ ...(theme ? { backgroundColor: theme.bg, color: theme.fg } : { backgroundImage: GRADIENT }), "--bowl": "min(54vw,46vh)" } as unknown as React.CSSProperties}
    >
      {cssMode && <style>{heroCss()}</style>}
      <div ref={stage} className="sticky top-0 stage-screen overflow-hidden">
        {!theme && (
          <>
            <div
              aria-hidden
              className="hs-dots pointer-events-none absolute inset-0 [background-size:24px_24px] [background-image:radial-gradient(rgba(255,255,255,0.2)_1.2px,transparent_1.2px)] [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_85%)]"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -top-40 right-[-12%] w-[760px] h-[760px] max-w-[130vw] [background-image:radial-gradient(closest-side,rgba(120,150,255,0.3),transparent)]"
            />
          </>
        )}

        <div className="h-full px-site">
        <div className="relative mx-auto h-full w-full max-w-7xl">
          {/* headline: plain "Bluero" plus two taglines, placed by the layout variant. Phones always stack them at the top. */}
          <div ref={set("word")} className="pointer-events-none absolute inset-0">
            <div className="max-md:absolute max-md:inset-x-0 max-md:top-[5.25rem] max-md:flex max-md:flex-col max-md:items-center max-md:text-center md:contents">
              {groups.map((g, gi) => (
                <div key={gi} className={`md:absolute ${g.pos}`}>
                  {g.items.map((el, i) => (
                    <React.Fragment key={i}>{el}</React.Fragment>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* the bowl */}
          <div
            ref={set("bowl")}
            className="hs-bowl absolute left-1/2 top-[46%] w-[var(--bowl)] aspect-square will-change-transform"
            style={{ transform: "translate(-50%, -50%)", top: variant === 2 ? "57%" : undefined }}
          >
            <img
              ref={set("top")}
              src={`${firstDir}/${firstPhoto}.webp`}
              srcSet={`${firstDir}/${firstPhoto}-640.webp 640w, ${firstDir}/${firstPhoto}.webp 940w`}
              sizes="min(54vw, 46vh)"
              width={940}
              height={variant === 1 ? 887 : 954}
              fetchPriority="high"
              decoding="async"
              alt={variant === 1 ? "A loaded Bluero Kumpir in its cup" : "A loaded Bluero bowl, seen from above"}
              className="absolute left-1/2 top-1/2 w-[104%] max-w-none h-auto will-change-[opacity] drop-shadow-[0_24px_30px_rgba(0,0,40,0.45)]"
            />
            {variant === 1 && <BowlGlow setRef={set("glow2")} />}
            <img
              ref={set("side")}
              src={ready ? "/assets/bowls-0025cc-flat/bowl-side.webp" : undefined}
              srcSet={ready ? "/assets/bowls-0025cc-flat/bowl-side-640.webp 640w, /assets/bowls-0025cc-flat/bowl-side.webp 1148w" : undefined}
              sizes="min(54vw, 46vh)"
              width={1148}
              height={919}
              decoding="async"
              alt="The Bluero cup, side on"
              style={{ opacity: 0, transform: "translate(-50%, -50%)" }}
              className="absolute left-1/2 top-1/2 w-[104%] max-w-none h-auto will-change-[opacity] drop-shadow-[0_24px_30px_rgba(0,0,40,0.45)]"
            />
            <Link
              ref={set("cta") as React.Ref<HTMLAnchorElement>}
              to="/make-your-own"
              className={`absolute -right-[4%] top-[2%] grid size-[4.5rem] place-items-center rounded-full text-center text-[10px] font-extrabold uppercase leading-tight tracking-wider shadow-lg ${theme?.cta ?? "bg-white text-brand-blue"}`}
            >
              Make
              <br />
              your own
            </Link>
          </div>

          {/* chapter 02 */}
          {chapters.map((s, i) => (
            <div key={s.title} ref={set(`ch${i}`)} style={{ opacity: 0 }} className="pointer-events-none absolute inset-0">
              <div
                ref={set(`chText${i}`)}
                className={`hs-copy absolute max-md:inset-x-0 max-md:bottom-[max(6rem,env(safe-area-inset-bottom))] md:top-[34%] md:w-[min(24vw,320px)] ${s.left ? "md:left-0" : "md:right-0"}`}
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-current/60 mb-2">{withBrand(s.eyebrow)}</p>
                <h2 className="hs-title font-display font-extrabold text-[1.65rem] md:text-4xl leading-tight mb-3">{s.title}</h2>
                <p className="hs-body text-sm md:text-[15px] text-current/75 leading-relaxed">{s.body}</p>
              </div>
              <svg aria-hidden viewBox="0 0 1000 625" preserveAspectRatio="none" className="absolute inset-0 hidden h-full w-full overflow-visible md:block">
                <defs>
                  <marker id={`ah${i}`} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="8" markerHeight="8" orient="auto">
                    <path d="M1.5 1.5 L8.5 5 L1.5 8.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  </marker>
                </defs>
                {s.arrows.map((d) => (
                  <path key={d} d={d} fill="none" stroke="currentColor" strokeOpacity="0.85" strokeWidth="1.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" markerEnd={`url(#ah${i})`} />
                ))}
              </svg>
              <ul className={`hs-bullets absolute hidden md:block md:bottom-[14%] md:w-[min(24vw,300px)] ${s.left ? "md:right-0" : "md:left-0"}`}>
                {s.bullets.map((b) => (
                  <li key={b} className="border-b border-current/50 py-2 text-xs text-current/80">
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div ref={set("cue")} className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[11px] uppercase tracking-[0.3em] text-current/70">
            Scroll
          </div>

          {variant === 1 && <HeroExtras setRef={set("extras")} />}

          {/* temporary: cycles through the five first-screen layouts while one is being chosen */}
          <button
            type="button"
            onClick={() => setParams({ v: String((variant % 5) + 1) }, { replace: true })}
            className={`absolute rounded-pill bg-current/15 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider hover:bg-current/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current right-0 max-md:top-[4.75rem] ${variant === 4 ? "md:bottom-20" : "md:bottom-6"}`}
          >
            <span className="max-md:hidden">Layout </span>
            {variant}/5 →
          </button>
        </div>
        </div>
        {variant === 4 && (
          <div aria-hidden className="absolute inset-x-0 bottom-0 overflow-hidden bg-brand-blue py-3 text-brand-cream">
            <div className="flex w-max animate-marquee whitespace-nowrap font-display text-xl font-black uppercase tracking-wide md:text-2xl">
              {[0, 1, 2, 3].map((n) => (
                <span key={n} className="pr-10">
                  Where dreams come alive &bull; Good food &bull; Real ingredients &bull; Made for you &bull;
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
