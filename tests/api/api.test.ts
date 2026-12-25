import { afterEach, describe, expect, it, vi } from "vitest";
import { createApi } from "../../src/api/app";
import type { Authenticate, KeyLogin } from "../../src/api/ports";
import { MAX_RECORDS, type StudyRecord, syncResponseSchema } from "../../src/core/records";
import { sessionResponseSchema } from "../../src/core/session";
import { createMemoryRecordStore } from "../support/memory-record-store";
import { createMemoryUserStore } from "../support/memory-user-store";
import { describeRecordStoreContract } from "../support/record-store-contract";
import { describeUserStoreContract } from "../support/user-store-contract";

// Node.jsとWorkersの両方で動かす。公開先に固有のものは、ここでは使わない。

const OWN_PAGE = { "X-Requested-With": "XMLHttpRequest", "Sec-Fetch-Site": "same-origin" };
const NOW = 1_000_000;
const signedIn: Authenticate = async () => ({ provider: "test", subject: "alice" });
const signedOut: Authenticate = async () => null;

function setUp(authenticate: Authenticate, login?: KeyLogin) {
  const users = createMemoryUserStore();
  let next = 0;
  const api = createApi({
    authenticate,
    ...(login && { login }),
    users,
    records: createMemoryRecordStore(),
    now: () => NOW,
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

describe("POST /api/sync", () => {
  const record = (item: string, at: number): StudyRecord => ({
    kind: "read",
    item,
    value: null,
    at,
  });
  const body = (records: readonly unknown[], resetAt = 0) =>
    JSON.stringify({ since: 0, records, resetAt });

  it("記録を受け取り、同期番号とサーバーの時刻を返す", async () => {
    const response = await setUp(signedIn).post("/api/sync", body([record("bit", 5)]));
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(syncResponseSchema.parse(await response.json())).toEqual({
      seq: 1,
      now: NOW,
      resetAt: 0,
      records: [record("bit", 5)],
    });
  });

  it("5分以上先の日時は、記録も消した印も、サーバーの今に直す", async () => {
    const { post } = setUp(signedIn);
    const ahead = NOW + 5 * 60_000;
    const saved = await (await post("/api/sync", body([record("bit", ahead)]))).json();
    expect(saved).toMatchObject({ records: [{ at: NOW }] });
    const cleared = await (await post("/api/sync", body([], ahead))).json();
    expect(cleared).toMatchObject({ resetAt: NOW, records: [] });
  });

  it("消した後に読んだ記録は、どちらの日時が先に進んでいても残る", async () => {
    const minute = 60_000;
    for (const [resetAt, at] of [
      [NOW + 60 * minute, NOW + 61 * minute],
      [NOW + 4 * minute, NOW + 30 * minute],
      [NOW - minute, NOW + 30 * minute],
    ] as const) {
      const { post } = setUp(signedIn);
      const saved = await (await post("/api/sync", body([record("bit", at)], resetAt))).json();
      expect(saved).toMatchObject({ records: [{ item: "bit", at: NOW }] });
      expect(saved.resetAt).toBeLessThan(NOW);
    }
  });

  it("教材にない話の記録は、受け取らずに外す", async () => {
    const response = await setUp(signedIn).post(
      "/api/sync",
      body([record("unknown", 5), record("bit", 5)]),
    );
    expect(await response.json()).toMatchObject({ records: [record("bit", 5)] });
  });

  it.each([
    ["形が壊れている", "{"],
    ["項目が足りない", "{}"],
    ["記録の形が違う", body([{ kind: "read", item: "bit" }])],
    ["件数が多すぎる", body(Array.from({ length: MAX_RECORDS + 1 }, () => record("bit", 1)))],
  ])("%sなら断る", async (_, broken) => {
    expect((await setUp(signedIn).post("/api/sync", broken)).status).toBe(400);
  });

  it("上限の件数までは受け取り、大きすぎる内容は読まずに断る", async () => {
    const { post } = setUp(signedIn);
    const longest = Array.from({ length: MAX_RECORDS }, (_, at) => ({
      kind: "position",
      item: "x".repeat(32),
      value: 20,
      at: NOW + at,
    }));
    expect((await post("/api/sync", body(longest))).status).toBe(200);
    expect((await post("/api/sync", " ".repeat(100 * 1024 + 1))).status).toBe(413);
  });

  it("ログインしていないか、ほかのサイトからなら断る", async () => {
    expect((await setUp(signedOut).post("/api/sync", body([]))).status).toBe(401);
    expect((await setUp(signedIn).post("/api/sync", body([]), {})).status).toBe(403);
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
describeRecordStoreContract("メモリ", async () => ({
  store: createMemoryRecordStore(),
  alice: "user-alice",
  bob: "user-bob",
}));
