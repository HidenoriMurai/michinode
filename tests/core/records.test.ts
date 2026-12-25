import { describe, expect, it } from "vitest";
import {
  applyResponse,
  continueFrom,
  fixTimes,
  keyOf,
  type LocalRecord,
  recentLessons,
  type StudyRecord,
  startFrame,
  studyOf,
  syncRequestSchema,
} from "../../src/core/records";

const LESSONS = ["a", "b", "c"].map((id) => ({ id, frames: [1, 2, 3, 4] }));
const read = (item: string, at: number): StudyRecord => ({ kind: "read", item, value: null, at });
const position = (item: string, value: number, at: number): StudyRecord => ({
  kind: "position",
  item,
  value,
  at,
});
const last = (lesson: string, frame: number, at: number): StudyRecord => ({
  kind: "last",
  item: "last",
  value: { lesson, frame },
  at,
});
const moya = (item: string, value: boolean, at: number): StudyRecord => ({
  kind: "moya",
  item,
  value,
  at,
});

const local = (records: readonly StudyRecord[], unsent = false) =>
  new Map(records.map((record) => [keyOf(record), { ...record, unsent } as LocalRecord]));
const study = (...records: StudyRecord[]) =>
  studyOf(local(records), (id) => LESSONS.some((lesson) => lesson.id === id));

describe("続きから", () => {
  it("記録がなければ、最初の話から始める", () => {
    expect(continueFrom(study(), LESSONS)).toEqual({ kind: "first", lesson: LESSONS[0] });
  });

  it("途中の話があれば、その話を出す", () => {
    expect(continueFrom(study(last("b", 2, 5)), LESSONS)).toEqual({
      kind: "resume",
      lesson: LESSONS[1],
    });
  });

  it("読み終えた話なら、次の話を出す", () => {
    expect(continueFrom(study(last("a", 3, 5), read("a", 6)), LESSONS)).toEqual({
      kind: "resume",
      lesson: LESSONS[1],
    });
  });

  it("読み終えた話をもう一度読んでいる途中なら、その話を出す", () => {
    expect(continueFrom(study(read("a", 5), last("a", 1, 6)), LESSONS)).toEqual({
      kind: "resume",
      lesson: LESSONS[0],
    });
  });

  it("最後の話まで読み終えたら、終わりにする", () => {
    expect(continueFrom(study(last("c", 3, 5), read("c", 6)), LESSONS)).toEqual({
      kind: "finished",
    });
  });

  it("教材からなくなった話を指していたら、まだ読んでいない最初の話を出す", () => {
    expect(continueFrom(study(last("gone", 1, 5), read("a", 4)), LESSONS)).toEqual({
      kind: "resume",
      lesson: LESSONS[1],
    });
  });
});

describe("話を開いたときのコマ", () => {
  const lesson = { id: "a", frames: [1, 2, 3, 4] };

  it("途中なら続きから、読み終えた後なら最初から", () => {
    expect(startFrame(study(), lesson)).toBe(0);
    expect(startFrame(study(position("a", 2, 5)), lesson)).toBe(2);
    expect(startFrame(study(position("a", 3, 5), read("a", 6)), lesson)).toBe(0);
    expect(startFrame(study(read("a", 6), position("a", 1, 7)), lesson)).toBe(1);
  });

  it("コマが減っていたら、最後のコマにする", () => {
    expect(startFrame(study(position("a", 9, 5)), lesson)).toBe(3);
  });
});

describe("画面で使うまとめ", () => {
  it("モヤモヤは新しい順、外したものは出さない", () => {
    const { moya: marked } = study(moya("a", true, 1), moya("b", false, 9), moya("c", true, 3));
    expect(marked).toEqual(["c", "a"]);
  });

  it("最近読んだ話は、新しい順に、決めた数まで", () => {
    expect(recentLessons(study(read("a", 1), read("b", 3), read("c", 2)), 2)).toEqual(["b", "c"]);
  });

  it("教材にない話は数えない", () => {
    expect(study(read("gone", 1), read("a", 1)).read.size).toBe(1);
  });
});

describe("サーバーの返事の反映", () => {
  const nothing = { records: [], resetAt: 0 };

  it("届いた新しい記録を足し、古いものは使わない", () => {
    const records = applyResponse(local([moya("a", true, 5)]), [], {
      records: [moya("a", false, 4), moya("b", true, 4)],
      resetAt: 0,
    });
    expect([...records.values()]).toEqual([
      { ...moya("a", true, 5), unsent: false },
      { ...moya("b", true, 4), unsent: false },
    ]);
  });

  it("送った記録は、サーバーが返した値に置き換えて、送り終えた印にする", () => {
    const before = local([moya("a", true, 9_999)], true);
    const after = applyResponse(before, [...before.values()], {
      records: [moya("a", true, 100)],
      resetAt: 0,
    });
    expect([...after.values()]).toEqual([{ ...moya("a", true, 100), unsent: false }]);
  });

  it("送っている間に変えた項目は、新しいほうを残して、次に送る", () => {
    const sent = [...local([moya("a", true, 5)], true).values()];
    const changed = local([moya("a", false, 6)], true);
    const after = applyResponse(changed, sent, { records: [moya("a", true, 5)], resetAt: 0 });
    expect([...after.values()]).toEqual([{ ...moya("a", false, 6), unsent: true }]);
  });

  it("消した日時までの記録を、まだ送っていないものも含めて消す", () => {
    const before = local([read("a", 5), read("b", 6), read("c", 7)], true);
    const after = applyResponse(before, [], { ...nothing, resetAt: 6 });
    expect([...after.keys()]).toEqual(["read:c"]);
  });
});

describe("日時の直し", () => {
  const minute = 60_000;

  const now = 10 * minute;
  /** 直した後の、記録の日時と、消した日時 */
  const fix = (times: readonly number[], resetAt = 0) => {
    const fixed = fixTimes({ records: times.map((at, i) => read(`x${i}`, at)), resetAt }, now);
    return [fixed.records.map(({ at }) => at), fixed.resetAt];
  };

  it("5分以上先の日時だけを、サーバーの今に直す", () => {
    expect(fix([now + 5 * minute])).toEqual([[now], 0]);
    expect(fix([now + 5 * minute - 1])).toEqual([[now + 5 * minute - 1], 0]);
    expect(fix([1])).toEqual([[1], 0]);
    expect(fix([], now + 5 * minute)).toEqual([[], now]);
  });

  it("消した日時は、その後の記録より前のままにする", () => {
    expect(fix([now + 7 * minute], now + 6 * minute)).toEqual([[now], now - 1]);
    expect(fix([now + 7 * minute], now + minute)).toEqual([[now], now - 1]);
    expect(fix([now + 7 * minute, 5], 3)).toEqual([[now, 5], 3]);
  });

  it("どの組み合わせでも、日時の前後は変わらず、先の日時は残らない", () => {
    const choices = [-2, -1, 0, 1, 4 * minute, 5 * minute, 6 * minute, 60 * minute];
    const wrong: string[] = [];
    for (const a of choices)
      for (const b of choices)
        for (const c of choices)
          for (const reset of choices) {
            // 端末は、消した後の記録だけを送る。
            const sent = [a, b, c].filter((at) => at > reset).map((at) => now + at);
            const [times, resetAt] = fix(sent, now + reset) as [number[], number];
            const before = [now + reset, ...sent];
            const after = [resetAt, ...times];
            const isSameOrder = before.every((x, i) =>
              before.every(
                (y, j) => Math.sign(x - y) === Math.sign((after[i] ?? 0) - (after[j] ?? 0)),
              ),
            );
            const isFixed = Math.max(...before) < now + 5 * minute || Math.max(...after) === now;
            if (after.length !== before.length || !isSameOrder || !isFixed)
              wrong.push(`${before.map((at) => at - now)} → ${after.map((at) => at - now)}`);
          }
    expect(wrong).toEqual([]);
  });

  it("消す前の記録は、直しても戻らない", () => {
    expect(fix([now + 6 * minute, 5], now + 6 * minute)).toEqual([[], now]);
  });
});

describe("送る内容の検査", () => {
  const request = (record: unknown) => ({ since: 0, records: [record], resetAt: 0 });

  it.each([
    ["知らない種類", { kind: "note", item: "a", value: null, at: 1 }],
    ["種類に合わない値", { kind: "moya", item: "a", value: 1, at: 1 }],
    ["決まりに合わない記号", { kind: "read", item: "A/B", value: null, at: 1 }],
    ["負の日時", { kind: "read", item: "a", value: null, at: -1 }],
    ["小数の日時", { kind: "read", item: "a", value: null, at: 1.5 }],
  ])("%sは断る", (_, record) => {
    expect(syncRequestSchema.safeParse(request(record)).success).toBe(false);
  });

  it("一度に送れる件数を超えたら断る", () => {
    const records = Array.from({ length: 501 }, () => read("a", 1));
    expect(syncRequestSchema.safeParse({ since: 0, records, resetAt: 0 }).success).toBe(false);
  });
});
