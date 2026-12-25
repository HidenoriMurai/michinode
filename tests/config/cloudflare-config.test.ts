import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { findCloudflareIds } from "./find-ids";

describe("公開しない値", () => {
  it.each(["cloudflare.config.ts", "vite.config.ts", "package.json"])(
    "%s に、D1やアカウントのIDを書いていない",
    (file) => {
      expect(findCloudflareIds(readFileSync(file, "utf8"))).toEqual([]);
    },
  );

  it("D1とアカウントのIDを見つけられる", () => {
    const d1 = "3f2b8c1e-5a47-4d09-9b6e-0c1d2e3f4a5b";
    const account = "0123456789abcdef".repeat(2);
    expect(findCloudflareIds(`id: "${d1}", accountId: "${account}"`)).toEqual([d1, account]);
    expect(findCloudflareIds(d1.toUpperCase())).toHaveLength(1);
  });
});
