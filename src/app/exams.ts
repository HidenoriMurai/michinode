import { useEffect, useState } from "react";
import {
  type ExamSchedule,
  type ExamView,
  examScheduleSchema,
  japaneseDate,
  viewExams,
} from "../core/exams";

const WAIT = 3000;

async function load(path: string): Promise<ExamSchedule> {
  const response = await fetch(path, { cache: "no-cache", signal: AbortSignal.timeout(WAIT) });
  if (!response.ok) throw new Error(`exam schedule: ${response.status}`);
  return examScheduleSchema.parse(await response.json());
}

/** 最新の日程。取れないときは、端末の控えを使う。控えはアドレスに印のないものだけに答える。 */
const loadSchedule = () => load("/exams.json?latest").catch(() => load("/exams.json"));

export type ExamsState = { checkedOn: string; exams: readonly ExamView[] };

/** 試験日程。`null` は読んでいる途中、`"failed"` は控えもないとき */
export function useExams(): ExamsState | "failed" | null {
  const [state, setState] = useState<ExamsState | "failed" | null>(null);
  useEffect(() => {
    let shown = true;
    loadSchedule().then(
      (schedule) => {
        if (!shown) return;
        const exams = viewExams(schedule, japaneseDate(Date.now()));
        setState({ checkedOn: schedule.checkedOn, exams });
      },
      () => shown && setState("failed"),
    );
    return () => {
      shown = false;
    };
  }, []);
  return state;
}
