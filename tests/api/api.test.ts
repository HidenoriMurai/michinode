import { afterEach, describe, expect, it, vi } from "vitest";
import { createApi } from "../../src/api/app";
import type { Authenticate } from "../../src/api/ports";
import { sessionResponseSchema } from "../../src/core/session";
import { createMemoryUserStore } from "../support/memory-user-store";
import { describeUserStoreContract } from "../support/user-store-contract";

// Node.jsとWorkersの両方で動かす。公開先に固有のものは、ここでは使わない。

const OWN_PAGE = { "X-Requested-With": "XMLHttpRequest", "Sec-Fetch-Site": "same-origin" };
const signedIn: Authenticate = async () => ({ provider: "test", subject: "alice" });
const signedOut: Authenticate = async () => null;

function setUp(authenticate: Authenticate) {
  const users = createMemoryUserStore();
  let next = 0;
  const api = createApi({
    authenticate,
    users,
    now: () => 1_000,
    createId: () => `user-${++next}`,
  });
  const get = (path: string, headers: Record<string, string> = OWN_PAGE) =>
    api.fetch(new Request(`https://example.test${path}`, { headers }));
  return { get, users };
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

describe("GET /api/login", () => {
  it("ログインしていれば、概要に戻す", async () => {
    const response = await setUp(signedIn).get("/api/login", {});
    expect(response.status).toBe(302);
    expect(response.headers.get("Location")).toBe("/");
  });

  it("ログインしていなければ断る", async () => {
    const { get, users } = setUp(signedOut);
    expect((await get("/api/login", {})).status).toBe(401);
    expect(users.count()).toBe(0);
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
