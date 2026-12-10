import React, { useEffect, useRef, useState } from "react";

/* A spring-physics cursor (after the Magic UI "Smooth Cursor"), drawn as a baked potato. It trails the pointer on a damped
   spring, leans into the direction of travel, dips slightly while moving and grows over anything clickable. No animation
   library: one rAF loop writes straight to the element and goes to sleep as soon as everything is at rest.

   Four faces, swapped with a quick cross-fade: plain, googly eyes over anything clickable, squinting while pressed, and
   stretched while dragging. Only for devices with a hover-capable fine pointer (mouse, trackpad), and never for visitors
   who asked for reduced motion, who keep the normal cursor. Text fields keep the native text cursor. */

const DESKTOP_POINTER = "(any-hover: hover) and (any-pointer: fine)";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const CLICKABLE = "a, button, summary, label, [role='button'], [data-cursor='hover']";
const TEXT_FIELD = "input, textarea, select, [contenteditable='true']";

/* spring settings: [stiffness, damping] (mass 1). Position is slightly over-damped so it never wobbles. */
const POS: [number, number] = [400, 45];
const ROT: [number, number] = [300, 60];
const SCL: [number, number] = [500, 35];

const FACES = ["default", "hover", "click", "drag"] as const;
type Face = (typeof FACES)[number];
const MAX_LEAN = 20; // degrees: the potato tips with the pointer's sideways speed but never turns upside down

interface Spring {
  v: number;
  p: number;
  to: number;
}

const step = (s: Spring, [k, c]: [number, number], dt: number): boolean => {
  s.v += (-k * (s.p - s.to) - c * s.v) * dt;
  s.p += s.v * dt;
  return Math.abs(s.p - s.to) > 0.05 || Math.abs(s.v) > 0.05;
};

export const SmoothCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const el = useRef<HTMLDivElement>(null);
  const faces = useRef<Partial<Record<Face, HTMLImageElement | null>>>({});

  // desktop pointer and not reduced motion; both are watched live
  useEffect(() => {
    const fine = window.matchMedia(DESKTOP_POINTER);
    const calm = window.matchMedia(REDUCED_MOTION);
    const update = () => setEnabled(fine.matches && !calm.matches);
    update();
    fine.addEventListener("change", update);
    calm.addEventListener("change", update);
    return () => {
      fine.removeEventListener("change", update);
      calm.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    const node = el.current;
    if (!enabled || !node) return;

    const x: Spring = { v: 0, p: 0, to: 0 };
    const y: Spring = { v: 0, p: 0, to: 0 };
    const rot: Spring = { v: 0, p: 0, to: 0 };
    const scl: Spring = { v: 0, p: 1, to: 1 };
    let started = false;
    let hidden = true; // starts invisible (opacity 0) until the first pointer move
    let last = { x: 0, y: 0, t: 0 };
    let down: { x: number; y: number } | null = null; // where the button went down, while it is held
    let dragging = false;
    let overClickable = false;
    let face: Face | "" = "";
    let calmTimer = 0;
    let raf = 0;
    let prev = 0;

    const paint = () => {
      node.style.transform = `translate3d(${x.p.toFixed(2)}px, ${y.p.toFixed(2)}px, 0) translate(-50%, -50%) rotate(${rot.p.toFixed(2)}deg) scale(${scl.p.toFixed(3)})`;
    };
    const tick = (now: number) => {
      const dt = Math.min((now - prev) / 1000, 1 / 30);
      prev = now;
      const moving = [step(x, POS, dt), step(y, POS, dt), step(rot, ROT, dt), step(scl, SCL, dt)].some(Boolean);
      paint();
      raf = moving ? requestAnimationFrame(tick) : 0; // asleep until the pointer moves again
    };
    const wake = () => {
      if (raf) return;
      prev = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const show = (on: boolean) => {
      if (on === !hidden) return;
      hidden = !on;
      node.style.opacity = on ? "1" : "0";
    };
    // pick the face for the current state and cross-fade to it
    const setFace = () => {
      const next: Face = down ? (dragging ? "drag" : "click") : overClickable ? "hover" : "default";
      if (next === face) return;
      face = next;
      for (const f of FACES) {
        const img = faces.current[f];
        if (img) img.style.opacity = f === next ? "1" : "0";
      }
    };
    // resting size: a touch bigger over clickable things, smaller while pressed
    const restScale = () => (down ? 0.9 : overClickable ? 1.2 : 1);
    setFace();

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const target = e.target instanceof Element ? e.target : null;
      show(!target?.closest(TEXT_FIELD)); // text fields keep the native I-beam

      const now = performance.now();
      if (!started) {
        started = true;
        x.p = x.to = e.clientX;
        y.p = y.to = e.clientY;
        paint();
      }
      x.to = e.clientX;
      y.to = e.clientY;

      overClickable = !!target?.closest(CLICKABLE);
      if (down && !dragging && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 4) dragging = true;
      setFace();

      // lean from sideways speed (px per ms): the same spring turns it, just never past MAX_LEAN
      const dtMs = Math.max(now - last.t, 1);
      const vx = (e.clientX - last.x) / dtMs;
      const vy = (e.clientY - last.y) / dtMs;
      last = { x: e.clientX, y: e.clientY, t: now };
      if (Math.hypot(vx, vy) > 0.1) {
        rot.to = Math.max(-MAX_LEAN, Math.min(MAX_LEAN, vx * 18));
        scl.to = down ? 0.9 : overClickable ? 1.2 : 0.95;
        window.clearTimeout(calmTimer);
        calmTimer = window.setTimeout(() => {
          rot.to = 0;
          scl.to = restScale();
          wake();
        }, 150);
      } else {
        scl.to = restScale();
      }
      wake();
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "touch" || e.button !== 0) return;
      down = { x: e.clientX, y: e.clientY };
      dragging = false;
      setFace();
      scl.to = restScale();
      wake();
    };
    const onUp = () => {
      down = null;
      dragging = false;
      setFace();
      scl.to = restScale();
      wake();
    };
    const onLeave = (e: PointerEvent) => {
      if (!e.relatedTarget) show(false); // the pointer left the window
    };

    document.documentElement.classList.add("smooth-cursor");
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    document.addEventListener("pointerout", onLeave);
    return () => {
      document.documentElement.classList.remove("smooth-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.removeEventListener("pointerout", onLeave);
      window.clearTimeout(calmTimer);
      cancelAnimationFrame(raf);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div
      ref={el}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[200] size-11 will-change-transform"
      style={{
        opacity: 0,
        transition: "opacity 150ms cubic-bezier(0.23, 1, 0.32, 1)",
        filter: "drop-shadow(0 3px 4px rgba(0, 0, 30, 0.35))",
      }}
    >
      {FACES.map((f) => (
        <img
          key={f}
          ref={(n) => {
            faces.current[f] = n;
          }}
          src={`/assets/cursor/potato-${f}.webp`}
          alt=""
          width={96}
          height={96}
          draggable={false}
          className="absolute inset-0 h-full w-full select-none object-contain"
          style={{ opacity: f === "default" ? 1 : 0, transition: "opacity 100ms cubic-bezier(0.23, 1, 0.32, 1)" }}
        />
      ))}
    </div>
  );
};
