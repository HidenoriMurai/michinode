import type { RecordStore } from "../../src/api/ports";
import { isNewer, keyOf, type StudyRecord } from "../../src/core/records";

type Saved = { seq: number; resetAt: number; records: Map<string, StudyRecord & { seq: number }> };

/** データベースを使わない保存先。APIの検査で使う。 */
export function createMemoryRecordStore(): RecordStore {
  const users = new Map<string, Saved>();

  return {
    async sync(userId, { since, records, resetAt }) {
      const saved = users.get(userId) ?? { seq: 0, resetAt: 0, records: new Map() };
      users.set(userId, saved);
      if (records.length > 0 || resetAt > 0) saved.seq += 1;

      saved.resetAt = Math.max(saved.resetAt, resetAt);
      for (const [key, { at }] of saved.records) {
        if (at <= saved.resetAt) saved.records.delete(key);
      }
      for (const record of records) {
        const key = keyOf(record);
        if (record.at > saved.resetAt && isNewer(record, saved.records.get(key))) {
          saved.records.set(key, { ...record, seq: saved.seq });
        }
      }

      const sent = new Set(records.map(keyOf));
      return {
        seq: saved.seq,
        resetAt: saved.resetAt,
        records: [...saved.records]
          .filter(([key, { seq }]) => seq > since || sent.has(key))
          .map(([, { seq: _, ...record }]) => record as StudyRecord),
      };
    },
  };
}
