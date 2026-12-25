import { parse, serialize } from "hono/utils/cookie";
import { errors, jwtVerify, SignJWT } from "jose";
import type { Authenticate, KeyLogin } from "../../api/ports";
import { isLocalHost } from "./local-host";

// 自分だけが使う間のログイン。長い鍵を端末ごとに1回入れ、署名付きのCookieでログインを続ける。
// 本格的に公開するときは作り直す。そのときはこのフォルダとログイン画面を直す。

const LIFETIME_SECONDS = 30 * 24 * 60 * 60;
const ISSUER = "michinode";
const OWNER = "owner";
/** 256ビットの乱数を base64url で書いた形。短い鍵は推測される恐れがあるので使わせない。 */
const KEY_FORMAT = /^[\w-]{43,}$/;

const encoder = new TextEncoder();

/** 署名に使う値を鍵から作る。鍵を作り直すと、前のログインはすべて無効になる。 */
async function deriveSigningKey(loginKey: string): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey("raw", encoder.encode(loginKey), "HKDF", false, [
    "deriveKey",
  ]);
  return crypto.subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt: new Uint8Array(), info: encoder.encode("session") },
    material,
    { name: "HMAC", hash: "SHA-256", length: 256 },
    false,
    ["sign", "verify"],
  );
}

/** かかる時間から鍵を推測されないよう、文字どうしではなく署名で比べる。 */
async function isSameKey(signingKey: CryptoKey, expected: string, actual: string) {
  const signature = await crypto.subtle.sign("HMAC", signingKey, encoder.encode(expected));
  return crypto.subtle.verify("HMAC", signingKey, signature, encoder.encode(actual));
}

export function createKeyAuth(
  loginKey: string | undefined,
  requestUrl: string,
): { authenticate: Authenticate; login: KeyLogin } {
  // 手元はhttpsではないので、https専用のCookieを使えない。
  const secure = !isLocalHost(requestUrl);
  const cookieName = secure ? "__Host-session" : "session";

  /** 使える鍵がなければ `null`。そのときは、すべて断る。 */
  function usableKey(): string | null {
    if (loginKey && KEY_FORMAT.test(loginKey)) return loginKey;
    console.error(JSON.stringify({ event: "login_key_missing" }));
    return null;
  }

  async function issueCookie(signingKey: CryptoKey): Promise<string> {
    const token = await new SignJWT()
      .setProtectedHeader({ alg: "HS256" })
      .setIssuer(ISSUER)
      .setSubject(OWNER)
      .setIssuedAt()
      .setExpirationTime(`${LIFETIME_SECONDS}s`)
      .sign(signingKey);
    return serialize(cookieName, token, {
      path: "/",
      httpOnly: true,
      secure,
      sameSite: "Strict",
      maxAge: LIFETIME_SECONDS,
    });
  }

  return {
    async authenticate(request) {
      const key = usableKey();
      const token = parse(request.headers.get("Cookie") ?? "", cookieName)[cookieName];
      if (!key || !token) return null;
      try {
        await jwtVerify(token, await deriveSigningKey(key), {
          algorithms: ["HS256"],
          issuer: ISSUER,
          subject: OWNER,
          requiredClaims: ["exp"],
        });
        return { provider: "key", subject: OWNER };
      } catch (error) {
        if (error instanceof errors.JOSEError) return null;
        throw error;
      }
    },
    login: {
      async signIn(input) {
        const key = usableKey();
        if (!key) return null;
        const signingKey = await deriveSigningKey(key);
        return (await isSameKey(signingKey, key, input)) ? issueCookie(signingKey) : null;
      },
      async renew() {
        const key = usableKey();
        return key ? issueCookie(await deriveSigningKey(key)) : null;
      },
    },
  };
}
