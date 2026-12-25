import { authenticateLocally } from "./auth/local";
import { handle } from "./handler";

/** 手元の開発と画面の検査で使う入口。公開用には index.ts を使う。 */
export default {
  fetch(request, env) {
    return handle(request, env.DB, authenticateLocally);
  },
} satisfies ExportedHandler<Env>;
