import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { OUTLINE } from "../../content/outline";
import { fixTime, type SyncResponse, syncRequestSchema } from "../core/records";
import { loginRequestSchema, type SessionResponse } from "../core/session";
import type { Authenticate, KeyLogin, RecordStore, UserId, UserStore } from "./ports";

export type ApiDependencies = {
  authenticate: Authenticate;
  /** 鍵でのログイン。手元の開発のように、いつもログイン中なら渡さない。 */
  login?: KeyLogin;
  users: UserStore;
  records: RecordStore;
  /** 今の時刻。世界標準時のミリ秒 */
  now: () => number;
  /** 推測できない番号を作る */
  createId: () => string;
};

type ApiEnv = { Variables: { userId: UserId } };

/** 大きすぎる内容は、読まずに断る。 */
const limitBody = (maxSize: number) =>
  bodyLimit({ maxSize, onError: (c) => c.json({ error: "too_large" }, 413) });

/** 鍵1つ分 */
const LOGIN_SIZE = 1024;
/** 記録を上限の件数まで送っても、収まる大きさ */
const SYNC_SIZE = 100 * 1024;

const lessonIds = new Set<string>(OUTLINE.flatMap(({ lessons }) => [...lessons]));

/** 自分の画面から送られた通信かどうか。 */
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
    if (!isFromOwnPage(c.req.raw)) return c.json({ error: "forbidden" }, 403);
    return next();
  });

  const { login } = deps;
  if (login) {
    app.post("/api/login", limitBody(LOGIN_SIZE), async (c) => {
      const body = loginRequestSchema.safeParse(await c.req.json().catch(() => null));
      const cookie = body.success ? await login.signIn(body.data.key) : null;
      if (!cookie) return c.json({ error: "unauthorized" }, 401);
      c.header("Set-Cookie", cookie);
      return c.json({ status: "signed-in" } satisfies SessionResponse);
    });
  }

  // ここから下は、ログインしていないと使えない。
  app.use("/api/*", async (c, next) => {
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

  app.get("/api/session", async (c) => {
    const cookie = await login?.renew();
    if (cookie) c.header("Set-Cookie", cookie);
    return c.json({ status: "signed-in" } satisfies SessionResponse);
  });

  app.post("/api/sync", limitBody(SYNC_SIZE), async (c) => {
    const body = syncRequestSchema.safeParse(await c.req.json().catch(() => null));
    if (!body.success) return c.json({ error: "bad_request" }, 400);

    const now = deps.now();
    const { since, records, resetAt } = body.data;
    const saved = await deps.records.sync(c.get("userId"), {
      since,
      resetAt: fixTime(resetAt, now),
      records: records
        // 教材にない話は受け取らない。古い版のアプリから届くことがあるので、断らずに外す。
        .filter(({ kind, item }) => kind === "last" || lessonIds.has(item))
        .map((record) => ({ ...record, at: fixTime(record.at, now) })),
    });
    return c.json({ ...saved, now } satisfies SyncResponse);
  });

  app.notFound((c) => c.json({ error: "not_found" }, 404));

  app.onError((error, c) => {
    // 中身には個人情報が混ざりうるので、種類だけを残す。
    console.error(JSON.stringify({ event: "api_error", kind: error.name }));
    c.header("Cache-Control", "no-store");
    return c.json({ error: "unavailable" }, 503);
  });

  return app;
}
