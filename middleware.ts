// Vercel Routing Middleware: when an agent asks for markdown ("Accept: text/markdown"), answer a page URL with that page's
// markdown copy (written to /md/<slug>.md by scripts/prerender.mjs). Everyone else, browsers included, gets the normal HTML.
// This has to be middleware: a vercel.json rewrite loses to the static index.html that exists for each page.
export const config = { matcher: ["/", "/make-your-own", "/dreams", "/locations", "/contact"] };

export default function middleware(request: Request): Response {
  const accept = request.headers.get("accept") ?? "";
  if (accept.includes("text/markdown")) {
    const url = new URL(request.url);
    url.pathname = `/md/${url.pathname === "/" ? "index" : url.pathname.slice(1)}.md`;
    return new Response(null, { headers: { "x-middleware-rewrite": url.toString() } });
  }
  return new Response(null, { headers: { "x-middleware-next": "1" } });
}
