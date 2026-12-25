import { z } from "zod";

/**
 * 学習の記録。1項目ごとに、変えた日時（世界標準時のミリ秒）を持つ。
 * 端末とサーバーは、項目ごとに日時の新しいほうを残す。
 */

const lessonIdSchema = z.string().regex(/^[a-z0-9-]{1,32}$/);
const frameSchema = z.int().min(0).max(20);
const timeSchema = z.int().min(0);

const recordSchema = z.discriminatedUnion("kind", [
  /** 読んだ話。日時は、最後に読み終えた日時 */
  z.object({ kind: z.literal("read"), item: lessonIdSchema, value: z.null(), at: timeSchema }),
  /** 話ごとの、途中のコマ */
  z.object({
    kind: z.literal("position"),
    item: lessonIdSchema,
    value: frameSchema,
    at: timeSchema,
  }),
  /** 最後に読んでいた話とコマ。前の話を見直している間は、元の話のまま */
  z.object({
    kind: z.literal("last"),
    item: z.literal("last"),
    value: z.object({ lesson: lessonIdSchema, frame: frameSchema }),
    at: timeSchema,
  }),
  /** 「まだモヤモヤする」のしるし */
  z.object({ kind: z.literal("moya"), item: lessonIdSchema, value: z.boolean(), at: timeSchema }),
]);

export type StudyRecord = z.infer<typeof recordSchema>;

/** 1回に送れる記録の数。全部の話の記録を1回で送っても、余る大きさにする。 */
export const MAX_RECORDS = 500;

export const syncRequestSchema = z.object({
  /** 前回受け取った同期番号。初めてなら0 */
  since: timeSchema,
  records: z.array(recordSchema).max(MAX_RECORDS),
  /** 記録を消した日時。消していなければ0 */
  resetAt: timeSchema,
});
export type SyncRequest = z.infer<typeof syncRequestSchema>;

export const syncResponseSchema = z.object({
  /** 今の同期番号 */
  seq: timeSchema,
  /** サーバーの今の時刻 */
  now: timeSchema,
  /** 前回の後に変わった記録と、送られた記録の今の値 */
  records: z.array(recordSchema),
  resetAt: timeSchema,
});
export type SyncResponse = z.infer<typeof syncResponseSchema>;

type RecordKey = Pick<StudyRecord, "kind" | "item">;

/** 種類と項目の組で、記録は1つに決まる。 */
export const keyOf = ({ kind, item }: RecordKey): string => `${kind}:${item}`;

/** 届いた記録を使うかどうか。同じ日時なら、今あるほうを残す。 */
export function isNewer(next: { at: number }, current: { at: number } | undefined): boolean {
  return current === undefined || next.at > current.at;
}

const MAX_AHEAD = 5 * 60 * 1000;

/**
 * 5分以上先の日時が届いたら、先の日時をサーバーの今に直す。未来の日時が、後の記録に勝ち続けるのを防ぐ。
 * 読み終えた後に読み返したか、消した後に読んだかは、日時の前後で決まる。直しても、前後は1つも変えない。
 */
export function fixTimes(
  { records, resetAt }: Pick<SyncRequest, "records" | "resetAt">,
  now: number,
): Pick<SyncRequest, "records" | "resetAt"> {
  const kept = records.filter(({ at }) => at > resetAt);
  const times = [...new Set([resetAt, ...kept.map(({ at }) => at)])].sort((a, b) => b - a);
  if (Math.max(...times) < now + MAX_AHEAD) return { records: kept, resetAt };

  // 新しいほうから順に、1つ後の日時より必ず前になるように詰める。
  const fixed = new Map<number, number>();
  let limit = now;
  for (const at of times) {
    fixed.set(at, Math.min(at, limit));
    limit = Math.min(at, limit) - 1;
  }
  const fix = (at: number) => fixed.get(at) ?? at;
  return {
    records: kept.map((record) => ({ ...record, at: fix(record.at) })),
    resetAt: fix(resetAt),
  };
}

/** 端末に置く記録。`unsent` は、まだサーバーに届いていない印 */
export type LocalRecord = StudyRecord & { unsent: boolean };
export type LocalRecords = ReadonlyMap<string, LocalRecord>;

/**
 * サーバーの返事を、端末の記録に反映する。
 * 送った後に端末で変えた項目は、新しいほうを残す。
 */
export function applyResponse(
  local: LocalRecords,
  sent: readonly LocalRecord[],
  { records, resetAt }: Pick<SyncResponse, "records" | "resetAt">,
): LocalRecords {
  const next = new Map(local);
  // 送った項目は、サーバーが返した値に置き換える。返らなければ、受け取られなかったもの。
  for (const record of sent) {
    if (next.get(keyOf(record)) === record) next.delete(keyOf(record));
  }
  for (const record of records) {
    if (isNewer(record, next.get(keyOf(record))))
      next.set(keyOf(record), { ...record, unsent: false });
  }
  for (const [key, { at }] of next) if (at <= resetAt) next.delete(key);
  return next;
}

/** 画面で使う、記録のまとめ */
export type Study = {
  /** 話の記号と、最後に読み終えた日時 */
  read: ReadonlyMap<string, number>;
  positions: ReadonlyMap<string, { frame: number; at: number }>;
  /** モヤモヤする話。新しく付けた順 */
  moya: readonly string[];
  last: { lesson: string; frame: number; at: number } | null;
};

/** 記録を、画面で使う形にまとめる。教材にない話の記録は、消さずに見せない。 */
export function studyOf(records: LocalRecords, exists: (lesson: string) => boolean): Study {
  const read = new Map<string, number>();
  const positions = new Map<string, { frame: number; at: number }>();
  const moya: { item: string; at: number }[] = [];
  let last: Study["last"] = null;
  for (const record of records.values()) {
    const { item, at } = record;
    if (record.kind === "last") last = { ...record.value, at };
    else if (!exists(item)) continue;
    else if (record.kind === "read") read.set(item, at);
    else if (record.kind === "position") positions.set(item, { frame: record.value, at });
    else if (record.value) moya.push({ item, at });
  }
  return {
    read,
    positions,
    moya: moya.sort((a, b) => b.at - a.at).map(({ item }) => item),
    last,
  };
}

/** 最近読んだ話。新しい順 */
export function recentLessons({ read }: Study, count: number): string[] {
  return [...read]
    .sort(([, a], [, b]) => b - a)
    .slice(0, count)
    .map(([lesson]) => lesson);
}

type LessonSize = { id: string; frames: readonly unknown[] };

/**
 * その話を開いたときの、最初のコマ。途中なら続きから、読み終えた後なら最初から。
 * 教材のコマが減っていたら、最後のコマに合わせる。
 */
export function startFrame({ read, positions }: Study, { id, frames }: LessonSize): number {
  const position = positions.get(id);
  if (!position || (read.get(id) ?? -1) >= position.at) return 0;
  return Math.min(position.frame, frames.length - 1);
}

export type Continue<Lesson> =
  /** 初めて使う */
  | { kind: "first"; lesson: Lesson }
  /** 話の途中か、読み終えた話の次 */
  | { kind: "resume"; lesson: Lesson }
  /** 最後の話まで読み終えた */
  | { kind: "finished" };

/** 「続きから」に出すもの。`lessons` は目次の順に並べる。 */
export function continueFrom<Lesson extends { id: string }>(
  { last, read }: Study,
  lessons: readonly Lesson[],
): Continue<Lesson> {
  const [first] = lessons;
  if (!first) return { kind: "finished" };
  if (!last) return { kind: "first", lesson: first };

  const at = lessons.findIndex(({ id }) => id === last.lesson);
  const current = lessons[at];
  // 教材からなくなった話を指していたら、まだ読んでいない最初の話を案内する。
  const next = current
    ? (read.get(current.id) ?? -1) >= last.at
      ? lessons[at + 1]
      : current
    : lessons.find(({ id }) => !read.has(id));
  return next ? { kind: "resume", lesson: next } : { kind: "finished" };
}
