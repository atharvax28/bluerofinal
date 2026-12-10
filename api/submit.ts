// Vercel serverless function: POST /api/submit  { type: "dream" | "franchise" | "job", data: {...} }
// Logic lives in _core.ts, shared with the Cloudflare Pages Function in functions/api/submit.ts.
import { handle } from "./_core.js"; // the .js is required: Vercel runs this as an ES module, where an extensionless import fails

declare const process: { env: Record<string, string | undefined> }; // Vercel provides process.env at runtime; no @types/node needed

export const POST = (request: Request): Promise<Response> => handle(request, process.env);
