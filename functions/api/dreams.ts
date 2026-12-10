// Cloudflare Pages Function: GET /api/dreams. DREAMS_WEBHOOK_URL is a Pages secret.
import { handleDreamsFeed } from "../../api/_core";

export const onRequestGet = ({ env }: { env: Record<string, string | undefined> }) => handleDreamsFeed(env);
