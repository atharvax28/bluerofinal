import React, { useEffect, useRef } from "react";

type Props = Omit<React.VideoHTMLAttributes<HTMLVideoElement>, "autoPlay" | "muted" | "loop" | "playsInline"> & {
  /** a visible pause button elsewhere set this: stay paused until it is cleared (WCAG 2.2.2) */
  userPaused?: boolean;
};

/* A muted looping clip that only plays while on screen. Phones decode every playing <video>, so several autoplaying
   clips at once stutter; this keeps just the visible one running and nudges it back if the OS pauses it. */
export const AutoVideo: React.FC<Props> = ({ preload = "metadata", userPaused = false, ...rest }) => {
  const ref = useRef<HTMLVideoElement>(null);
  const userPausedRef = useRef(userPaused);
  const mounted = useRef(false);

  // only reacts to the viewer pressing pause/play, never on first render: the clip may be off screen and not muted yet
  useEffect(() => {
    userPausedRef.current = userPaused;
    const v = ref.current;
    if (!v || !mounted.current) {
      mounted.current = true;
      return;
    }
    if (userPaused) v.pause();
    else v.play().catch(() => {});
  }, [userPaused]);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    // React sets `muted` as a property only; iOS Safari wants the attribute to allow autoplay
    v.defaultMuted = true;
    v.muted = true;
    v.setAttribute("muted", "");

    let visible = false;
    let ourPause = false; // pauses we caused by scrolling away, not the viewer's
    let viewerPaused = false; // viewer pressed pause on a clip that has controls
    const play = () => {
      if (visible && !document.hidden && !viewerPaused && !userPausedRef.current) v.play().catch(() => {});
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) play();
        else {
          ourPause = true;
          v.pause();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(v);
    // start buffering a screen or so before the clip arrives, so it is ready (not stuck on its first frame) when seen
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        v.preload = "auto";
        near.disconnect();
      },
      { rootMargin: "800px 0px" }
    );
    near.observe(v);
    // once enough data is there, play if it is on screen (the play() call at scroll-in may have come too early)
    const onCanPlay = () => play();
    // a failed load (flaky mobile network) gets one retry
    let retried = false;
    const onError = () => {
      if (retried) return;
      retried = true;
      window.setTimeout(() => v.load(), 1000);
    };
    v.addEventListener("canplay", onCanPlay);
    v.addEventListener("error", onError);
    // iOS pauses autoplay in low-power mode or after tab switches; retry when the page or the clip is touched
    const onVis = () => play();
    const onPause = () => {
      if (userPausedRef.current) return;
      if (ourPause) {
        ourPause = false;
        return;
      }
      if (v.controls && visible && !v.ended) viewerPaused = true; // respect an explicit pause
      else if (visible && !v.ended) setTimeout(play, 250);
    };
    const onPlay = () => {
      viewerPaused = false;
      ourPause = false; // pause() on an already-paused clip fires no event, so clear the flag here
    };
    // some phones freeze on a decoded frame (e.g. at the loop point) without firing pause; nudge it
    let lastT = -1;
    const watchdog = window.setInterval(() => {
      if (!visible || document.hidden || viewerPaused || userPausedRef.current) return;
      if (v.paused) play();
      else if (v.currentTime === lastT && v.readyState >= 2) v.currentTime = v.currentTime + 0.05;
      lastT = v.currentTime;
    }, 2000);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("touchstart", play, { passive: true, once: true });
    v.addEventListener("pause", onPause);
    v.addEventListener("play", onPlay);
    return () => {
      io.disconnect();
      near.disconnect();
      v.removeEventListener("canplay", onCanPlay);
      v.removeEventListener("error", onError);
      window.clearInterval(watchdog);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("touchstart", play);
      v.removeEventListener("pause", onPause);
      v.removeEventListener("play", onPlay);
    };
  }, []);

  return <video ref={ref} muted loop playsInline preload={preload} {...rest} />;
};
