import { useEffect, useMemo, useState } from "react";
import {
  type ExamSchedule,
  type ExamView,
  examScheduleSchema,
  japaneseDate,
  viewExams,
} from "../core/exams";

const WAIT = 3000;
const MINUTE = 60 * 1000;

async function load(path: string): Promise<ExamSchedule> {
  const response = await fetch(path, { cache: "no-cache", signal: AbortSignal.timeout(WAIT) });
  if (!response.ok) throw new Error(`exam schedule: ${response.status}`);
  return examScheduleSchema.parse(await response.json());
}

/** 最新の日程。取れないときは、端末の控えを使う。控えはアドレスに印のないものだけに答える。 */
const loadSchedule = () => load("/exams.json?latest").catch(() => load("/exams.json"));

export type ExamsState = { checkedOn: string; exams: readonly ExamView[] };

const getToday = () => japaneseDate(Date.now());

/** 日本の今日の日付。開いたまま日付が変わったら、新しくする。 */
function useToday(): string {
  const [today, setToday] = useState(getToday);
  useEffect(() => {
    const update = () => setToday(getToday());
    const timer = setInterval(update, MINUTE);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return today;
}

/** 試験日程。`null` は読んでいる途中、`"failed"` は控えもないとき */
export function useExams(): ExamsState | "failed" | null {
  const [schedule, setSchedule] = useState<ExamSchedule | "failed" | null>(null);
  const today = useToday();
  useEffect(() => {
    let shown = true;
    loadSchedule().then(
      (loaded) => shown && setSchedule(loaded),
      () => shown && setSchedule("failed"),
    );
    return () => {
      shown = false;
    };
  }, []);
  return useMemo(() => {
    if (schedule === null || schedule === "failed") return schedule;
    return { checkedOn: schedule.checkedOn, exams: viewExams(schedule, today) };
  }, [schedule, today]);
}
