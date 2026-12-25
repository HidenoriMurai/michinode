import { createKeyAuth } from "./auth/key";
import { handle } from "./handler";

/** 公開用の入口。設定値を読むのは、ここだけにする。 */
export default {
  fetch(request, env) {
    return handle(request, env.DB, createKeyAuth(env.LOGIN_KEY, request.url));
  },
} satisfies ExportedHandler<Env>;
