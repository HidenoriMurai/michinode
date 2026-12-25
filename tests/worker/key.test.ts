import { env } from "cloudflare:workers";
import { decodeJwt, SignJWT } from "jose";
import { afterEach, describe, expect, it, vi } from "vitest";
import worker from "../../src/worker/index";

// 公開用の入口を、鍵の確認からD1まで通して確かめる。

const SITE = "https://michinode.example.test";
const OTHER_KEY = "A".repeat(43);
const DAY = 24 * 60 * 60 * 1000;

type Options = { cookie?: string | undefined; site?: string; loginKey?: string | undefined };

/** 公開用の入口に送る。`loginKey` で、サーバー側の鍵を差し替えられる。 */
function send(path: string, init: RequestInit, options: Options = {}) {
  const headers = new Headers({ "X-Requested-With": "XMLHttpRequest" });
  if (options.cookie) headers.set("Cookie", options.cookie);
  const request = new Request(`${options.site ?? SITE}${path}`, { ...init, headers });
  const settings = "loginKey" in options ? { LOGIN_KEY: options.loginKey } : {};
  return worker.fetch(
    request as Parameters<typeof worker.fetch>[0],
    { ...env, ...settings } as Env,
  );
}

const openSession = (cookie?: string, options: Options = {}) =>
  send("/api/session", {}, { ...options, cookie });
const signIn = (key: unknown, options: Options = {}) =>
  send("/api/login", { method: "POST", body: JSON.stringify({ key }) }, options);

/** ブラウザが次に送り返す形にする。 */
function cookieOf(response: Response): string {
  return response.headers.get("Set-Cookie")?.split(";")[0] ?? "";
}

async function countRows(): Promise<number> {
  const row = await env.DB.prepare(
    "SELECT (SELECT count(*) FROM users) + (SELECT count(*) FROM identities) AS n",
  ).first<{ n: number }>();
  return row?.n ?? -1;
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("正しい鍵", () => {
  it("ログインが続き、開き直しても利用者は1人のまま", async () => {
    const response = await signIn(env.LOGIN_KEY);
    expect(response.status).toBe(200);
    const cookie = cookieOf(response);
    expect((await openSession(cookie)).status).toBe(200);
    expect((await openSession(cookie)).status).toBe(200);
    expect(await countRows()).toBe(2); // users と identities に1行ずつ
  });

  it("別の端末でログインしても、同じ利用者になる", async () => {
    await openSession(cookieOf(await signIn(env.LOGIN_KEY)));
    await openSession(cookieOf(await signIn(env.LOGIN_KEY)));
    expect(await countRows()).toBe(2);
  });

  it("画面のプログラムから読めず、ほかのサイトから送られないCookieにする", async () => {
    const header = (await signIn(env.LOGIN_KEY)).headers.get("Set-Cookie");
    expect(header).toMatch(/^__Host-session=/);
    for (const rule of ["HttpOnly", "Secure", "SameSite=Strict", "Path=/", "Max-Age=2592000"]) {
      expect(header).toContain(rule);
    }
  });

  it("鍵そのものを、返事に入れない", async () => {
    const response = await signIn(env.LOGIN_KEY);
    const everything = JSON.stringify([...response.headers]) + (await response.text());
    expect(everything).not.toContain(env.LOGIN_KEY);
    const token = cookieOf(response).split("=")[1] ?? "";
    expect(JSON.stringify(decodeJwt(token))).not.toContain(env.LOGIN_KEY);
  });

  it("使い続ければ延び、30日間使わなければ切れる", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const start = Date.now();
    const first = cookieOf(await signIn(env.LOGIN_KEY));

    vi.setSystemTime(start + 29 * DAY);
    const reopened = await openSession(first);
    expect(reopened.status).toBe(200);
    const extended = cookieOf(reopened);

    vi.setSystemTime(start + 31 * DAY);
    expect((await openSession(first)).status).toBe(401);
    expect((await openSession(extended)).status).toBe(200);
  });
});

describe("確かめられない通信は断り、D1に何も書かない", () => {
  it.each<[string, unknown]>([
    ["違う鍵", OTHER_KEY],
    ["空の鍵", ""],
    ["文字ではない", { $ne: null }],
    ["長すぎる", "A".repeat(201)],
  ])("ログイン：%s", async (_, key) => {
    const response = await signIn(key);
    expect(response.status).toBe(401);
    expect(response.headers.get("Set-Cookie")).toBeNull();
    expect(await countRows()).toBe(0);
  });

  it("ログイン：1文字だけ違う、途中まで合っている", async () => {
    const last = env.LOGIN_KEY.endsWith("A") ? "B" : "A";
    expect((await signIn(env.LOGIN_KEY.slice(0, -1) + last)).status).toBe(401);
    expect((await signIn(env.LOGIN_KEY.slice(0, -1))).status).toBe(401);
  });

  it("ログイン：大きすぎる内容は、読まずに断る", async () => {
    expect((await signIn("A".repeat(5_000))).status).toBe(413);
  });

  it("ログイン証がない、壊れている、書き換えられている", async () => {
    const cookie = cookieOf(await signIn(env.LOGIN_KEY));
    const [header, , signature] = cookie.split("=")[1]?.split(".") ?? [];
    const claims = btoa(JSON.stringify({ iss: "michinode", sub: "owner", exp: 9_999_999_999 }));
    const forged = `${header}.${claims.replace(/=+$/, "")}.${signature}`;
    for (const value of [undefined, "__Host-session=broken", `__Host-session=${forged}`]) {
      expect((await openSession(value)).status).toBe(401);
    }
    expect(await countRows()).toBe(0);
  });

  it("鍵をそのまま署名に使ったログイン証や、署名のないログイン証", async () => {
    const signed = await new SignJWT()
      .setProtectedHeader({ alg: "HS256" })
      .setIssuer("michinode")
      .setSubject("owner")
      .setExpirationTime("1h")
      .sign(new TextEncoder().encode(env.LOGIN_KEY));
    const none = `${btoa('{"alg":"none"}').replace(/=+$/, "")}.${signed.split(".")[1]}.`;
    for (const token of [signed, none]) {
      expect((await openSession(`__Host-session=${token}`)).status).toBe(401);
    }
    expect(await countRows()).toBe(0);
  });

  it("手元用の名前のCookieは、公開先では使えない", async () => {
    const local = cookieOf(await signIn(env.LOGIN_KEY, { site: "http://localhost:4173" }));
    expect(local).toMatch(/^session=/);
    expect((await openSession(local)).status).toBe(401);
  });

  it.each([
    ["ない", undefined],
    ["空", ""],
    ["短い", "short-key"],
  ])("サーバーの鍵の設定が%s", async (_, loginKey) => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const cookie = cookieOf(await signIn(env.LOGIN_KEY));
    expect((await signIn(loginKey ?? "", { loginKey })).status).toBe(401);
    expect((await openSession(cookie, { loginKey })).status).toBe(401);
    expect(await countRows()).toBe(0);
    expect(log).toHaveBeenCalledWith('{"event":"login_key_missing"}');
  });
});

it("鍵を作り直すと前のログインは無効になり、入れ直せば同じ利用者に戻る", async () => {
  const before = cookieOf(await signIn(env.LOGIN_KEY));
  await openSession(before);

  expect((await openSession(before, { loginKey: OTHER_KEY })).status).toBe(401);
  expect((await signIn(env.LOGIN_KEY, { loginKey: OTHER_KEY })).status).toBe(401);

  const after = cookieOf(await signIn(OTHER_KEY, { loginKey: OTHER_KEY }));
  expect((await openSession(after, { loginKey: OTHER_KEY })).status).toBe(200);
  expect(await countRows()).toBe(2);
});
