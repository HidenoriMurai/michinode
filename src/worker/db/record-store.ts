import type { RecordStore } from "../../api/ports";
import type { StudyRecord } from "../../core/records";

/** 消した印の範囲。いまは学習の記録だけ */
const SCOPE = "study";

const NEXT_SEQ = "UPDATE users SET sync_seq = sync_seq + 1 WHERE id = ?1";

const RESET = `
INSERT INTO resets (user_id, scope, reset_at, seq)
SELECT ?1, '${SCOPE}', ?2, sync_seq FROM users WHERE id = ?1
ON CONFLICT (user_id, scope) DO UPDATE SET reset_at = excluded.reset_at, seq = excluded.seq
WHERE excluded.reset_at > resets.reset_at`;

const DELETE_OLD = "DELETE FROM records WHERE user_id = ?1 AND changed_at <= ?2";

/**
 * 日時の新しいものだけを書く。core の isNewer と同じ決まりを、SQLの条件で書いたもの。
 * 1つの文で全部を書けるよう、記録はJSONの一覧で渡す。
 */
const WRITE = `
INSERT INTO records (user_id, kind, item, value, changed_at, seq)
SELECT ?1, sent.value ->> 'kind', sent.value ->> 'item', sent.value -> 'value',
       sent.value ->> 'at', (SELECT sync_seq FROM users WHERE id = ?1)
FROM json_each(?2) AS sent
WHERE sent.value ->> 'at' > COALESCE(
  (SELECT reset_at FROM resets WHERE user_id = ?1 AND scope = '${SCOPE}'), 0)
ON CONFLICT (user_id, kind, item)
DO UPDATE SET value = excluded.value, changed_at = excluded.changed_at, seq = excluded.seq
WHERE excluded.changed_at > records.changed_at`;

/** 前回の後に変わった記録と、送られた記録の今の値 */
const READ = `
SELECT kind, item, value, changed_at FROM records
WHERE user_id = ?1 AND (
  seq > ?2
  OR (kind, item) IN (SELECT value ->> 'kind', value ->> 'item' FROM json_each(?3))
)`;

const READ_STATE = `
SELECT sync_seq AS seq,
  COALESCE((SELECT reset_at FROM resets WHERE user_id = ?1 AND scope = '${SCOPE}'), 0) AS reset_at
FROM users WHERE id = ?1`;

type RecordRow = { kind: string; item: string; value: string; changed_at: number };
type StateRow = { seq: number; reset_at: number };

/** 記録の保存先。D1を直接使うのは、このフォルダだけにする。 */
export function createD1RecordStore(db: D1Database): RecordStore {
  return {
    async sync(userId, { since, records, resetAt }) {
      const sent = JSON.stringify(records);
      // batch は1つのトランザクションになる。先に同期番号を押さえてから、書いて、読む。
      const writes = [
        ...(resetAt > 0 || records.length > 0 ? [db.prepare(NEXT_SEQ).bind(userId)] : []),
        ...(resetAt > 0
          ? [db.prepare(RESET).bind(userId, resetAt), db.prepare(DELETE_OLD).bind(userId, resetAt)]
          : []),
        ...(records.length > 0 ? [db.prepare(WRITE).bind(userId, sent)] : []),
      ];
      const results = await db.batch<unknown>([
        ...writes,
        db.prepare(READ_STATE).bind(userId),
        db.prepare(READ).bind(userId, since, sent),
      ]);

      const [state] = (results[writes.length]?.results ?? []) as StateRow[];
      if (!state) throw new Error("user is missing");
      const rows = (results[writes.length + 1]?.results ?? []) as RecordRow[];
      return {
        seq: state.seq,
        resetAt: state.reset_at,
        records: rows.map(
          ({ kind, item, value, changed_at }) =>
            ({ kind, item, value: JSON.parse(value), at: changed_at }) as StudyRecord,
        ),
      };
    },
  };
}
