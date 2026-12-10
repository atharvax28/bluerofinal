import React from "react";
import { MapPin } from "lucide-react";
import { SITE } from "../../data/site";

/* Find us: the real address and opening hours, straight on the page (no popup, no cards). Both come from SITE and only
   show once the client has confirmed them. */
export const FindUs: React.FC = () => {
  const { address, hours } = SITE;
  return (
    <section id="locations" className="bg-brand-white px-site py-20 md:py-28">
      <div className="mx-auto max-w-5xl">
        <span className="mb-4 block text-xs font-semibold uppercase tracking-widest text-brand-blue">Location</span>
        <h1 className="font-display text-[clamp(3rem,9vw,7rem)] font-black uppercase leading-[0.92] text-brand-ink">Find us</h1>

        <div className="mt-10 grid gap-10 md:mt-14 md:grid-cols-2 md:gap-16">
          <div>
            <h2 className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-muted">
              <MapPin size={15} aria-hidden className="text-brand-blue" /> Address
            </h2>
            {address ? (
              <>
                <address className="font-display text-2xl font-extrabold uppercase not-italic leading-tight text-brand-ink md:text-4xl">
                  {address.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </address>
                <a
                  href={SITE.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex min-h-11 items-center rounded-pill bg-brand-blue px-6 text-sm font-semibold text-white hover:bg-brand-blue-deep"
                >
                  Get directions
                </a>
              </>
            ) : (
              <p className="max-w-sm text-lg leading-snug text-brand-muted">
                Our address is being finalised. Follow{" "}
                <a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-blue underline underline-offset-4">
                  {SITE.instagramHandle}
                </a>{" "}
                to see where we are next.
              </p>
            )}
            {hours && (
              <div className="mt-10">
                <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-muted">Opening hours</h2>
                <dl className="divide-y divide-brand-border border-y border-brand-border">
                  {hours.map((h) => (
                    <div key={h.days} className="flex justify-between gap-6 py-3">
                      <dt className="font-semibold text-brand-ink">{h.days}</dt>
                      <dd className="text-brand-muted tabular-nums">{h.time}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>

          {address && (
            <div className="overflow-hidden rounded-card border border-brand-border bg-brand-cream shadow-[0_20px_40px_-24px_rgba(10,17,85,0.35)]">
              <iframe
                title="Bluero on Google Maps"
                src={`https://www.google.com/maps?q=${SITE.mapsLatLng}&z=17&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="block aspect-[4/3] w-full border-0 md:aspect-auto md:h-full md:min-h-[22rem]"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
