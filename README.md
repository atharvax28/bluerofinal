# Bluero

Website for Bluero, a Bandra (Mumbai) shop selling Turkish-style loaded jacket potatoes in cups.

Built with Vite, React 19, TypeScript, Tailwind CSS v4 and react-router. Small serverless functions live in `api/` (Vercel) and `functions/` (Cloudflare Pages).

## Run it

```
npm install
npm run dev
```

## Check and build

```
npx tsc -b --noEmit
npx vitest run
npm run build
```

`npm run build` also writes static HTML for each route (`scripts/prerender.mjs`).

## Configuration

Copy `.env.example` and set the three webhook URLs in your host's environment settings. Do not commit real values.

## Pages

`/`, `/make-your-own`, `/dreams`, `/locations`, `/contact`
