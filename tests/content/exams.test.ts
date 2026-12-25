import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { examScheduleSchema, japaneseDate, viewExams } from "../../src/core/exams";

const schedule = examScheduleSchema.parse(
  JSON.parse(readFileSync(new URL("../../public/exams.json", import.meta.url), "utf8")),
);
const on = (today: string) => viewExams(schedule, today);
const textOf = (today: string, exam: string, event: string) =>
  on(today)
    .find(({ shortName }) => shortName === exam)
    ?.events.find(({ name }) => name === event)?.text;

describe("試験日程", () => {
  it("概要に出す2つは、基本情報と支援士", () => {
    expect(
      on("2026-12-25")
        .slice(0, 2)
        .map(({ shortName }) => shortName),
    ).toEqual(["基本情報", "支援士"]);
  });

  it("期間の始まりは、終わりより前にある", () => {
    for (const { events } of schedule.exams) {
      for (const event of events) {
        if (event.kind === "apply" || event.kind === "exam") {
          expect(event.start <= event.end, event.name).toBe(true);
        }
      }
    }
  });

  it.each([
    ["2027-02-02", "申込開始まで あと1日"],
    ["2027-02-03", "申込は あと24日"],
    ["2027-02-26", "申込は あと1日"],
    ["2027-02-27", "申込は 今日まで"],
    ["2027-02-28", undefined],
  ])("支援士の申込は、%sには「%s」", (today, text) => {
    expect(textOf(today, "支援士", "申込")).toBe(text);
  });

  it.each([
    ["2027-03-15", "試験開始まで あと1日"],
    ["2027-03-16", "実施期間中"],
    ["2027-03-28", "実施期間中"],
    ["2027-03-29", undefined],
  ])("支援士の科目Bは、%sには「%s」", (today, text) => {
    expect(textOf(today, "支援士", "科目B")).toBe(text);
  });

  it("基本情報は、休止の間だけ「休止中」と出す", () => {
    const at = (today: string) => on(today)[0]?.availability;
    expect(at("2026-12-27")).toBe("いつでも受けられます");
    expect(at("2026-12-28")).toBe("いまは休止中です");
    expect(at("2027-01-18")).toBe("いまは休止中です");
    expect(at("2027-01-19")).toBe("いつでも受けられます");
  });

  it("応用情報は、最後の試験の日まで見せる", () => {
    const shows = (today: string) => on(today).some(({ shortName }) => shortName === "応用情報");
    expect([shows("2027-03-15"), shows("2027-03-16")]).toEqual([true, false]);
  });

  it("日本の日付で数える", () => {
    expect(japaneseDate(Date.UTC(2027, 0, 14, 14, 59))).toBe("2027-01-14");
    expect(japaneseDate(Date.UTC(2027, 0, 14, 15, 0))).toBe("2027-01-15");
  });

  it("形の違う日程は、受け付けない", () => {
    const broken = { ...schedule, checkedOn: "2026/12/25" };
    expect(examScheduleSchema.safeParse(broken).success).toBe(false);
  });
});
