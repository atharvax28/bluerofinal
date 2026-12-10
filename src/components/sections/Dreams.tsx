import React, { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Honeypot } from "../ui/honeypot";
import { loadMyDreams, saveMyDream, logDream, loadSharedDreams } from "../../lib/dreams";
import { SEED_DREAMS } from "../../data/seedDreams";
import { LinesGradientShader } from "../ui/lines-gradient-shader";

type Kind = "mine" | "visitor" | "example";

const MAX_LEN = 200;

const TRAVEL = 62; // px the knob can be pulled down
const K = 170; // spring stiffness
const C = 11; // damping: under-damped on purpose, so the knob overshoots and settles like a real lever

/* A draggable lever. The knob follows the pointer down the track, and on release a spring pulls it back with a bounce.
   A tap (or Enter/Space) gives it a downward kick instead. The pull fires once when it passes 75% of the travel. All
   motion is written straight to the DOM from one rAF loop that stops when the knob is at rest. */
const Lever: React.FC<{ onPull: () => void }> = ({ onPull }) => {
  const knob = useRef<HTMLButtonElement>(null);
  const s = useRef({ y: 0, v: 0, drag: false, grab: 0, moved: false, fired: false, raf: 0 });
  const pull = useRef(onPull);
  pull.current = onPull;

  const paint = () => {
    if (knob.current) knob.current.style.transform = `translate(-50%, ${s.current.y.toFixed(2)}px)`;
  };
  const run = () => {
    const st = s.current;
    if (st.raf) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      if (!st.drag) {
        st.v += (-K * st.y - C * st.v) * dt;
        st.y += st.v * dt;
        if (st.y > TRAVEL) {
          st.y = TRAVEL;
          st.v *= -0.35; // hits the bottom stop
        }
        if (Math.abs(st.y) < 0.2 && Math.abs(st.v) < 3) {
          st.y = 0;
          st.v = 0;
          st.raf = 0;
          paint();
          return;
        }
      }
      paint();
      st.raf = requestAnimationFrame(tick);
    };
    st.raf = requestAnimationFrame(tick);
  };
  useEffect(() => () => cancelAnimationFrame(s.current.raf), []);

  const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const kick = () => {
    pull.current();
    if (reduce()) return;
    s.current.v = 720; // a tap throws the knob down; the spring brings it back
    run();
  };

  return (
    <span className="relative h-28 w-11 rounded-full bg-brand-blue/15">
      <button
        ref={knob}
        type="button"
        aria-label="Pull the lever to see a dream"
        className="absolute left-1/2 top-1.5 size-8 cursor-grab touch-none rounded-full bg-brand-blue ring-2 ring-white shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue active:cursor-grabbing"
        style={{ transform: "translate(-50%, 0px)" }}
        onPointerDown={(e) => {
          if (reduce()) return;
          const st = s.current;
          e.currentTarget.setPointerCapture(e.pointerId);
          st.drag = true;
          st.moved = false;
          st.fired = false;
          st.grab = e.clientY - st.y;
          st.v = 0;
          run();
        }}
        onPointerMove={(e) => {
          const st = s.current;
          if (!st.drag) return;
          st.y = Math.max(-8, Math.min(TRAVEL, e.clientY - st.grab));
          if (Math.abs(st.y) > 4) st.moved = true;
          if (!st.fired && st.y >= TRAVEL * 0.75) {
            st.fired = true;
            pull.current();
          }
        }}
        onPointerUp={() => {
          const st = s.current;
          if (!st.drag) return;
          st.drag = false;
          if (!st.moved && !st.fired) kick(); // a tap rather than a drag
        }}
        onPointerCancel={() => {
          s.current.drag = false;
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            kick();
          }
        }}
        onClick={(e) => {
          if (e.detail > 0 && reduce()) pull.current(); // reduced motion skips the drag above, so a mouse/touch click does the pull
        }}
      />
    </span>
  );
};

export const Dreams: React.FC = () => {
  const [mine, setMine] = useState<string[]>(loadMyDreams);
  const [shared, setShared] = useState<string[]>([]);
  useEffect(() => {
    void loadSharedDreams().then(setShared);
  }, []);
  const [dreamText, setDreamText] = useState("");
  const [shown, setShown] = useState<{ text: string; kind: Kind } | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [sent, setSent] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const pull = useCallback(() => {
    if (spinning) return;
    const pool: { text: string; kind: Kind }[] = [
      ...mine.map((text) => ({ text, kind: "mine" as const })),
      ...shared.map((text) => ({ text, kind: "visitor" as const })),
      ...SEED_DREAMS.map((text) => ({ text, kind: "example" as const })),
    ];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setSpinning(true);
    const ticks = reduce ? 1 : 6;
    for (let i = 0; i < ticks; i++) {
      timers.current.push(
        window.setTimeout(() => {
          setShown(pool[Math.floor(Math.random() * pool.length)]);
          if (i === ticks - 1) setSpinning(false);
        }, 100 * i)
      );
    }
  }, [mine, shared, spinning]);

  const submit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const text = dreamText.trim();
      if (!text) return;
      setMine((p) => [text, ...p]);
      saveMyDream(text);
      void logDream(text);
      setDreamText("");
      setSent(true);
      toast.success("Dream received");
      timers.current.push(window.setTimeout(() => setSent(false), 3500));
    },
    [dreamText]
  );

  const dreamType = "font-display text-[clamp(1.375rem,2.2vw,1.875rem)] font-bold leading-tight [text-wrap:balance]";

  return (
    <section
      id="dreams"
      aria-labelledby="dream-title"
      className="relative overflow-hidden bg-brand-blue text-brand-white"
      style={{ backgroundImage: "linear-gradient(115deg, #2236d6 0%, #141f95 48%, #0a1155 100%)" }} // also the fallback when WebGL is off
    >
      <LinesGradientShader className="pointer-events-none absolute inset-0 h-full w-full" />
      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-site py-14 md:py-20 lg:grid-cols-12 lg:gap-14">
        {/* left: the headline */}
        <div className="lg:col-span-6">
          <h1
            id="dream-title"
            className="font-display text-[clamp(3.25rem,8vw,7rem)] font-black uppercase leading-[0.9] tracking-[-0.01em] [text-wrap:balance]"
          >
            Tell us your wildest dream.
          </h1>
          <p className="mt-6 max-w-md text-base leading-relaxed text-white/85 md:text-lg">
            Everyone has one, even the ones people call crazy. Write yours, then pull the lever to read what others have written.
          </p>
        </div>

        {/* right: one compact card, the form on top and the lever with its dream right under it */}
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-card bg-brand-cream text-brand-ink">
            <form onSubmit={submit} className="relative p-5 md:p-6">
              <Honeypot />
              <label htmlFor="dream-text" className="text-sm font-semibold">
                Write your dream
              </label>
              <textarea
                id="dream-text"
                value={dreamText}
                onChange={(e) => setDreamText(e.target.value)}
                maxLength={MAX_LEN}
                rows={3}
                required
                placeholder="I dream of…"
                className="mt-2 w-full resize-none rounded-xl bg-brand-white p-4 text-base leading-relaxed text-brand-ink outline-none placeholder:text-brand-muted focus-visible:ring-4 focus-visible:ring-brand-blue/30"
              />
              <div className="mt-3 flex items-center justify-between gap-4">
                <span className="text-sm tabular-nums text-brand-muted">
                  {dreamText.length}/{MAX_LEN}
                </span>
                <button type="submit" className="press rounded-pill bg-brand-blue px-6 py-3 font-display text-base font-bold text-white hover:bg-brand-blue-deep">
                  Send my dream
                </button>
              </div>
              <p role="status" aria-live="polite" className="mt-2 min-h-5 text-sm font-semibold text-brand-blue">
                {sent ? "Got it. Your dream is in." : ""}
              </p>
            </form>

            <div className="grid grid-cols-[auto_1fr] items-center gap-4 bg-brand-white p-5 md:gap-6 md:p-6">
              <div className="flex w-14 flex-col items-center gap-2">
                <Lever onPull={pull} />
                <span className="text-center text-sm font-semibold">Pull</span>
              </div>
              <div aria-live="polite" className="flex min-h-32 flex-col justify-center rounded-xl bg-brand-cream p-4 md:p-5">
                {shown ? (
                  <div className={`transition-opacity ${spinning ? "opacity-50" : ""}`}>
                    {shown.kind !== "example" && (
                      <p className="mb-2 text-sm font-semibold text-brand-blue">{shown.kind === "mine" ? "Your dream" : "From a visitor"}</p>
                    )}
                    <p className={dreamType}>“{shown.text}”</p>
                  </div>
                ) : (
                  <p className={`${dreamType} text-brand-ink/50`}>Drag the lever down.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
