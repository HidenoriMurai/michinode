import { Hono } from "hono";
import type { SessionResponse } from "../core/session";
import type { Authenticate, UserId, UserStore } from "./ports";

export type ApiDependencies = {
  authenticate: Authenticate;
  users: UserStore;
  /** 今の時刻。世界標準時のミリ秒 */
  now: () => number;
  /** 推測できない番号を作る */
  createId: () => string;
};

type ApiEnv = { Variables: { userId: UserId } };

const LOGIN_PATH = "/api/login";

/** ほかのサイトから送られた通信かどうか。ログインの画面移動だけは、この確認をしない。 */
function isFromOwnPage(request: Request): boolean {
  if (request.headers.get("X-Requested-With") !== "XMLHttpRequest") return false;
  const site = request.headers.get("Sec-Fetch-Site");
  return site === null || site === "same-origin";
}

/** APIの本体。どのサーバーでも動くよう、公開先に固有のものは引数で受け取る。 */
export function createApi(deps: ApiDependencies): Hono<ApiEnv> {
  const app = new Hono<ApiEnv>();

  app.use("/api/*", async (c, next) => {
    await next();
    c.header("Cache-Control", "no-store");
  });

  app.use("/api/*", async (c, next) => {
    if (c.req.path !== LOGIN_PATH && !isFromOwnPage(c.req.raw)) {
      return c.json({ error: "forbidden" }, 403);
    }
    const identity = await deps.authenticate(c.req.raw);
    if (!identity) return c.json({ error: "unauthorized" }, 401);

    const userId = await deps.users.findOrCreate(identity, {
      id: deps.createId(),
      createdAt: deps.now(),
    });
    // ここから先の処理には、利用者の番号だけを渡す。
    c.set("userId", userId);
    return next();
  });

  app.get("/api/session", (c) => {
    return c.json({ status: "signed-in" } satisfies SessionResponse);
  });

  // ログインが終わった後に、概要へ戻す。
  app.get(LOGIN_PATH, (c) => c.redirect("/", 302));

  app.notFound((c) => c.json({ error: "not_found" }, 404));

  app.onError((error, c) => {
    // 中身には個人情報が混ざりうるので、種類だけを残す。
    console.error(JSON.stringify({ event: "api_error", kind: error.name }));
    c.header("Cache-Control", "no-store");
    return c.json({ error: "unavailable" }, 503);
  });

  return app;
}
