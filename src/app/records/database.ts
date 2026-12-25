import { type DBSchema, type IDBPDatabase, openDB } from "idb";
import { keyOf, type LocalRecord, type LocalRecords } from "../../core/records";

/** 同期のために、端末が覚えておくもの */
export type SyncState = {
  /** 前回受け取った同期番号 */
  since: number;
  /** サーバーの時刻から、端末の時刻を引いた差 */
  clockGap: number;
  /** 記録を消した日時。消していなければ0 */
  resetAt: number;
  /** 消したことを、まだサーバーに伝えていない */
  resetUnsent: boolean;
};

export const FIRST_STATE: SyncState = { since: 0, clockGap: 0, resetAt: 0, resetUnsent: false };

/**
 * 端末が覚えておくものの置き場所。
 * 消した印は、消した日時ごとに1行に分ける。同じ行に置くと、消したことを知らないほかのタブが、
 * 古い印で上書きしてしまう。
 */
const SYNC = "sync";
const resetKey = ({ resetAt }: SyncState) => `reset ${resetAt}`;

interface Schema extends DBSchema {
  records: { key: string; value: LocalRecord };
  state: { key: string; value: Partial<SyncState> };
}

export type SavedBook = { records: LocalRecords; state: SyncState };

/** 端末の記録の保存先。IndexedDBを直接使うのは、ここだけにする。 */
export type RecordDatabase = {
  load(): Promise<SavedBook>;
  /**
   * `before` から `after` に変わった分だけを書く。
   * サーバーの返事を書くとき（`isReply`）は、ほかのタブが後から書いた記録を残す。
   */
  save(before: SavedBook, after: SavedBook, isReply: boolean): Promise<void>;
};

export function openRecordDatabase(): RecordDatabase {
  let opened: Promise<IDBPDatabase<Schema>> | undefined;
  const open = () => {
    opened ??= openDB<Schema>("michinode", 1, {
      upgrade(db) {
        db.createObjectStore("records");
        db.createObjectStore("state");
      },
    });
    return opened;
  };

  return {
    async load() {
      const transaction = (await open()).transaction(["records", "state"]);
      const [records, rows] = await Promise.all([
        transaction.objectStore("records").getAll(),
        transaction.objectStore("state").getAll(),
      ]);
      const state = rows.reduce<SyncState>(
        (merged, { since, clockGap, resetAt = 0, resetUnsent = false }) => ({
          since: since ?? merged.since,
          clockGap: clockGap ?? merged.clockGap,
          // 消した印は、いちばん新しいものだけを使う。
          ...(resetAt > merged.resetAt
            ? { resetAt, resetUnsent }
            : { resetAt: merged.resetAt, resetUnsent: merged.resetUnsent }),
        }),
        FIRST_STATE,
      );
      // 消したことを知らないタブが書いた、古い記録は使わない。
      const kept = records.filter(({ at }) => at > state.resetAt);
      return { records: new Map(kept.map((record) => [keyOf(record), record])), state };
    },

    async save(before, after, isReply) {
      const transaction = (await open()).transaction(["records", "state"], "readwrite");
      const records = transaction.objectStore("records");
      const states = transaction.objectStore("state");
      // 自分の操作はいつも一番新しいので、比べずに書く。
      const stored = isReply ? await records.getAll() : [];
      const times = new Map(stored.map((record) => [keyOf(record), record.at]));
      // 送った記録は、サーバーが日時を前に直すことがある。このタブが知っている日時までは、上書きしてよい。
      const isLatest = ([key, { at }]: [string, LocalRecord]) =>
        (times.get(key) ?? 0) <= Math.max(at, before.records.get(key)?.at ?? 0);
      const removed = [...before.records].filter(([key]) => !after.records.has(key));
      const changed = [...after.records].filter(
        ([key, record]) => before.records.get(key) !== record,
      );
      const { since, clockGap, resetAt, resetUnsent } = after.state;
      const isResetChanged =
        resetAt !== before.state.resetAt || resetUnsent !== before.state.resetUnsent;
      const writes = [
        ...removed.filter(isLatest).map(([key]) => records.delete(key)),
        ...changed.filter(isLatest).map(([key, record]) => records.put(record, key)),
        states.put({ since, clockGap }, SYNC),
        // 前に直された印は、先の日時のまま残すと、一番新しいものとして読まれてしまう。
        ...(resetAt < before.state.resetAt ? [states.delete(resetKey(before.state))] : []),
        ...(isResetChanged ? [states.put({ resetAt, resetUnsent }, resetKey(after.state))] : []),
      ];
      // 操作のすぐ後に画面を閉じても残るよう、返事を待たずに確定を頼む。
      transaction.commit();
      await Promise.all([...writes, transaction.done]);
    },
  };
}
