import React, { useState } from "react";
import { productVideo } from "../../data/media";
import { AutoVideo } from "../ui/auto-video";

export const ProductVideo: React.FC = () => {
  const [paused, setPaused] = useState(false);
  return (
  <section id="video" className="band-blue relative overflow-clip py-20 md:py-28 px-site">
    {/* soft glow behind the phone; static, so nothing animates off-screen */}
    <div
      aria-hidden
      className="pointer-events-none absolute left-1/2 top-[55%] -translate-x-1/2 -translate-y-1/2 w-[640px] h-[640px] max-w-[140vw] [background-image:radial-gradient(closest-side,rgba(120,150,255,0.35),transparent)]"
    />
    <div className="relative max-w-7xl mx-auto flex flex-col items-center text-center">
      <div className="rv [--rv-y:24px] mb-10 md:mb-14">
        <span className="mb-5 inline-block rotate-2 rounded-full bg-[#ffc53d] px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.06em] text-brand-ink shadow-[2px_2px_0_rgba(0,0,0,0.35)]">
          Live at the counter
        </span>
        <h2 className="font-display font-black uppercase tracking-[-0.01em] leading-[0.95] text-[clamp(2.6rem,7.5vw,6rem)]">
          <span className="block">Built in front</span>
          <span className="block text-[#ffc53d]">of you.</span>
        </h2>
      </div>

      <div className="rv [--rv-y:32px] [--rv-s:0.97] [animation-range:entry_15%_entry_70%] relative w-full max-w-[340px] md:max-w-[380px] aspect-[9/16] overflow-hidden rounded-[1.75rem] bg-black ring-1 ring-white/20 shadow-[0_40px_80px_-20px_rgba(0,0,30,0.7)]">
        {/* no native controls and no pointer events: it can't be paused by a tap, it simply keeps playing */}
        <AutoVideo
          className="pointer-events-none h-full w-full object-cover"
          src={productVideo.src}
          poster={productVideo.poster}
          disablePictureInPicture
          userPaused={paused}
          aria-label="A Bluero cup being built at the counter"
        />
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          aria-label={paused ? "Play video" : "Pause video"}
          className="absolute bottom-3 right-3 grid size-11 place-items-center rounded-full bg-black/55 text-white backdrop-blur-sm transition-colors hover:bg-black/75 focus-visible:ring-2 focus-visible:ring-white"
        >
          {paused ? (
            <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M4 2.5v11l9-5.5z" /></svg>
          ) : (
            <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M4 2h3v12H4zM9 2h3v12H9z" /></svg>
          )}
        </button>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/45 to-transparent" />
        <p className="absolute bottom-5 left-5 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-white/85">
          <span aria-hidden className="size-1.5 rounded-full bg-white motion-safe:animate-pulse" />
          Live
        </p>
      </div>
    </div>
  </section>
  );
};
