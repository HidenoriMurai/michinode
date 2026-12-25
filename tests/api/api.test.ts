import { afterEach, describe, expect, it, vi } from "vitest";
import { createApi } from "../../src/api/app";
import type { Authenticate, KeyLogin } from "../../src/api/ports";
import { sessionResponseSchema } from "../../src/core/session";
import { createMemoryUserStore } from "../support/memory-user-store";
import { describeUserStoreContract } from "../support/user-store-contract";

// Node.jsとWorkersの両方で動かす。公開先に固有のものは、ここでは使わない。

const OWN_PAGE = { "X-Requested-With": "XMLHttpRequest", "Sec-Fetch-Site": "same-origin" };
const signedIn: Authenticate = async () => ({ provider: "test", subject: "alice" });
const signedOut: Authenticate = async () => null;

function setUp(authenticate: Authenticate, login?: KeyLogin) {
  const users = createMemoryUserStore();
  let next = 0;
  const api = createApi({
    authenticate,
    ...(login && { login }),
    users,
    now: () => 1_000,
    createId: () => `user-${++next}`,
  });
  const get = (path: string, headers: Record<string, string> = OWN_PAGE) =>
    api.fetch(new Request(`https://example.test${path}`, { headers }));
  const post = (path: string, body: string, headers: Record<string, string> = OWN_PAGE) =>
    api.fetch(new Request(`https://example.test${path}`, { method: "POST", headers, body }));
  return { get, post, users };
}

afterEach(() => vi.restoreAllMocks());

describe("GET /api/session", () => {
  it("ログインしていれば、利用者を1人登録してログイン中と返す", async () => {
    const { get, users } = setUp(signedIn);
    const response = await get("/api/session");
    expect(response.status).toBe(200);
    expect(sessionResponseSchema.parse(await response.json())).toEqual({ status: "signed-in" });
    expect(users.count()).toBe(1);
  });

  it("開き直しても、利用者を増やさない", async () => {
    const { get, users } = setUp(signedIn);
    await get("/api/session");
    await get("/api/session");
    expect(users.count()).toBe(1);
  });

  it("利用者の番号や相手のIDを返さない", async () => {
    const { get } = setUp(signedIn);
    const body = await (await get("/api/session")).text();
    expect(body).not.toContain("user-1");
    expect(body).not.toContain("alice");
  });

  it("ログインしていなければ断り、何も登録しない", async () => {
    const { get, users } = setUp(signedOut);
    expect((await get("/api/session")).status).toBe(401);
    expect(users.count()).toBe(0);
  });

  it("返事を端末や途中のサーバーに控えさせない", async () => {
    for (const authenticate of [signedIn, signedOut]) {
      const response = await setUp(authenticate).get("/api/session");
      expect(response.headers.get("Cache-Control")).toBe("no-store");
    }
  });
});

describe("ほかのサイトからの通信", () => {
  it.each([
    ["決めたヘッダーがない", {}],
    ["別のサイトから送られた", { ...OWN_PAGE, "Sec-Fetch-Site": "cross-site" }],
    ["同じ会社の別のアドレスから送られた", { ...OWN_PAGE, "Sec-Fetch-Site": "same-site" }],
  ])("%sなら断り、何も登録しない", async (_, headers) => {
    const { get, users } = setUp(signedIn);
    expect((await get("/api/session", headers)).status).toBe(403);
    expect(users.count()).toBe(0);
  });
});

describe("POST /api/login", () => {
  const login: KeyLogin = {
    signIn: async (key) => (key === "right" ? "session=new" : null),
    renew: async () => "session=renewed",
  };
  const body = JSON.stringify({ key: "right" });

  it("鍵が合えば、ログイン証を渡す", async () => {
    const response = await setUp(signedOut, login).post("/api/login", body);
    expect(response.status).toBe(200);
    expect(response.headers.get("Set-Cookie")).toBe("session=new");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });

  it.each([
    ["鍵が違う", JSON.stringify({ key: "wrong" })],
    ["鍵がない", "{}"],
    ["形が壊れている", "{"],
  ])("%sなら断る", async (_, broken) => {
    const response = await setUp(signedOut, login).post("/api/login", broken);
    expect(response.status).toBe(401);
    expect(response.headers.get("Set-Cookie")).toBeNull();
  });

  it("ほかのサイトから送られたら、鍵が合っていても断る", async () => {
    const response = await setUp(signedOut, login).post("/api/login", body, {});
    expect(response.status).toBe(403);
    expect(response.headers.get("Set-Cookie")).toBeNull();
  });

  it("ログイン中に開いたときだけ、期限を延ばす", async () => {
    const opened = await setUp(signedIn, login).get("/api/session");
    expect(opened.headers.get("Set-Cookie")).toBe("session=renewed");
    const refused = await setUp(signedOut, login).get("/api/session");
    expect(refused.headers.get("Set-Cookie")).toBeNull();
  });
});

describe("失敗したとき", () => {
  it("ないアドレスには404を返す", async () => {
    expect((await setUp(signedIn).get("/api/unknown")).status).toBe(404);
  });

  it("中身を画面にもログにも出さない", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const { get, users } = setUp(async () => {
      throw new Error("secret detail");
    });
    const response = await get("/api/session");
    expect(response.status).toBe(503);
    expect(await response.text()).not.toContain("secret detail");
    expect(JSON.stringify(log.mock.calls)).not.toContain("secret detail");
    expect(users.count()).toBe(0);
  });
});

describeUserStoreContract("メモリ", createMemoryUserStore);
