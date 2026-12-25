import { type ApiDependencies, createApi } from "../api/app";
import { createD1RecordStore } from "./db/record-store";
import { createD1UserStore } from "./db/user-store";

/** Cloudflareの部品をAPIにつなぐ。 */
export function handle(
  request: Request,
  db: D1Database,
  auth: Pick<ApiDependencies, "authenticate" | "login">,
): Response | Promise<Response> {
  const api = createApi({
    ...auth,
    users: createD1UserStore(db),
    records: createD1RecordStore(db),
    now: () => Date.now(),
    createId: () => crypto.randomUUID(),
  });
  return api.fetch(request);
}
