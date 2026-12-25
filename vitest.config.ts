import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-plugin";
import { exportJWK, generateKeyPair } from "jose";
import { defineConfig } from "vitest/config";

const TEAM_DOMAIN = "https://michinode-test.cloudflareaccess.com";

/** Accessの代わりに署名する、検査のたびに作る鍵 */
async function createSigningKey(kid: string) {
  const { privateKey, publicKey } = await generateKeyPair("RS256", { extractable: true });
  return {
    privateJwk: JSON.stringify({ ...(await exportJWK(privateKey)), kid }),
    publicJwk: { ...(await exportJWK(publicKey)), kid, alg: "RS256", use: "sig" },
  };
}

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
          cloudflareTest(async () => {
            const accessKey = await createSigningKey("access");
            // 番号は同じで中身が違う鍵。番号だけを見て通さないことを確かめる。
            const otherKey = await createSigningKey("access");
            return {
              config: true,
              miniflare: {
                bindings: {
                  ACCESS_TEAM_DOMAIN: TEAM_DOMAIN,
                  ACCESS_AUD: "michinode-test-audience",
                  TEST_MIGRATIONS: await readD1Migrations("migrations"),
                  TEST_PRIVATE_KEY: accessKey.privateJwk,
                  TEST_OTHER_PRIVATE_KEY: otherKey.privateJwk,
                },
                // 外への通信は、Accessの公開鍵だけに答え、ほかは止める。
                outboundService: (request: { url: string }) =>
                  request.url === `${TEAM_DOMAIN}/cdn-cgi/access/certs`
                    ? Response.json({ keys: [accessKey.publicJwk] })
                    : new Response("blocked", { status: 502 }),
              },
            };
          }),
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
