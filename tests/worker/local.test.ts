import { describe, expect, it } from "vitest";
import { authenticateLocally } from "../../src/worker/auth/local";

describe("手元用の仮の利用者", () => {
  it.each(["http://localhost:5173/", "http://127.0.0.1:5173/"])("%s では通す", async (url) => {
    expect(await authenticateLocally(new Request(url))).not.toBeNull();
  });

  it.each([
    "https://michinode.example.test/",
    "https://localhost.example.test/",
    "http://192.168.1.10:5173/",
  ])("%s では断る", async (url) => {
    expect(await authenticateLocally(new Request(url))).toBeNull();
  });
});
