import React, { Suspense, useEffect, useState } from "react";
import { HeroStory } from "../components/sections/HeroStory";
import { lazyPage } from "../lib/lazy-page";

const HomeRest = lazyPage(() => import("../components/sections/HomeRest"), "HomeRest");

/* The hero is the only thing in view on load, so the sections below mount once the browser is idle
   (or straight away for /#careers style links, which need their target in the page). */
const useAfterIdle = () => {
  const [ready, setReady] = useState(() => window.location.hash !== "");
  useEffect(() => {
    if (ready) return;
    const go = () => setReady(true);
    const idle: typeof window.requestIdleCallback | undefined = window.requestIdleCallback; // missing on Safari
    if (idle) {
      const id = idle(go, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(go, 400);
    return () => window.clearTimeout(id);
  }, [ready]);
  return ready;
};

export const HomePage: React.FC = () => {
  const ready = useAfterIdle();
  return (
    <>
      <HeroStory />
      {ready && (
        <Suspense fallback={null}>
          <HomeRest />
        </Suspense>
      )}
    </>
  );
};
