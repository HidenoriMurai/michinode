import type { Authenticate } from "../../api/ports";
import { isLocalHost } from "./local-host";

/**
 * 手元の開発だけで使う、仮の利用者。公開用の入口（index.ts）からは読み込まない。
 * まちがって公開されても通らないよう、手元のアドレス以外は断る。
 */
export const authenticateLocally: Authenticate = async (request) => {
  if (!isLocalHost(request.url)) return null;
  return { provider: "local-development", subject: "developer" };
};
