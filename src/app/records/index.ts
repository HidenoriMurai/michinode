import { useEffect, useMemo, useSyncExternalStore } from "react";
import { LESSONS } from "../../../content";
import { type Study, studyOf } from "../../core/records";
import { recordBook } from "./book";

const lessonIds = new Set(LESSONS.map(({ id }) => id));

/** 学習の記録。`null` は、端末から読んでいる途中 */
export function useStudy(): Study | null {
  const { ready, records } = useSyncExternalStore(recordBook.subscribe, recordBook.get);
  return useMemo(
    () => (ready ? studyOf(records, (lesson) => lessonIds.has(lesson)) : null),
    [ready, records],
  );
}

/** 記録の保存の状態 */
export type Saving = "saved" | "waiting" | "failed";

export function useSaving(): Saving {
  const { failed } = useSyncExternalStore(recordBook.subscribe, recordBook.get);
  if (failed) return "failed";
  return recordBook.hasUnsent() ? "waiting" : "saved";
}

/**
 * 今のコマを残す。前の話を見直している間は `isReview` を付け、「続きから」は元の話のままにする。
 */
export function savePosition(lesson: string, frame: number, isReview: boolean): void {
  recordBook.write([
    { kind: "position", item: lesson, value: frame },
    ...(isReview ? [] : [{ kind: "last", item: "last", value: { lesson, frame } } as const]),
  ]);
}

/** 読み終えたことを残す。 */
export function saveRead(lesson: string): void {
  recordBook.write([{ kind: "read", item: lesson, value: null }]);
}

export function saveMoya(lesson: string, on: boolean): void {
  recordBook.write([{ kind: "moya", item: lesson, value: on }]);
}

export const clearRecords = recordBook.clear;

/** 端末の記録を読み、同期のきっかけを待つ。きっかけは、ログインできたとき、前面に戻ったとき、つながったとき、閉じるとき。 */
export function useRecordSync(isSignedIn: boolean): void {
  useEffect(() => {
    recordBook.setSignedIn(isSignedIn);
  }, [isSignedIn]);

  useEffect(() => {
    void recordBook.load();
    const sync = () => void recordBook.sync();
    // 閉じるときは「見えなくなった」で届く。このときは、送るものがあるときだけ送る。
    const onVisibility = () => {
      if (document.visibilityState === "visible" || recordBook.hasUnsent()) sync();
    };
    window.addEventListener("online", sync);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("online", sync);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);
}
