import { bindings, defineConfig } from "cf/config";

/** 手元だけで使うD1の、仮のID。実際のデータベースには結び付かない。 */
const LOCAL_D1_ID = "00000000-0000-4000-8000-000000000000";

/**
 * Cloudflareで動かすための設定。
 * 公開するリポジトリなので、D1やアカウントのIDは書かない（docs/architecture.md の8章）。
 */
export default defineConfig(({ mode }) => {
  // 仮の利用者で動く入口を使うのは、手元の開発と画面の検査だけ。
  const isLocal = mode === "development" || mode === "e2e";

  return {
    worker: {
      name: "michinode",
      entrypoint: isLocal ? "./src/worker/dev.ts" : "./src/worker/index.ts",
      compatibilityDate: "2026-12-17",
      assets: {
        notFoundHandling: "single-page-application",
        // 画面を移る通信でも、APIのアドレスはWorkerが受け取る。
        runWorkerFirst: ["/api/*"],
      },
      env: {
        // 公開用のIDの渡し方は、確認用の環境を作るときに決める。ここには書かない。
        DB: bindings.d1({ name: "michinode", ...(isLocal && { id: LOCAL_D1_ID }) }),
        ACCESS_TEAM_DOMAIN: bindings.secret(),
        ACCESS_AUD: bindings.secret(),
      },
      // 版ごとのURLは本番のデータにつながるため、作らない。
      previewUrls: false,
      // 通信のヘッダーを自動で残す記録は、IPアドレスが残るため切る。
      observability: { enabled: true, logs: { enabled: true, invocationLogs: false } },
    },
  };
});
