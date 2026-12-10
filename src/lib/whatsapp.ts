import type { CartLine } from "./cart-context";
import { buildWhatsAppUrl } from "../data/site";

type OrderLine = Pick<CartLine, "name" | "qty" | "customDetails">;

/* shortcut: there is no order database, so the number is date + 4 random digits, not a running count; give it a server
   counter when orders must be sequential or guaranteed unique. */
export function newOrderNo(now = new Date()): string {
  const dm = now.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", timeZone: "Asia/Kolkata" }).replace("/", "");
  return `${dm}-${Math.floor(1000 + Math.random() * 9000)}`;
}

/** Order number first, then what was ordered, and the Bombay date and time at the end. Name and area are listed only when
    the caller collects them (the cart does, Make Your Own does not). */
export function buildOrderMessage(
  lines: OrderLine[],
  customerName?: string,
  customerArea?: string,
  now = new Date(),
  orderNo = newOrderNo(now),
): string {
  const parts = [`Order no. ${orderNo}`, ""];

  lines.forEach((line, i) => {
    parts.push(`${i + 1}. ${line.name} (x${line.qty})`);
    if (line.customDetails) parts.push(`   ${line.customDetails}`);
  });

  if (customerName !== undefined) {
    parts.push("", `Name: ${customerName || "Not given"}`, `Pickup / area: ${customerArea || "Not given"}`);
  }

  parts.push("", "Please confirm my order. Thank you!", "");
  parts.push(now.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }));

  return parts.join("\n");
}

export function checkoutViaWhatsApp(lines: CartLine[], customerName: string, customerArea: string): void {
  const message = buildOrderMessage(lines, customerName, customerArea);
  window.open(buildWhatsAppUrl(message), "_blank", "noopener,noreferrer");
}

export function inquiryWhatsAppUrl(): string {
  return buildWhatsAppUrl(
    "Hi Bluero Bombay! I'd like to enquire about catering / a pop-up collaboration."
  );
}
