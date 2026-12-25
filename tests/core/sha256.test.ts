import { describe, expect, it } from "vitest";
import { sha256 } from "../../src/core/sha256";

describe("SHA-256", () => {
  // 期待値は、決まり（FIPS 180-4）の例と、Node.jsのcryptoで計算した値
  it.each([
    ["abc", "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"],
    ["", "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"],
    ["注文は3個です", "8d37002eaad3720714932fde0071648fa6734788fab6deb4259cd5202ed91652"],
    ["帽子😀", "9a24b11ce393fabb4438b68f1a567e966ae2838da4ebad7ba139ffa27865ce7b"],
    ["\ud800", "83d544ccc223c057d2bf80d3f2a32982c32c3c0db8e2674820da5064783fb097"],
    ["a".repeat(55), "9f4390f8d30c2dd92ec9f095b65e2b9ae9b0a925a5258e241c9f1e910f734318"],
    ["a".repeat(56), "b35439a4ac6f0948b6d6f9e3c6af0f5f590ce20f1bde7090ef7970686ec6738a"],
    ["あ".repeat(100), "74584a8c919bd13cd6d40144abf2e7e3947dc4c30f8a4df917dcb691e5b89833"],
  ])("%j の値が合う", (text, expected) => {
    expect(sha256(text)).toBe(expected);
  });
});
