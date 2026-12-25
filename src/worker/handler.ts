import { createApi } from "../api/app";
import type { Authenticate } from "../api/ports";
import { createD1UserStore } from "./db/user-store";

/** Cloudflareの部品をAPIにつなぐ。 */
export function handle(
  request: Request,
  db: D1Database,
  authenticate: Authenticate,
): Response | Promise<Response> {
  const api = createApi({
    authenticate,
    users: createD1UserStore(db),
    now: () => Date.now(),
    createId: () => crypto.randomUUID(),
  });
  return api.fetch(request);
}
