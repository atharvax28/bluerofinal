import React, { useEffect, useRef } from "react";
import { builderButters, builderToppings } from "../../data/builder";

/* The live preview on Make your own: the BLUERO cup with one photo layer per picked topping. Each topping has its own
   fixed place on the potato, so the same picks always look the same and nothing moves when another is added or removed.
   Layers are mounted only for toppings that are on, so adding one animates just that one, and the first few appear one
   after another on load. Coordinates are in cup-photo pixels (1100 x 935). */

const CUP = { w: 1100, h: 935 };

/* [centre x, centre y, width] of each layer; back of the cup first */
const PLACE: Record<string, [number, number, number]> = {
  pickled_onion: [385, 185, 200],
  jalapenos: [565, 150, 225],
  russian_salad: [775, 170, 200],
  sweet_tangy_pickle: [445, 245, 190],
  macaroni_salad: [675, 240, 190],
  spicy_corn: [350, 295, 230],
  olives: [560, 285, 230],
  salsa: [780, 310, 225],
  mint_mayo: [425, 385, 185],
  caramelised_onion: [570, 390, 210],
  butter_corn: [735, 385, 205],
  baked_beans: [610, 455, 215],
};

export const ToppingBowl: React.FC<{ butter: string; selected: string[] }> = ({ butter, selected }) => {
  // what was already picked on load arrives one by one; anything picked later drops in straight away
  const intro = useRef(selected);
  useEffect(() => {
    const t = window.setTimeout(() => (intro.current = []), 2500);
    return () => window.clearTimeout(t);
  }, []);

  const on = builderToppings.filter((t) => selected.includes(t.id));
  const butterLabel = builderButters.find((b) => b.id === butter)?.label;

  return (
    <div
      role="img"
      aria-label={`A BLUERO cup with ${butterLabel} and ${on.length ? on.map((t) => t.label).join(", ") : "no toppings"}`}
      className="relative isolate mx-auto w-full max-w-[460px]"
      style={{ aspectRatio: `${CUP.w} / ${CUP.h}` }}
    >
      <span aria-hidden className="absolute inset-x-[6%] -bottom-[3%] h-[9%] rounded-[50%] bg-black/35 blur-[10px]" />
      <img
        src="/assets/bowls-newlogo/cup-cheese.webp"
        srcSet="/assets/bowls-newlogo/cup-cheese-640.webp 640w, /assets/bowls-newlogo/cup-cheese.webp 1100w"
        sizes="(min-width: 640px) 460px, calc(100vw - 110px)"
        alt=""
        width={CUP.w}
        height={CUP.h}
        decoding="async"
        draggable={false}
        className="absolute inset-0 h-full w-full select-none"
      />
      {/* the chosen butter, under any topping that overlaps it; keyed so a new choice drops in */}
      <div
        key={butter}
        aria-hidden="true"
        className="pointer-events-none absolute left-[52.3%] top-[42.2%] z-[1] w-[17.3%] -translate-x-1/2 -translate-y-1/2"
      >
        <img
          src={`/assets/images/layers/${butter.replace(/_/g, "-")}.webp`}
          alt=""
          decoding="async"
          draggable={false}
          className="top-drop block h-auto w-full select-none"
        />
      </div>
      {on.map((t) => {
        const [x, y, w] = PLACE[t.id];
        const first = intro.current.indexOf(t.id);
        return (
          <div
            key={t.id}
            aria-hidden="true"
            className="pointer-events-none absolute"
            style={{
              left: `${(x / CUP.w) * 100}%`,
              top: `${(y / CUP.h) * 100}%`,
              width: `${(w / CUP.w) * 100}%`,
              translate: "-50% -50%",
              zIndex: y, // nearer the front rim sits on top
            }}
          >
            <div className="top-drop" style={{ animationDelay: `${first >= 0 ? first * 320 : 0}ms` }}>
              <img
                src={`/assets/images/layers/${t.id.replace(/_/g, "-")}.webp`}
                alt=""
                decoding="async"
                draggable={false}
                className="block h-auto w-full select-none drop-shadow-[0_3px_4px_rgba(70,40,0,0.45)]"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
