export type FormType = "dream" | "franchise" | "job";

/** Posts a form to api/submit.ts. Resolves true when the backend accepted it. */
export async function submitForm(type: FormType, data: Record<string, string>): Promise<boolean> {
  try {
    const res = await fetch("/api/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, data, website: (document.getElementById("hp-website") as HTMLInputElement | null)?.value ?? "" }),
    });
    // local `npm run dev` has no /api route — treat as success there so forms can still be tried
    if (res.status === 404 && import.meta.env.DEV) {
      console.log(`[dev] ${type} submission (no /api in dev):`, data);
      return true;
    }
    return res.ok;
  } catch {
    return false;
  }
}
