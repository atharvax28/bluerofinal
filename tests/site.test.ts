import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import seo from "../src/data/seo.json";
import { builderSizes, builderToppings, builderButters } from "../src/data/builder";
import { POST } from "../api/submit";
import { CAREER_OPTIONS, careerTarget } from "../src/data/forms";
import { buildOrderMessage } from "../src/lib/whatsapp";

const post = (body: unknown) =>
  POST(new Request("http://x/api/submit", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) }));

describe("per-route SEO data", () => {
  const routes = Object.entries(seo.routes);
  it("gives every route its own title and description", () => {
    expect(new Set(routes.map(([, r]) => r.title)).size).toBe(routes.length);
    expect(new Set(routes.map(([, r]) => r.description)).size).toBe(routes.length);
  });
  it("keeps titles and descriptions inside what Google shows", () => {
    for (const [path, r] of routes) {
      expect(r.title.length, `${path} title`).toBeLessThanOrEqual(65);
      expect(r.description.length, `${path} description`).toBeLessThanOrEqual(165);
    }
  });
  it("starts every path with a slash", () => {
    for (const [path] of routes) expect(path.startsWith("/")).toBe(true);
  });
});

describe("build-your-own prices (from the deck)", () => {
  it("has Small 280 and Large 350", () => {
    expect(builderSizes.map((s) => [s.id, s.price])).toEqual([["small", 280], ["large", 350]]);
  });
  it("offers 12 toppings and 3 butters with unique ids", () => {
    expect(builderToppings).toHaveLength(12);
    expect(builderButters).toHaveLength(3);
    const ids = [...builderToppings, ...builderButters].map((o) => o.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("POST /api/submit", () => {
  const realFetch = globalThis.fetch;
  beforeEach(() => {
    process.env.DREAMS_WEBHOOK_URL = "https://example.test/dreams";
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    globalThis.fetch = realFetch;
    delete process.env.DREAMS_WEBHOOK_URL;
    vi.restoreAllMocks();
  });

  it("rejects bad JSON, unknown types and empty data", async () => {
    expect((await post("{nope")).status).toBe(400);
    expect((await post({ type: "nope", data: { a: "b" } })).status).toBe(400);
    expect((await post({ type: "dream", data: { a: "   " } })).status).toBe(400);
  });

  it("forwards a real submission with a subject and trimmed fields", async () => {
    const f = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    globalThis.fetch = f as unknown as typeof fetch;
    const res = await post({ type: "dream", data: { dream: "  open a bookshop  " }, website: "" });
    expect(res.status).toBe(200);
    const sent = JSON.parse(f.mock.calls[0][1].body);
    expect(sent.dream).toBe("open a bookshop");
    expect(sent._subject).toMatch(/dream/i);
  });

  it("silently drops a submission when the honeypot is filled", async () => {
    const f = vi.fn();
    globalThis.fetch = f as unknown as typeof fetch;
    const res = await post({ type: "dream", data: { dream: "buy cheap pills" }, website: "http://spam" });
    expect((await res.json()).ok).toBe(true);
    expect(f).not.toHaveBeenCalled();
  });

  it("fails loudly (503) when the webhook is not configured, instead of saying ok", async () => {
    delete process.env.DREAMS_WEBHOOK_URL;
    expect((await post({ type: "dream", data: { dream: "x" } })).status).toBe(503);
  });

  it("returns 502 when the form service rejects it", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(new Response("no", { status: 429 })) as unknown as typeof fetch;
    expect((await post({ type: "dream", data: { dream: "x" } })).status).toBe(502);
  });
});

describe("Careers options", () => {
  it("offers internship, job and franchise", () => {
    expect(CAREER_OPTIONS.map((o) => o.kind)).toEqual(["internship", "job", "franchise"]);
  });
  it("uses the Google Form when its link is set and a WhatsApp enquiry when it is not", () => {
    const o = CAREER_OPTIONS[0];
    const fallback = careerTarget({ ...o, url: "" });
    expect(fallback.href).toMatch(/^https:\/\/wa\.me\/.+Internship/);
    expect(fallback.external).toBe(true);
    expect(careerTarget({ ...o, url: "https://forms.gle/x" })).toEqual({ href: "https://forms.gle/x", external: true });
  });
});

describe("order message", () => {
  it("lists what was ordered without showing any price", () => {
    const msg = buildOrderMessage([{ id: "a", name: "Build Your Own Kumpir (Small)", price: 280, qty: 2, customDetails: "Butter · Cheese · Salsa" }], "Asha", "Bandra");
    expect(msg).toContain("Build Your Own Kumpir (Small) (x2)");
    expect(msg).not.toMatch(/₹|total/i);
  });
});
