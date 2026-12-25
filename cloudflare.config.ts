import { bindings, defineConfig } from "cf/config";
import { loadEnv } from "vite";

/** 手元だけで使うD1の、仮のID。実際のデータベースには結び付かない。 */
const LOCAL_D1_ID = "00000000-0000-4000-8000-000000000000";

/**
 * Cloudflareで動かすための設定。
 * 公開するリポジトリなので、D1やアカウントのIDは書かない（docs/architecture.md の8章）。
 */
export default defineConfig(({ mode }) => {
  const isLocal = mode === "development" || mode === "e2e";
  const isStaging = mode === "staging";
  const name = isStaging ? "michinode-staging" : "michinode";

  // 公開用のIDは、Git管理外の .env.<モード>.local から読む。
  const ids = isLocal
    ? { MICHINODE_D1_ID: LOCAL_D1_ID }
    : loadEnv(mode ?? "", import.meta.dirname, "MICHINODE_");
  const { MICHINODE_ACCOUNT_ID: accountId, MICHINODE_D1_ID: d1Id } = ids;
  if (isStaging && !(accountId && d1Id)) {
    throw new Error(
      ".env.staging.local に MICHINODE_ACCOUNT_ID と MICHINODE_D1_ID を書いてください",
    );
  }

  return {
    // 同じログインで使えるほかのアカウントへ、まちがって公開しないようにする。
    ...(accountId && { accountId }),
    worker: {
      name,
      // 仮の利用者で動く入口を使うのは、手元の開発だけ。
      entrypoint: mode === "development" ? "./src/worker/dev.ts" : "./src/worker/index.ts",
      compatibilityDate: "2026-12-17",
      assets: {
        notFoundHandling: "single-page-application",
        // 画面を移る通信でも、APIのアドレスはWorkerが受け取る。
        runWorkerFirst: ["/api/*"],
      },
      env: {
        DB: bindings.d1({ name, ...(d1Id && { id: d1Id }) }),
        LOGIN_KEY: bindings.secret(),
      },
      // 版ごとのURLは本番のデータにつながるため、作らない。
      previewUrls: false,
      // 通信のヘッダーを自動で残す記録は、IPアドレスが残るため切る。
      observability: { enabled: true, logs: { enabled: true, invocationLogs: false } },
    },
  };
});
