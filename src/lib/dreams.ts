import { submitForm } from "./forms";

const KEY = "bluero_my_dreams";
const MAX_LEN = 200;

/** Dreams this visitor wrote, kept in the browser so they survive a refresh. */
export function loadMyDreams(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter((d) => typeof d === "string") : [];
  } catch {
    return [];
  }
}

export function saveMyDream(text: string): void {
  try {
    localStorage.setItem(KEY, JSON.stringify([text.slice(0, MAX_LEN), ...loadMyDreams()]));
  } catch {
    // storage blocked — the dream still shows for this session
  }
}

/** Sends the dream to the backend (api/submit.ts). Failure is silent: the wall still shows it for this visitor. */
export async function logDream(text: string): Promise<void> {
  await submitForm("dream", { dream: text.slice(0, MAX_LEN) });
}

/** Dreams other visitors submitted, read through our own /api/dreams so the Google Sheet script URL stays on the server
    (google-sheet/README.md). Empty when the feed is not set up or fails. */
export async function loadSharedDreams(): Promise<string[]> {
  try {
    const res = await fetch("/api/dreams");
    if (!res.ok) return [];
    const rows: unknown = await res.json();
    if (!Array.isArray(rows)) return [];
    return rows
      .map((r) => (typeof r === "string" ? r : typeof (r as { dream?: unknown })?.dream === "string" ? (r as { dream: string }).dream : ""))
      .map((t) => t.trim().slice(0, MAX_LEN))
      .filter(Boolean)
      .slice(0, 50);
  } catch {
    return [];
  }
}
