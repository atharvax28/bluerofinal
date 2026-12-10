// Runs after `vite build`. For every route it writes dist/<route>/index.html with that route's own title, description,
// canonical and social tags, plus a visually hidden text summary inside #root. React replaces #root on load, so visitors
// never see it, but crawlers and link previews that do not run JavaScript get real content. Also writes sitemap.xml and
// a 404.html for unknown URLs (Vercel serves it with a 404 status).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const dist = join(root, "dist");
const seo = JSON.parse(readFileSync(join(root, "src/data/seo.json"), "utf8"));
const template = readFileSync(join(dist, "index.html"), "utf8");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const image = seo.origin + seo.image;

const links = Object.entries(seo.routes)
  .map(([p, r]) => `<li><a href="${p}">${esc(r.h1)}</a></li>`)
  .join("");

const hidden = (h1, intro) =>
  `<div style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap"><h1>${esc(h1)}</h1><p>${esc(intro)}</p><nav><ul>${links}</ul></nav></div>`;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: "Bluero",
  url: seo.origin + "/",
  image,
  description: seo.routes["/"].description,
  telephone: "+919819601474",
  servesCuisine: ["Turkish", "Jacket potatoes"],
  priceRange: "₹₹",
  address: { "@type": "PostalAddress", streetAddress: "Shop no.1, Glen Glamour Bldg, Dr Ambedkar Rd, Pali Pathar, Bandra West", postalCode: "400050", addressLocality: "Mumbai", addressRegion: "Maharashtra", addressCountry: "IN" },
  sameAs: ["https://www.instagram.com/bluero.bombay/"],
};

// The hero's first frame (gradient + bowl), painted from the HTML before any JavaScript runs. It sits OUTSIDE #root,
// behind the page, so React does not delete it: the bowl paints early (LCP) and the same-size React bowl never replaces
// that entry. HeroStory removes it once its own bowl has decoded. It reuses the hero's classes and CSS variable.
const GRADIENT = "linear-gradient(115deg, #001a99 0%, #001270 48%, #00093f 100%)";
const heroShell =
  `<style>[data-shell]{position:absolute;top:0;left:0;width:100%;z-index:-1;--bowl:min(54vw,46vh)}` +
  `[data-shell] .hs-bowl{transform:translate(-50%,-50%)}` +
  `@media (max-width:767px){[data-shell]{--bowl:min(76vw,44svh)}}` +
  `@media (min-width:768px){[data-shell] .hs-bowl{transform:translate(-50%,calc(-50% + -2vh))}}</style>` +
  `<div aria-hidden="true" data-shell class="stage-screen overflow-hidden" style="background-image:${GRADIENT}">` +
  `<div class="hs-bowl absolute left-1/2 top-[46%] w-[var(--bowl)] aspect-square">` +
  `<img src="/assets/bowls-0025cc-flat/bowl-top.webp" srcset="/assets/bowls-0025cc-flat/bowl-top-640.webp 640w, /assets/bowls-0025cc-flat/bowl-top.webp 940w" sizes="min(54vw, 46vh)" width="940" height="887" fetchpriority="high" decoding="async" alt="" ` +
  `class="absolute left-1/2 top-1/2 w-[104%] max-w-none h-auto drop-shadow-[0_24px_30px_rgba(0,0,40,0.45)]" style="transform:translate(-50%,-50%)" />` +
  `</div></div>`;

function page({ title, description, path, h1, intro, noindex }) {
  const url = seo.origin + path;
  const tags = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    noindex ? `<meta name="robots" content="noindex" />` : `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(seo.siteName)}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    path === "/" && !noindex ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : "",
  ].join("\n    ");
  let html = template
    .replace(/<title>[^<]*<\/title>\s*/, "")
    .replace(/<meta name="description"[^>]*>\s*/, "")
    .replace("</head>", `    ${tags}\n  </head>`)
    .replace('<div id="root"></div>', `${path === "/" && !noindex ? heroShell : ""}<div id="root">${hidden(h1, intro)}</div>`);
  // the hero photo is only on the home page, so only the home page should preload it
  if (path !== "/") html = html.replace(/\s*<link\s+rel="preload"\s+as="image"[^>]*\/>/, "");
  return html;
}

for (const [path, r] of Object.entries(seo.routes)) {
  const html = page({ ...r, path });
  if (path === "/") writeFileSync(join(dist, "index.html"), html);
  else {
    mkdirSync(join(dist, path), { recursive: true });
    writeFileSync(join(dist, path, "index.html"), html);
  }
}

writeFileSync(
  join(dist, "404.html"),
  page({ title: "Page not found | Bluero", description: "That page doesn't exist.", path: "/404", h1: "Page not found", intro: "That page doesn't exist. Go back to the Bluero home page.", noindex: true })
);

const today = new Date().toISOString().slice(0, 10);
const urls = Object.keys(seo.routes)
  .map((p) => `  <url><loc>${seo.origin}${p === "/" ? "/" : p}</loc><lastmod>${today}</lastmod><priority>${p === "/" ? "1.0" : "0.7"}</priority></url>`)
  .join("\n");
writeFileSync(join(dist, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
// Markdown copies of each page, for agents that send "Accept: text/markdown" (vercel.json rewrites those requests to
// /md/<slug>.md). Built only from seo.json and the facts above, so nothing is invented.
const slug = (p) => (p === "/" ? "index" : p.slice(1));
mkdirSync(join(dist, "md"), { recursive: true });
const pageList = Object.entries(seo.routes).map(([q, s]) => `- [${s.h1}](${seo.origin}${q})`);
for (const [p, r] of Object.entries(seo.routes)) {
  const facts =
    p === "/"
      ? [
          `- **Address:** ${jsonLd.address.streetAddress}, ${jsonLd.address.addressLocality} ${jsonLd.address.postalCode}`,
          `- **Phone:** ${jsonLd.telephone}`,
          `- **Instagram:** ${jsonLd.sameAs[0]}`,
          "",
        ]
      : [];
  writeFileSync(join(dist, "md", `${slug(p)}.md`), [`# ${r.h1}`, "", r.intro, "", ...facts, "## Pages", "", ...pageList, ""].join("\n"));
}
console.log(`prerendered ${Object.keys(seo.routes).length} routes + 404.html + sitemap.xml + markdown copies`);
