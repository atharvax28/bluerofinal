// Shared handler for POST /api/submit (Vercel: api/submit.ts, Cloudflare Pages: functions/api/submit.ts)  { type: "dream" | "franchise" | "job", data: {...} }
// Every submission is written to the function log, then forwarded to the Formspree (or any webhook) URL for its type:
//   DREAMS_WEBHOOK_URL, FRANCHISE_WEBHOOK_URL, JOBS_WEBHOOK_URL
// shortcut: no database and no rate limit, add a store (Vercel KV / Supabase) when dreams must be shown to every visitor.

const HOOKS: Record<string, { env: string; subject: string }> = {
  dream: { env: "DREAMS_WEBHOOK_URL", subject: "Bluero: new dream" },
  franchise: { env: "FRANCHISE_WEBHOOK_URL", subject: "Bluero: new franchise enquiry" },
  job: { env: "JOBS_WEBHOOK_URL", subject: "Bluero: new job application" },
};

const MAX_FIELD_LEN = 2000;

/** GET /api/dreams: the dreams for the wall, read from the same Google Sheet script that stores them. The script URL lives
    only in the server-side DREAMS_WEBHOOK_URL, so it never reaches the browser (nothing to find in the page or Network tab). */
export async function handleDreamsFeed(env: Record<string, string | undefined>): Promise<Response> {
  const url = env.DREAMS_WEBHOOK_URL;
  let dreams: string[] = [];
  if (url) {
    try {
      const res = await fetch(url);
      const rows: unknown = await res.json();
      if (res.ok && Array.isArray(rows)) {
        dreams = rows
          .filter((r): r is string => typeof r === "string")
          .map((t) => t.trim().slice(0, 200))
          .filter(Boolean)
          .slice(0, 50);
      }
    } catch (err) {
      console.error("dreams feed failed", err);
    }
  }
  return Response.json(dreams, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
}

export async function handle(request: Request, env: Record<string, string | undefined>): Promise<Response> {
  let body: { type?: unknown; data?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  // honeypot: real visitors never see or fill the "website" field, bots usually do. Pretend it worked so they move on.
  if (typeof (body as { website?: unknown }).website === "string" && (body as { website: string }).website.trim()) {
    return Response.json({ ok: true });
  }

  const type = typeof body.type === "string" ? body.type : "";
  const hook = HOOKS[type];
  if (!hook || typeof body.data !== "object" || body.data === null) {
    return Response.json({ ok: false, error: "Unknown form type" }, { status: 400 });
  }

  // keep string fields only, trimmed and capped
  const data: Record<string, string> = {};
  for (const [key, value] of Object.entries(body.data as Record<string, unknown>)) {
    if (typeof value === "string" && value.trim()) data[key.slice(0, 40)] = value.trim().slice(0, MAX_FIELD_LEN);
  }
  if (Object.keys(data).length === 0) {
    return Response.json({ ok: false, error: "Empty submission" }, { status: 400 });
  }

  console.log(JSON.stringify({ type, data, at: new Date().toISOString() }));

  const url = env[hook.env];
  if (!url) {
    // not configured: tell the visitor it failed instead of silently losing their message
    console.error(`${hook.env} is not set, submission only exists in these logs`);
    return Response.json({ ok: false, error: "Not configured" }, { status: 503 });
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ _subject: hook.subject, ...data }),
    });
    if (!res.ok) {
      console.error(`${hook.env} responded ${res.status}`);
      return Response.json({ ok: false, error: "Forwarding failed" }, { status: 502 });
    }
  } catch (err) {
    console.error(`${hook.env} request failed`, err);
    return Response.json({ ok: false, error: "Forwarding failed" }, { status: 502 });
  }

  return Response.json({ ok: true });
}
