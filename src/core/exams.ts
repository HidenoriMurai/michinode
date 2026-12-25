import { z } from "zod";

/** 試験日程。日付は、日本の日付を「2027-01-15」の形で書く。 */

const dateSchema = z.iso.date();
const periodSchema = z.object({ start: dateSchema, end: dateSchema });

const eventSchema = z.discriminatedUnion("kind", [
  /** 期間が決まっている、申込と試験 */
  z.object({ name: z.string(), kind: z.enum(["apply", "exam"]), ...periodSchema.shape }),
  /** ある日から変わること */
  z.object({ name: z.string(), kind: z.literal("day"), start: dateSchema, note: z.string() }),
  /** 日付が出ていないこと。分かっている時期だけを書く */
  z.object({ name: z.string(), kind: z.literal("undated"), text: z.string(), note: z.string() }),
]);

const examSchema = z.object({
  name: z.string(),
  shortName: z.string(),
  page: z.url({ protocol: /^https$/, hostname: /^www\.ipa\.go\.jp$/ }),
  about: z.string(),
  /** 通年で受けられる */
  always: z.boolean(),
  /** 通年の試験の、休止の期間 */
  pause: periodSchema.nullable(),
  /** この日まで見せる。続く試験なら `null` */
  until: dateSchema.nullable(),
  events: z.array(eventSchema),
});

export const examScheduleSchema = z.object({
  /** 公式ページで確かめた日 */
  checkedOn: dateSchema,
  exams: z.array(examSchema),
});

export type ExamSchedule = z.infer<typeof examScheduleSchema>;
type Exam = z.infer<typeof examSchema>;
type ExamEvent = z.infer<typeof eventSchema>;

export type EventView = { name: string; text: string; note: string };
export type ExamView = Pick<Exam, "name" | "shortName" | "page" | "about"> & {
  /** 通年の試験で、いま受けられるかどうか。期間の決まった試験では `null` */
  availability: string | null;
  events: readonly EventView[];
};

const DAY = 24 * 60 * 60 * 1000;

/** 時刻から、日本の日付を求める。日本には夏時間がないので、9時間を足すだけでよい。 */
export function japaneseDate(time: number): string {
  return new Date(time + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

const daysBetween = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / DAY;

/** 「2027-01-15」を「2027年1月15日」にする。 */
export function formatDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  return `${year}年${month}月${day}日`;
}

const formatPeriod = (start: string, end: string) =>
  `${formatDate(start)}〜${formatDate(end).replace(/^.*年/, "")}`;

/** 予定の、今日の見せ方。終わった予定は `null` */
function viewEvent(event: ExamEvent, today: string): EventView | null {
  const { name } = event;
  if (event.kind === "undated") return { name, text: event.text, note: event.note };

  const { start } = event;
  if (event.kind === "day") {
    return today < start ? { name, text: `${formatDate(start)}（予定）`, note: event.note } : null;
  }

  const { kind, end } = event;
  if (today > end) return null;
  const note = formatPeriod(start, end);
  const isApply = kind === "apply";
  if (today < start) {
    const what = isApply ? "申込開始" : "試験開始";
    return { name, text: `${what}まで あと${daysBetween(today, start)}日`, note };
  }
  if (!isApply) return { name, text: "実施期間中", note };
  const left = daysBetween(today, end);
  return { name, text: left === 0 ? "申込は 今日まで" : `申込は あと${left}日`, note };
}

function availabilityOf({ always, pause }: Exam, today: string): string | null {
  if (!always) return null;
  return pause && pause.start <= today && today <= pause.end
    ? "いまは休止中です"
    : "いつでも受けられます";
}

/** 今日見せる試験と予定 */
export function viewExams({ exams }: ExamSchedule, today: string): ExamView[] {
  return exams
    .filter(({ until }) => until === null || today <= until)
    .map((exam) => ({
      name: exam.name,
      shortName: exam.shortName,
      page: exam.page,
      about: exam.about,
      availability: availabilityOf(exam, today),
      events: exam.events.flatMap((event) => viewEvent(event, today) ?? []),
    }));
}
