import { createRemoteJWKSet, errors, type JWTVerifyGetKey, jwtVerify } from "jose";
import { z } from "zod";
import type { Authenticate } from "../../api/ports";

const settingsSchema = z.object({
  /** 例：https://チーム名.cloudflareaccess.com */
  teamDomain: z.string().regex(/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/),
  audience: z.string().min(1),
});

export type AccessSettings = { teamDomain?: string | undefined; audience?: string | undefined };

/** 署名や期限が合わないことを表す失敗。通信の失敗などは含めない。 */
const REJECTED = [
  errors.JOSEAlgNotAllowed,
  errors.JOSENotSupported,
  errors.JWKSNoMatchingKey,
  errors.JWSInvalid,
  errors.JWSSignatureVerificationFailed,
  errors.JWTClaimValidationFailed,
  errors.JWTExpired,
  errors.JWTInvalid,
];

const keySets = new Map<string, JWTVerifyGetKey>();

/** Accessの公開鍵。取りに行く回数を減らすため、チームごとに使い回す。 */
function accessKeys(teamDomain: string): JWTVerifyGetKey {
  let keys = keySets.get(teamDomain);
  if (!keys) {
    keys = createRemoteJWKSet(new URL("/cdn-cgi/access/certs", teamDomain));
    keySets.set(teamDomain, keys);
  }
  return keys;
}

/** Cloudflare Accessが付ける署名、発行元、宛先、期限を確かめる。 */
export function createAccessAuthenticate(
  settings: AccessSettings,
  getKeys: (teamDomain: string) => JWTVerifyGetKey = accessKeys,
): Authenticate {
  const parsed = settingsSchema.safeParse(settings);

  return async (request) => {
    if (!parsed.success) {
      console.error(JSON.stringify({ event: "access_settings_missing" }));
      return null;
    }
    const token = request.headers.get("Cf-Access-Jwt-Assertion");
    if (!token) return null;

    const { teamDomain, audience } = parsed.data;
    try {
      const { payload } = await jwtVerify(token, getKeys(teamDomain), {
        algorithms: ["RS256"],
        issuer: teamDomain,
        audience,
        requiredClaims: ["exp", "sub"],
      });
      // 人ではなくプログラム用のログインでは、subが空になる。
      return payload.sub ? { provider: "cloudflare-access", subject: payload.sub } : null;
    } catch (error) {
      if (REJECTED.some((kind) => error instanceof kind)) return null;
      throw error;
    }
  };
}
