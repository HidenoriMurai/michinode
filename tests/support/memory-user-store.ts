import type { Identity, UserStore } from "../../src/api/ports";

/** データベースを使わない保存先。APIの検査で使う。 */
export function createMemoryUserStore(): UserStore & { count: () => number } {
  const users = new Map<string, string>();
  const key = ({ provider, subject }: Identity) => JSON.stringify([provider, subject]);

  return {
    async findOrCreate(identity, newUser) {
      const found = users.get(key(identity));
      if (found) return found;
      users.set(key(identity), newUser.id);
      return newUser.id;
    },
    count: () => users.size,
  };
}
