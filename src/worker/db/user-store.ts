import type { UserStore } from "../../api/ports";

const FIND = "SELECT user_id FROM identities WHERE provider = ? AND subject = ?";

/** 利用者の登録と検索。D1を直接使うのは、このフォルダだけにする。 */
export function createD1UserStore(db: D1Database): UserStore {
  return {
    async findOrCreate({ provider, subject }, newUser) {
      const found = await db.prepare(FIND).bind(provider, subject).first<{ user_id: string }>();
      if (found) return found.user_id;

      // batch は1つのトランザクションになる。先に別の通信が登録していたら、何も足さない。
      await db.batch([
        db
          .prepare(
            `INSERT INTO users (id, created_at)
             SELECT ?, ? WHERE NOT EXISTS (SELECT 1 FROM identities WHERE provider = ? AND subject = ?)`,
          )
          .bind(newUser.id, newUser.createdAt, provider, subject),
        db
          .prepare(
            `INSERT INTO identities (provider, subject, user_id)
             SELECT ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM identities WHERE provider = ? AND subject = ?)`,
          )
          .bind(provider, subject, newUser.id, provider, subject),
      ]);

      const created = await db.prepare(FIND).bind(provider, subject).first<{ user_id: string }>();
      if (!created) throw new Error("user was not created");
      return created.user_id;
    },
  };
}
