import { buildWhatsAppUrl } from "./site";

/* The three ways to join Bluero. Paste each Google Form link into `url` once the form exists (each form's responses can
   be sent to a Google Sheet from the form's own "Responses" tab). There are no on-site forms any more. Until a link is
   set, the card opens a WhatsApp message to the team instead, so nothing is a dead end. */
export type CareerKind = "internship" | "job" | "franchise";

export interface CareerOption {
  kind: CareerKind;
  title: string;
  line: string;
  url: string;
}

export const CAREER_OPTIONS: CareerOption[] = [
  { kind: "internship", title: "Internship", line: "Video, editing and founder's-office roles.", url: "https://docs.google.com/forms/d/e/1FAIpQLSdzQDw56tlDVdUziKXbZCHEnlpkgUpmXHwLirXnl-VgKyfU8A/viewform?usp=header" },
  { kind: "job", title: "Job", line: "Sell at stalls and events.", url: "https://docs.google.com/forms/d/e/1FAIpQLSdzQDw56tlDVdUziKXbZCHEnlpkgUpmXHwLirXnl-VgKyfU8A/viewform?usp=header" },
  { kind: "franchise", title: "Franchise", line: "Open a Bluero in your city.", url: "https://docs.google.com/forms/d/e/1FAIpQLSctfoDXNoLh7rNEZsXZZFuA-tcuwQTdQmPeNBG_0K4Errg-fA/viewform?usp=header" },
];

/** Where an option leads: its Google Form when the link is set, otherwise a WhatsApp enquiry about that option. */
export const careerTarget = (o: CareerOption): { href: string; external: boolean } => ({
  href: o.url || buildWhatsAppUrl(`Hi Bluero Bombay! I'd like to apply for: ${o.title}.`),
  external: true,
});
