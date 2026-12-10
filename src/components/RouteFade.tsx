import React from "react";
import { useLocation } from "react-router-dom";

/* A 180ms opacity fade when the page changes. Opacity only, so it costs nothing, and it is skipped for reduced motion. */
export const RouteFade: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();
  return (
    <div key={pathname} className="motion-safe:animate-[route-in_180ms_ease-out]">
      {children}
    </div>
  );
};
