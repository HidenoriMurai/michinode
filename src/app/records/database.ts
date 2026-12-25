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

interface Schema extends DBSchema {
  records: { key: string; value: LocalRecord };
  state: { key: "sync"; value: SyncState };
}

export type SavedBook = { records: LocalRecords; state: SyncState };

/** 端末の記録の保存先。IndexedDBを直接使うのは、ここだけにする。 */
export type RecordDatabase = {
  load(): Promise<SavedBook>;
  /** `before` から `after` に変わった分だけを書く。 */
  save(before: SavedBook, after: SavedBook): Promise<void>;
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
      const [records, state] = await Promise.all([
        transaction.objectStore("records").getAll(),
        transaction.objectStore("state").get("sync"),
      ]);
      return {
        records: new Map(records.map((record) => [keyOf(record), record])),
        state: { ...FIRST_STATE, ...state },
      };
    },

    async save(before, after) {
      const transaction = (await open()).transaction(["records", "state"], "readwrite");
      const records = transaction.objectStore("records");
      const removed = [...before.records.keys()].filter((key) => !after.records.has(key));
      const changed = [...after.records].filter(
        ([key, record]) => before.records.get(key) !== record,
      );
      const writes = [
        ...removed.map((key) => records.delete(key)),
        ...changed.map(([key, record]) => records.put(record, key)),
        transaction.objectStore("state").put(after.state, "sync"),
      ];
      // 操作のすぐ後に画面を閉じても残るよう、返事を待たずに確定を頼む。
      transaction.commit();
      await Promise.all([...writes, transaction.done]);
    },
  };
}
