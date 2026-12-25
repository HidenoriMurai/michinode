import { describe, expect, it } from "vitest";
import type { UserStore } from "../../src/api/ports";

/**
 * 利用者の保存先が守る約束。保存先を替えたときも、同じ検査を通す。
 * `create` は、毎回、空の保存先を返す。
 */
export function describeUserStoreContract(name: string, create: () => UserStore): void {
  describe(`利用者の保存先の約束：${name}`, () => {
    const alice = { provider: "test", subject: "alice" };

    it("初めての相手を登録し、番号を返す", async () => {
      const store = create();
      expect(await store.findOrCreate(alice, { id: "user-1", createdAt: 1 })).toBe("user-1");
    });

    it("2回目からは、最初の番号を返す", async () => {
      const store = create();
      await store.findOrCreate(alice, { id: "user-1", createdAt: 1 });
      expect(await store.findOrCreate(alice, { id: "user-2", createdAt: 2 })).toBe("user-1");
    });

    it("同時に呼ばれても、同じ番号を返す", async () => {
      const store = create();
      const ids = await Promise.all(
        ["user-1", "user-2", "user-3"].map((id) => store.findOrCreate(alice, { id, createdAt: 1 })),
      );
      expect(new Set(ids).size).toBe(1);
    });

    it("相手のIDが同じでも、ログイン方法が違えば別の利用者にする", async () => {
      const store = create();
      const first = await store.findOrCreate(alice, { id: "user-1", createdAt: 1 });
      const other = await store.findOrCreate(
        { ...alice, provider: "other" },
        { id: "user-2", createdAt: 1 },
      );
      expect(other).not.toBe(first);
    });
  });
}
