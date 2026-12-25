import { randomBytes } from "node:crypto";
import { defineConfig, devices } from "@playwright/test";

const PORT = 4173;
// 検査のたびに作る鍵。検査を動かす別のプロセスにも、同じ値が渡る。
process.env.LOGIN_KEY ??= randomBytes(32).toString("base64url");

export default defineConfig({
  testDir: "tests/e2e",
  forbidOnly: true,
  // ファイルの中の検査も同時に動かす。パソコンに負担をかけすぎないよう、4つまでにする。
  fullyParallel: true,
  workers: 4,
  reporter: "list",
  use: { baseURL: `http://localhost:${PORT}` },
  projects: [
    { name: "PC（Chromium）", use: { ...devices["Desktop Chrome"] } },
    { name: "iPhone（WebKit）", use: { ...devices["iPhone 15"] } },
  ],
  webServer: {
    // 公開用と同じ入口で組み立て、検査用の鍵とD1で動かす。
    command: `pnpm db:e2e && vite build --mode e2e && vite preview --mode e2e --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
  },
});
