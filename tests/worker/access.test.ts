import { env } from "cloudflare:workers";
import { importJWK, SignJWT } from "jose";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createAccessAuthenticate } from "../../src/worker/auth/access";
import { authenticateLocally } from "../../src/worker/auth/local";
import worker from "../../src/worker/index";

// 公開用の入口を、Accessの署名の確認からD1まで通して確かめる。
// Accessの公開鍵は、vitest.config.ts が検査用の鍵で返す。

type TokenOptions = {
  issuer?: string;
  audience?: string;
  subject?: string;
  expiresAt?: number;
  key?: string;
};

const NOW = Math.floor(Date.now() / 1000);

async function createToken(options: TokenOptions = {}): Promise<string> {
  const jwk = JSON.parse(options.key ?? env.TEST_PRIVATE_KEY);
  return new SignJWT({ email: "someone@example.test" })
    .setProtectedHeader({ alg: "RS256", kid: jwk.kid })
    .setIssuer(options.issuer ?? env.ACCESS_TEAM_DOMAIN)
    .setAudience(options.audience ?? env.ACCESS_AUD)
    .setSubject(options.subject ?? "access-user")
    .setIssuedAt(NOW - 60)
    .setExpirationTime(options.expiresAt ?? NOW + 600)
    .sign(await importJWK(jwk, "RS256"));
}

function sessionRequest(token?: string): Request {
  const headers = new Headers({ "X-Requested-With": "XMLHttpRequest" });
  if (token) headers.set("Cf-Access-Jwt-Assertion", token);
  return new Request("https://michinode.example.test/api/session", { headers });
}

/** 公開用の入口に送る。`settings` で設定値を差し替えられる。 */
function send(token?: string, settings: Record<string, string | undefined> = {}) {
  const request = sessionRequest(token) as Parameters<typeof worker.fetch>[0];
  return worker.fetch(request, { ...env, ...settings } as Env);
}

async function countRows(): Promise<number> {
  const row = await env.DB.prepare(
    "SELECT (SELECT count(*) FROM users) + (SELECT count(*) FROM identities) AS n",
  ).first<{ n: number }>();
  return row?.n ?? -1;
}

afterEach(() => vi.restoreAllMocks());

describe("Accessを通った通信", () => {
  it("利用者を1人登録し、開き直しても増やさない", async () => {
    const token = await createToken();
    expect((await send(token)).status).toBe(200);
    expect((await send(token)).status).toBe(200);
    expect(await countRows()).toBe(2); // users と identities に1行ずつ
  });

  it("メールアドレスを保存しない", async () => {
    await send(await createToken());
    const users = await env.DB.prepare("SELECT * FROM users").all();
    const identities = await env.DB.prepare("SELECT * FROM identities").all();
    expect(JSON.stringify([users.results, identities.results])).not.toContain("example.test");
  });
});

describe("確かめられない通信は断り、D1に何も書かない", () => {
  it.each<[string, () => Promise<string | undefined>]>([
    ["署名がない", async () => undefined],
    ["形が壊れている", async () => "not-a-token"],
    ["別の鍵で署名した", () => createToken({ key: env.TEST_OTHER_PRIVATE_KEY })],
    ["期限が切れた", () => createToken({ expiresAt: NOW - 1 })],
    ["宛先が違う", () => createToken({ audience: "another-app" })],
    ["発行元が違う", () => createToken({ issuer: "https://another.cloudflareaccess.com" })],
    ["相手のIDが空", () => createToken({ subject: "" })],
  ])("%s", async (_, token) => {
    const response = await send(await token());
    expect(response.status).toBe(401);
    expect(await countRows()).toBe(0);
  });

  it("署名の方式をなしにした", async () => {
    const encode = (value: unknown) =>
      btoa(JSON.stringify(value)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    const claims = { iss: env.ACCESS_TEAM_DOMAIN, aud: env.ACCESS_AUD, sub: "x", exp: NOW + 600 };
    const token = `${encode({ alg: "none" })}.${encode(claims)}.`;
    expect((await send(token)).status).toBe(401);
    expect(await countRows()).toBe(0);
  });

  it.each([
    ["チーム名がない", { ACCESS_TEAM_DOMAIN: undefined }],
    ["宛先がない", { ACCESS_AUD: undefined }],
    ["宛先が空", { ACCESS_AUD: "" }],
    ["Access以外のアドレスになっている", { ACCESS_TEAM_DOMAIN: "https://example.test" }],
  ])("設定の不足：%s", async (_, missing) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const response = await send(await createToken(), missing);
    expect(response.status).toBe(401);
    expect(await countRows()).toBe(0);
  });
});

it("Accessの公開鍵を取れないときは、ログインしていない扱いにせず失敗を知らせる", async () => {
  const authenticate = createAccessAuthenticate(
    { teamDomain: env.ACCESS_TEAM_DOMAIN, audience: env.ACCESS_AUD },
    () => async () => {
      throw new TypeError("network failure");
    },
  );
  await expect(authenticate(sessionRequest(await createToken()))).rejects.toThrow(TypeError);
});

describe("手元用の仮の利用者", () => {
  it.each(["http://localhost:5173/", "http://127.0.0.1:5173/"])("%s では通す", async (url) => {
    expect(await authenticateLocally(new Request(url))).not.toBeNull();
  });

  it.each([
    "https://michinode.example.test/",
    "https://localhost.example.test/",
    "http://192.168.1.10:5173/",
  ])("%s では断る", async (url) => {
    expect(await authenticateLocally(new Request(url))).toBeNull();
  });
});
