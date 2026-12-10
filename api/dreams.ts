// Vercel serverless function: GET /api/dreams -> JSON array of dreams for the wall. Logic lives in _core.ts.
import { handleDreamsFeed } from "./_core.js";

declare const process: { env: Record<string, string | undefined> }; // Vercel provides process.env at runtime; no @types/node needed

export const GET = (): Promise<Response> => handleDreamsFeed(process.env);
