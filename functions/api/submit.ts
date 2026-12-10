// Cloudflare Pages Function: POST /api/submit. Webhook URLs are Pages secrets (DREAMS_WEBHOOK_URL etc.).
import { handle } from "../../api/_core";

export const onRequestPost = ({ request, env }: { request: Request; env: Record<string, string | undefined> }) =>
  handle(request, env);
