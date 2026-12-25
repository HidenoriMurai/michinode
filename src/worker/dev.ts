import { authenticateLocally } from "./auth/local";
import { handle } from "./handler";

/** 手元の開発で使う入口。公開用と画面の検査には index.ts を使う。 */
export default {
  fetch(request, env) {
    return handle(request, env.DB, { authenticate: authenticateLocally });
  },
} satisfies ExportedHandler<Env>;
