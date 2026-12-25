import { createAccessAuthenticate } from "./auth/access";
import { handle } from "./handler";

/** 公開用の入口。設定値を読むのは、ここだけにする。 */
export default {
  fetch(request, env) {
    const authenticate = createAccessAuthenticate({
      teamDomain: env.ACCESS_TEAM_DOMAIN,
      audience: env.ACCESS_AUD,
    });
    return handle(request, env.DB, authenticate);
  },
} satisfies ExportedHandler<Env>;
