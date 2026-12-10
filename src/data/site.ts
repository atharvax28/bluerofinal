export const SITE = {
  brandName: "Bluero",
  brandFull: "Bluero",
  tagline: "Bringing Turkish jacket potatoes to India, one loaded cup at a time.",
  whatsappNumber: "919819601474",
  whatsappDisplay: "+91 98196 01474",
  email: "hello@guidebluero.com",
  // hours are shown on Find us only once the client confirms them; never invent them
  address: [
    "Shop no.1, Glen Glamour Bldg",
    "Dr Ambedkar Rd, Pali Pathar",
    "Bandra West, Mumbai",
    "Maharashtra 400050",
  ] as string[] | undefined,
  hours: undefined as { days: string; time: string }[] | undefined,
  // the shop's own Google Maps listing: the link opens it, the coordinates pin the embedded map
  mapsUrl: "https://maps.app.goo.gl/A6W5Z6yDqFGQDdbW9",
  mapsLatLng: "19.0658537,72.8297565",
  instagramHandle: "@bluero.bombay",
  instagramUrl: "https://www.instagram.com/bluero.bombay/",
};

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
