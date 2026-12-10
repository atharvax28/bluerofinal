import { SITE } from "../data/site";
import { builderButters, builderToppings, CHEESE_NOTE } from "../data/builder";

/* WebMCP: lets an AI agent in the browser read the site's key facts as tools. These are read-only on purpose: nothing here
   submits a form, adds to the bag or sends a dream. Loaded only when the browser actually offers the API (see main.tsx). */

type Tool = {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: () => Promise<{ content: { type: "text"; text: string }[] }>;
};
type ModelContext = { registerTool?: (tool: Tool) => unknown };

const text = (value: unknown) => ({ content: [{ type: "text" as const, text: JSON.stringify(value, null, 2) }] });

export function registerWebMcpTools(): void {
  try {
    const mc: ModelContext | undefined =
      (navigator as unknown as { modelContext?: ModelContext }).modelContext ??
      (document as unknown as { modelContext?: ModelContext }).modelContext;
    if (!mc?.registerTool) return;
    const noInput = { type: "object", properties: {} };
    const add = (tool: Tool) => void Promise.resolve(mc.registerTool?.(tool)).catch(() => {});

    add({
      name: "get_store_info",
      description: "Where Bluero's store is and how to contact it: address, phone, email, Instagram and map link. Opening hours are not published yet.",
      inputSchema: noInput,
      execute: async () =>
        text({
          name: SITE.brandName,
          address: SITE.address?.join(", "),
          phone: SITE.whatsappDisplay,
          email: SITE.email,
          instagram: SITE.instagramUrl,
          map: SITE.mapsUrl,
          hours: "Not published yet",
        }),
    });

    add({
      name: "list_toppings",
      description: "The choices on the Make your own page: the butters and toppings a cup can be built with. Cheese comes in every cup. To order, the visitor uses the page at /make-your-own.",
      inputSchema: noInput,
      execute: async () =>
        text({
          butters: builderButters.map((b) => b.label),
          toppings: builderToppings.map((t) => t.label),
          note: CHEESE_NOTE,
          page: "/make-your-own",
        }),
    });
  } catch {
    // WebMCP is optional: if the browser's API differs, the site works exactly as before
  }
}
