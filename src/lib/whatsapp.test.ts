import { describe, expect, it } from "vitest";
import { buildOrderMessage } from "./whatsapp";

describe("buildOrderMessage", () => {
  const now = new Date("2026-11-26T16:15:00Z"); // 9:45 pm in Bombay
  const msg = buildOrderMessage([{ name: "Build Your Own", qty: 1, customDetails: "Butter · Cheese · Salsa" }], undefined, undefined, now);
  const lines = msg.split("\n");

  it("starts with the order number and ends with the date and time", () => {
    expect(lines[0]).toMatch(/^Order no\. 2611-\d{4}$/);
    expect(lines.at(-1)).toMatch(/26 Nov 2026.*9:45/);
  });

  it("lists the order and skips name and area when they are not collected", () => {
    expect(msg).toContain("1. Build Your Own (x1)");
    expect(msg).toContain("Salsa");
    expect(msg).not.toContain("Name:");
  });
});
