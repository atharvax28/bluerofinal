import React, { useState } from "react";
import { Check, MessageCircle, ShoppingBag } from "lucide-react";
import {
  builderButters,
  builderSizes,
  builderToppings,
  CHEESE_NOTE,
  DEFAULT_TOPPINGS,
} from "../../data/builder";
import { useCart } from "../../lib/cart-context";
import { buildWhatsAppUrl } from "../../data/site";
import { buildOrderMessage } from "../../lib/whatsapp";
import { toast } from "sonner";
import { ToppingBowl } from "./ToppingBowl";

// one product now: the order record uses the base price, which the customer never sees
const BASE_PRICE = builderSizes[0].price;

export const MakeYourOwn: React.FC = () => {
  const [butterId, setButterId] = useState(builderButters[0].id);
  const [toppingIds, setToppingIds] = useState<string[]>(DEFAULT_TOPPINGS);
  const [addedNotice, setAddedNotice] = useState(false);

  const { addItem } = useCart();

  const butter = builderButters.find((b) => b.id === butterId) || builderButters[0];
  const selectedToppings = builderToppings.filter((t) => toppingIds.includes(t.id));

  const toggleTopping = (id: string) => {
    setToppingIds((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  };

  const handleAddToCart = () => {
    addItem({
      id: `kumpir-custom-${Date.now()}`,
      name: "Build Your Own",
      price: BASE_PRICE,
      customDetails: `${butter.label} · Cheese · ${selectedToppings.map((t) => t.label).join(", ") || "No toppings"}`,
      image: "/assets/images/products/bluerobowl-product-front-640.webp",
    });
    setAddedNotice(true);
    setTimeout(() => setAddedNotice(false), 2500);
    toast.success("Added to your order bag");
  };

  // built at the moment of the click, so the time in the message is the time it was sent
  const whatsAppOrderUrl = () =>
    buildWhatsAppUrl(
      buildOrderMessage([
        {
          name: "Build Your Own",
          qty: 1,
          customDetails: `${butter.label} · Cheese · ${selectedToppings.map((t) => t.label).join(", ") || "No toppings"}`,
        },
      ]),
    );

  return (
    <section id="make-your-own" className="py-24 md:py-32 px-site bg-brand-white">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="rv [--rv-y:16px] max-w-3xl mb-16">
          <span className="text-brand-blue font-semibold text-xs tracking-widest uppercase mb-4 block">
            Craft Your Experience
          </span>
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-brand-ink mb-6 tracking-tight">
            Make your own Kumpir.
          </h1>
          <p className="text-brand-muted text-lg leading-relaxed">
            One product, infinite combinations. Pick your butter and as many toppings as you like.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-12 lg:gap-16 items-start">
          {/* Customization controls */}
          <div className="space-y-12">
            {/* Step 1: Butter */}
            <fieldset>
              <div className="flex items-center gap-3 mb-4">
                <span className="w-6 h-6 rounded-full bg-brand-ink text-brand-white text-xs font-mono font-bold flex items-center justify-center">
                  1
                </span>
                <legend className="font-display text-lg font-bold text-brand-ink">
                  Choose your butter
                </legend>
              </div>
              <p className="text-brand-muted text-sm mb-4">{CHEESE_NOTE}</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {builderButters.map((item) => {
                  const active = item.id === butterId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setButterId(item.id)}
                      aria-pressed={active}
                      className={`text-left p-4 rounded-card border press ${
                        active
                          ? "bg-brand-blue border-brand-blue text-brand-white shadow-sm"
                          : "border-brand-border hover:border-brand-ink/40 bg-brand-cream/40"
                      }`}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-semibold text-sm">{item.label}</span>
                        {active && <Check size={16} className="shrink-0" />}
                      </div>
                      <p className={`text-xs leading-snug mb-2 ${active ? "text-white/75" : "text-brand-muted"}`}>{item.description}</p>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Step 2: Toppings */}
            <fieldset>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-brand-ink text-brand-white text-xs font-mono font-bold flex items-center justify-center">
                  2
                </span>
                <legend className="font-display text-lg font-bold text-brand-ink">
                  Choose your toppings
                </legend>
                </div>
                <span className="text-xs font-mono text-brand-muted bg-brand-cream px-2.5 py-1 rounded-pill">
                  {selectedToppings.length} selected
                </span>
              </div>
              <p className="text-brand-muted text-sm mb-5">
                Pick as many as you like. Each one drops into your cup.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {builderToppings.map((t) => {
                  const active = toppingIds.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleTopping(t.id)}
                      aria-pressed={active}
                      className={`flex flex-col justify-between text-left p-3 rounded-card border press h-20 ${
                        active
                          ? "bg-brand-blue border-brand-blue text-brand-white shadow-sm"
                          : "border-brand-border text-brand-ink hover:border-brand-ink/40 bg-brand-cream/30"
                      }`}
                    >
                      <span className="text-xs font-medium leading-tight line-clamp-2">
                        {t.label}
                      </span>
                      <div className="flex items-center justify-end mt-auto">
                        <span
                          className={`w-4 h-4 rounded-full flex items-center justify-center text-[11px] ${
                            active
                              ? "bg-brand-white text-brand-blue"
                              : "border border-brand-border text-brand-muted"
                          }`}
                        >
                          {active ? "✓" : "+"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>

          {/* Live visual preview card (sticky on desktop) */}
          <div className="lg:sticky lg:top-24 h-fit">
            <div className="bg-brand-blue text-brand-white rounded-card p-6 md:p-8 shadow-xl shadow-brand-blue/25">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/80">
                  Your cup
                </span>
              </div>

              {/* The cup fills up as toppings are picked (see ToppingBowl) */}
              <div className="w-full rounded-card bg-brand-cream mb-6 px-2 py-4">
                <ToppingBowl butter={butterId} selected={toppingIds} />
              </div>

              {/* Summary Breakdown */}
              <div className="mb-6 space-y-2.5 text-sm border-b border-white/20 pb-4">
                <div className="flex justify-between gap-4">
                  <span className="text-white/80">Butter</span>
                  <span className="font-medium text-right">{butter.label}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-white/80 shrink-0">Toppings ({selectedToppings.length})</span>
                  <span className="font-medium text-right">
                    {selectedToppings.map((t) => t.label).join(", ") || "None"}
                  </span>
                </div>
              </div>

              <p className="mb-6 text-xs text-white/80">Hot, whipped &amp; packaged</p>

              {/* Action buttons */}
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="w-full bg-white text-brand-blue hover:bg-brand-cream font-semibold rounded-pill py-3.5 press flex items-center justify-center gap-2"
                >
                  <ShoppingBag size={18} />
                  Add to order bag
                </button>

                <a
                  href={whatsAppOrderUrl()}
                  onClick={(e) => (e.currentTarget.href = whatsAppOrderUrl())}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-transparent hover:bg-white/10 text-white border border-white/40 font-semibold rounded-pill py-3 press flex items-center justify-center gap-2 text-sm"
                >
                  <MessageCircle size={17} />
                  Send to WhatsApp
                </a>

                {addedNotice && (
                  <p className="text-xs text-center text-white font-medium motion-safe:animate-[tick-in_220ms_cubic-bezier(0.23,1,0.32,1)]">
                    Added to your order bag.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
