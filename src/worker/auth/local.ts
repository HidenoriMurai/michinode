import type { Authenticate } from "../../api/ports";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1"]);

/**
 * 手元の開発と検査だけで使う、仮の利用者。公開用の入口（index.ts）からは読み込まない。
 * まちがって公開されても通らないよう、手元のアドレス以外は断る。
 */
export const authenticateLocally: Authenticate = async (request) => {
  if (!LOCAL_HOSTS.has(new URL(request.url).hostname)) return null;
  return { provider: "local-development", subject: "developer" };
};
