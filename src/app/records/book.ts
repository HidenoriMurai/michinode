import {
  applyResponse,
  keyOf,
  type LocalRecord,
  MAX_RECORDS,
  type StudyRecord,
  type SyncRequest,
  syncResponseSchema,
} from "../../core/records";
import { FIRST_STATE, openRecordDatabase, type RecordDatabase, type SavedBook } from "./database";

/** 操作してから、サーバーへ送るまでの間 */
const SYNC_DELAY = 3000;

export type Book = SavedBook & {
  /** 端末の記録を読み終えた */
  ready: boolean;
  /** 端末に保存できない。開いている間だけ、記録を持つ */
  failed: boolean;
};

type Entry = StudyRecord extends infer One
  ? One extends StudyRecord
    ? Omit<One, "at">
    : never
  : never;

/**
 * 端末の記録。操作はすぐに画面と端末へ反映し、通信は待たせない。
 * 同期は、つながったときに、まだ送っていないものをまとめて送る。
 */
export function createRecordBook(database: RecordDatabase) {
  let book: Book = { records: new Map(), state: FIRST_STATE, ready: false, failed: false };
  const listeners = new Set<() => void>();
  let saving = Promise.resolve();
  let syncing: Promise<void> | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let signedIn = false;

  function show(next: Book) {
    book = next;
    for (const listener of listeners) listener();
  }

  function change(next: Partial<SavedBook>, isReply = false) {
    const before = book;
    const after = { ...before, ...next };
    show(after);
    if (before.failed) return;
    // 書く順番を守る。前の書き込みが終わってから、次を書く。
    saving = saving
      .then(() => database.save(before, after, isReply))
      .catch(() => show({ ...book, failed: true }));
  }

  const unsent = () => [...book.records.values()].filter((record) => record.unsent);
  const hasUnsent = () => book.state.resetUnsent || unsent().length > 0;

  function scheduleSync() {
    clearTimeout(timer);
    timer = setTimeout(() => void sync(), SYNC_DELAY);
  }

  async function exchange(): Promise<void> {
    const { state } = book;
    const sent = unsent().slice(0, MAX_RECORDS);
    const request: SyncRequest = {
      since: state.since,
      records: sent.map(({ unsent: _, ...record }) => record),
      resetAt: state.resetUnsent ? state.resetAt : 0,
    };
    const response = await fetch("/api/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Requested-With": "XMLHttpRequest" },
      body: JSON.stringify(request),
      // 画面を閉じるときも、最後まで送る。
      keepalive: true,
    });
    if (!response.ok) throw new Error(`sync failed: ${response.status}`);
    const answer = syncResponseSchema.parse(await response.json());

    // サーバーが古い状態に戻っていたら、端末の記録と、消した印を全部送り直す。
    const wentBack = answer.seq < request.since;
    // 消した日時は、サーバーに届いていれば、返ってきたほうに合わせる。先の日時は、サーバーが直している。
    // 届いていなければ端末の日時も使い、返事の中の、消す前の記録を戻さない。
    const isAccepted = state.resetUnsent && book.state.resetAt === state.resetAt;
    const isWaiting = !isAccepted && (book.state.resetUnsent || wentBack);
    const resetAt = Math.max(answer.resetAt, isWaiting ? book.state.resetAt : 0);
    const records = applyResponse(book.records, sent, { records: answer.records, resetAt });
    change(
      {
        records: wentBack
          ? new Map([...records].map(([key, record]) => [key, { ...record, unsent: true }]))
          : records,
        state: {
          since: wentBack ? 0 : answer.seq,
          clockGap: answer.now - Date.now(),
          resetAt,
          resetUnsent: resetAt > answer.resetAt,
        },
      },
      true,
    );
  }

  /** 送って、受け取る。同時には1つだけ動かす。送れなければ、次のきっかけまで待つ。 */
  function sync(): Promise<void> {
    clearTimeout(timer);
    if (!signedIn || !book.ready || !navigator.onLine) return Promise.resolve();
    syncing ??= exchange()
      .then(
        () => {
          if (hasUnsent()) scheduleSync();
        },
        () => {},
      )
      .finally(() => {
        syncing = undefined;
      });
    return syncing;
  }

  /** 記録に付ける日時。サーバーの時刻に合わせ、今ある記録や消した印より必ず後にする。 */
  function nextTime(): number {
    const { records, state } = book;
    const latest = Math.max(state.resetAt, ...[...records.values()].map(({ at }) => at));
    return Math.max(Date.now() + state.clockGap, latest + 1);
  }

  function write(entries: readonly Entry[]) {
    const { records } = book;
    const at = nextTime();
    const next = new Map(records);
    for (const entry of entries) {
      next.set(keyOf(entry), { ...entry, at, unsent: true } as LocalRecord);
    }
    change({ records: next });
    scheduleSync();
  }

  return {
    get: () => book,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    /** 端末の記録を読む。読めなくても、開いている間の記録は使える。 */
    async load() {
      if (book.ready) return;
      try {
        show({ ...book, ...(await database.load()), ready: true });
      } catch {
        show({ ...book, ready: true, failed: true });
      }
      void sync();
    },

    write,

    /** 記録を全部消す。消した日時を残し、別の端末の古い記録が戻らないようにする。 */
    clear() {
      const resetAt = nextTime();
      change({ records: new Map(), state: { ...book.state, resetAt, resetUnsent: true } });
      void sync();
    },

    hasUnsent,
    sync,

    setSignedIn(next: boolean) {
      signedIn = next;
      if (next) void sync();
    },
  };
}

export const recordBook = createRecordBook(openRecordDatabase());
