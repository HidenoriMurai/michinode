import { randomBytes } from "node:crypto";
import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: "node",
          environment: "node",
          include: ["tests/api/**/*.test.ts", "tests/config/**/*.test.ts"],
        },
      },
      {
        plugins: [
          cloudflareTest(async () => ({
            config: true,
            miniflare: {
              bindings: {
                LOGIN_KEY: randomBytes(32).toString("base64url"),
                TEST_MIGRATIONS: await readD1Migrations("migrations"),
              },
              // 外への通信は、すべて止める。
              outboundService: () => new Response("blocked", { status: 502 }),
            },
          })),
        ],
        test: {
          name: "workers",
          include: ["tests/worker/**/*.test.ts", "tests/api/**/*.test.ts"],
          setupFiles: ["tests/worker/setup.ts"],
        },
      },
    ],
  },
});
