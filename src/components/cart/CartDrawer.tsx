import React, { useEffect, useRef, useState } from "react";
import { Minus, Plus, X } from "lucide-react";
import { useCart } from "../../lib/cart-context";
import { checkoutViaWhatsApp } from "../../lib/whatsapp";

export const CartDrawer: React.FC = () => {
  const { isOpen, close, lines, setQty } = useCart();
  const [name, setName] = useState("");
  const [area, setArea] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);
  // `shown` trails the open flag by two frames, so a freshly loaded drawer first paints closed and the slide really runs
  const [shown, setShown] = useState(false);
  useEffect(() => {
    let b = 0;
    const a = requestAnimationFrame(() => {
      b = requestAnimationFrame(() => setShown(isOpen));
    });
    return () => {
      cancelAnimationFrame(a);
      cancelAnimationFrame(b);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!shown) return;
    const opener = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close();
      if (e.key !== "Tab" || !panelRef.current) return;
      // keep Tab inside the dialog
      const f = panelRef.current.querySelectorAll<HTMLElement>("button, a[href], input");
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      opener?.focus();
    };
  }, [shown, close]);

  const open = shown ? "" : undefined;
  return (
    <>
      <div
        aria-hidden
        onClick={close}
        data-lenis-prevent
        data-open={open}
        className="fixed inset-0 z-[60] bg-brand-ink/40 opacity-0 invisible transition-[opacity,visibility] duration-[180ms] ease-out [transition-delay:0s,180ms] data-[open]:visible data-[open]:opacity-100 data-[open]:[transition-delay:0s,0s]"
      />
      <div
        ref={panelRef}
        tabIndex={-1}
        data-lenis-prevent
        role="dialog"
        aria-modal="true"
        aria-label="Your order bag"
        inert={!shown}
        data-open={open}
        className="fixed top-0 right-0 h-full w-full sm:w-[420px] bg-brand-white z-[70] flex flex-col shadow-2xl outline-none translate-x-full invisible transition-[transform,visibility] duration-[350ms] ease-[cubic-bezier(0.23,1,0.32,1)] [transition-delay:0s,350ms] data-[open]:visible data-[open]:translate-x-0 data-[open]:[transition:transform_350ms_cubic-bezier(0.23,1,0.32,1)]"
      >
            <div className="flex items-center justify-between px-6 py-5 border-b border-brand-border">
              <p className="font-semibold text-lg">Your order bag</p>
              <button onClick={close} aria-label="Close bag" className="p-3 -m-3 hover:text-brand-blue transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-4">
              {lines.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center gap-3 py-16">
                  <p className="font-semibold text-lg">Your bag is empty</p>
                  <p className="text-brand-muted text-sm max-w-[220px]">
                    Add a signature cup or craft your own from the menu.
                  </p>
                  <a
                    href="#menu"
                    onClick={close}
                    className="mt-2 text-sm font-semibold text-brand-blue hover:underline"
                  >
                    Browse the menu →
                  </a>
                </div>
              ) : (
                <ul className="space-y-4">
                  {lines.map((line) => (
                    <li key={line.id} className="flex gap-3">
                      {line.image && (
                        <img
                          src={line.image}
                          alt=""
                          className="w-16 h-16 rounded-lg object-cover bg-brand-cream shrink-0"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm leading-snug">{line.name}</p>
                        {line.customDetails && (
                          <p className="text-xs text-brand-muted mt-0.5 line-clamp-2">{line.customDetails}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 h-fit">
                        <button
                          onClick={() => setQty(line.id, line.qty - 1)}
                          aria-label={`Decrease quantity of ${line.name}`}
                          className="w-10 h-10 rounded-full border border-brand-border flex items-center justify-center hover:border-brand-blue hover:text-brand-blue transition-colors"
                        >
                          <Minus size={14} />
                        </button>
                        <span aria-live="polite" className="w-5 text-center text-sm font-medium">{line.qty}</span>
                        <button
                          onClick={() => setQty(line.id, line.qty + 1)}
                          aria-label={`Increase quantity of ${line.name}`}
                          className="w-10 h-10 rounded-full border border-brand-border flex items-center justify-center hover:border-brand-blue hover:text-brand-blue transition-colors"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {lines.length > 0 && (
              <div className="border-t border-brand-border px-6 py-5 space-y-4">
                <div className="space-y-2">
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    aria-label="Your name"
                    autoComplete="name"
                    className="w-full border border-brand-border rounded-lg px-3 py-3 text-base focus:border-brand-blue outline-none"
                  />
                  <input
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="Pickup event or Mumbai area"
                    aria-label="Pickup event or Mumbai area"
                    className="w-full border border-brand-border rounded-lg px-3 py-3 text-base focus:border-brand-blue outline-none"
                  />
                </div>

                <button
                  onClick={() => checkoutViaWhatsApp(lines, name, area)}
                  className="w-full bg-brand-blue hover:bg-brand-blue-deep text-brand-white font-semibold rounded-pill py-3 transition-colors"
                >
                  Order via WhatsApp
                </button>
                <p className="text-xs text-brand-muted text-center">
                  Opens WhatsApp with your order pre-filled. We'll confirm your pickup slot.
                </p>
              </div>
            )}
      </div>
    </>
  );
};
