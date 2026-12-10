import { Suspense, lazy, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { CartProvider } from "./lib/cart-context";
import { Header } from "./components/layout/Header";
import { Footer } from "./components/layout/Footer";
import { LazyCartDrawer } from "./components/cart/LazyCartDrawer";
import { lazyPage } from "./lib/lazy-page";
import { Seo } from "./components/Seo";
import { RouteFade } from "./components/RouteFade";
import { RevealFallback } from "./components/RevealFallback";
import { HomePage } from "./pages/HomePage";
const MakeYourOwnPage = lazyPage(() => import("./pages/MakeYourOwnPage"), "MakeYourOwnPage");
const DreamsPage = lazyPage(() => import("./pages/DreamsPage"), "DreamsPage");
const LocationsPage = lazyPage(() => import("./pages/LocationsPage"), "LocationsPage");
const NotFoundPage = lazyPage(() => import("./pages/NotFoundPage"), "NotFoundPage");
const ContactPage = lazyPage(() => import("./pages/ContactPage"), "ContactPage");

// neither is needed for first paint
const Analytics = lazy(() => import("@vercel/analytics/react").then((m) => ({ default: m.Analytics })));
const Toaster = lazy(() => import("sonner").then((m) => ({ default: m.Toaster })));
const SmoothCursor = lazy(() => import("./components/ui/smooth-cursor").then((m) => ({ default: m.SmoothCursor })));

const HEADER_BAR = 73; // the sticky header row: 4.5rem plus its 1px border

function ScrollManager() {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    if (hash) {
      let tries = 0;
      const timers: number[] = [];
      const id = window.setInterval(() => {
        const el = document.querySelector(hash);
        if (el) {
          window.clearInterval(id);
          // jump straight there instead of scrolling through the 520vh hero, and land flush under the header so no
          // slice of the section above shows
          const go = () => {
            // the header's own height is not used: on phones it grows while the menu panel is open
            window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - HEADER_BAR, behavior: "instant" });
          };
          go();
          // lazy content above can still shift the layout; re-align while the visitor has not scrolled themselves
          let y = window.scrollY;
          for (const ms of [250, 800]) {
            timers.push(
              window.setTimeout(() => {
                if (Math.abs(window.scrollY - y) <= 2) {
                  go();
                  y = window.scrollY;
                }
              }, ms)
            );
          }
        } else if (++tries > 40) window.clearInterval(id);
      }, 50);
      return () => {
        window.clearInterval(id);
        timers.forEach(window.clearTimeout);
      };
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash, key]); // key: a repeat click on the same #hash is a new navigation too

  return null;
}

function App() {
  return (
    <BrowserRouter>
      <CartProvider>
                  <Seo />
          <RevealFallback />
          <ScrollManager />
          <div className="min-h-screen bg-brand-cream w-full text-brand-ink selection:bg-brand-blue selection:text-brand-white flex flex-col justify-between">
            <div>
              <a
                href="#main"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-pill focus:bg-brand-blue focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
              >
                Skip to content
              </a>
              <Header />
              <main id="main" tabIndex={-1} className="outline-none">
                <Suspense fallback={<div aria-hidden className="min-h-[100svh]" />}>
                <RouteFade>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/make-your-own" element={<MakeYourOwnPage />} />
                  <Route path="/dreams" element={<DreamsPage />} />
                  <Route path="/locations" element={<LocationsPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/careers" element={<Navigate to="/#careers" replace />} />
                  <Route path="/jobs" element={<Navigate to="/#careers" replace />} />
                  <Route path="/internships" element={<Navigate to="/#careers" replace />} />
                  <Route path="/learn-with-us" element={<Navigate to="/#careers" replace />} />
                  <Route path="/franchise" element={<Navigate to="/#careers" replace />} />
                  <Route path="/partner-with-us" element={<Navigate to="/#careers" replace />} />
                  {/* Fallback to Home */}
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
                </RouteFade>
                </Suspense>
              </main>
            </div>
            <Footer />
            <LazyCartDrawer />
            <Suspense fallback={null}>
              <Analytics />
              <SmoothCursor />
              <Toaster position="bottom-center" toastOptions={{ style: { fontFamily: "Poppins, system-ui, sans-serif" } }} />
            </Suspense>
          </div>
      </CartProvider>
    </BrowserRouter>
  );
}

export default App;
