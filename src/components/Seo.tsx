import React from "react";
import { useLocation } from "react-router-dom";
import seo from "../data/seo.json";

type Meta = { title: string; description: string };
const routes = seo.routes as Record<string, Meta & { h1: string; intro: string }>;

const NOT_FOUND: Meta = {
  title: "Page not found | Bluero",
  description: "That page doesn't exist. Head back to the Bluero home page.",
};

/* Per-route head tags. React 19 hoists <title>, <meta> and <link> into <head>, so no helmet library is needed.
   The same text feeds scripts/prerender.mjs, which bakes it into each route's static HTML for crawlers. */
export const Seo: React.FC = () => {
  const { pathname } = useLocation();
  const path = pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname;
  const known = routes[path];
  const meta: Meta = known ?? NOT_FOUND;
  const url = seo.origin + (known ? path : "/");
  const image = seo.origin + seo.image;

  return (
    <>
      <title>{meta.title}</title>
      <meta name="description" content={meta.description} />
      {known ? <link rel="canonical" href={url} /> : <meta name="robots" content="noindex" />}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={seo.siteName} />
      <meta property="og:title" content={meta.title} />
      <meta property="og:description" content={meta.description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={image} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={meta.title} />
      <meta name="twitter:description" content={meta.description} />
      <meta name="twitter:image" content={image} />
    </>
  );
};
