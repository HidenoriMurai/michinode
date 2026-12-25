import { cloudflare } from "@cloudflare/vite-plugin";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    // 画面の検査では、開発で使うD1と混ざらないよう、別の置き場所を使う。
    cloudflare({ persistState: mode === "e2e" ? { path: ".cloudflare/e2e-state" } : true }),
    VitePWA({
      // 新しい版は待たせておき、アプリを開き直したときに替える。
      registerType: "prompt",
      injectRegister: false,
      // Accessの後ろでも読めるよう、ログインの情報を付けて読み込む。
      useCredentials: true,
      manifest: {
        name: "michinode",
        short_name: "michinode",
        description: "情報処理試験の用語と仕組みを、図を動かして学ぶ",
        lang: "ja",
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: "#f2f3f7",
        theme_color: "#f2f3f7",
        icons: [
          { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,webmanifest}"],
        navigateFallback: "/index.html",
        // APIとAccessのアドレスには、控えから答えない。
        navigateFallbackDenylist: [/^\/api\//, /^\/cdn-cgi\//],
      },
    }),
  ],
}));
