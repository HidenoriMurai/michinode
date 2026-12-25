import { useRef } from "react";
import { LESSONS } from "../../content";
import { recentLessons, type Study } from "../core/records";
import { BackToOverview, Card, ChapterProgress, LessonRow } from "./parts";
import parts from "./parts.module.css";
import styles from "./RecordsScreen.module.css";
import { clearRecords, type Saving, useSaving, useStudy } from "./records";

const SAVING: Record<Saving, string> = {
  saved: "保存済み",
  waiting: "この端末に保存中。つながったら反映します",
  failed: "この端末に保存できませんでした",
};

function ClearRecords({ study }: { study: Study }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const counts = [
    ["読んだ話", study.read.size],
    ["続きの位置", study.positions.size],
    ["モヤモヤのしるし", study.moya.length],
  ] as const;
  if (counts.every(([, count]) => count === 0)) return null;

  return (
    <>
      <button className={styles.button} type="button" onClick={() => dialog.current?.showModal()}>
        記録を消す
      </button>
      <dialog ref={dialog} className={styles.dialog} aria-labelledby="clear-records">
        <h2 id="clear-records">記録を消しますか？</h2>
        <ul>
          {counts.map(([name, count]) => (
            <li key={name}>
              {name}　{count}話
            </li>
          ))}
        </ul>
        <p>ほかの端末の記録も消えます。元に戻せません。</p>
        <div>
          <button className={styles.button} type="button" onClick={() => dialog.current?.close()}>
            やめる
          </button>
          <button
            className={`${styles.button} ${styles.main}`}
            type="button"
            onClick={() => {
              dialog.current?.close();
              clearRecords();
            }}
          >
            消す
          </button>
        </div>
      </dialog>
    </>
  );
}

/** S7 記録 */
export function RecordsScreen() {
  const study = useStudy();
  const saving = useSaving();
  const recent = study ? recentLessons(study, 10) : [];
  return (
    <div className={parts.page}>
      <BackToOverview />
      <h1 className={parts.heading}>記録</h1>
      {study && (
        <>
          <Card title="章ごとの進み具合">
            <ChapterProgress study={study} />
          </Card>
          <div className={styles.column}>
            {recent.length > 0 && (
              <Card title="最近読んだ話">
                <div className={parts.rows}>
                  {recent.map((id) => {
                    const lesson = LESSONS.find((other) => other.id === id);
                    return (
                      lesson && (
                        <div key={id}>
                          <LessonRow lesson={lesson} study={study} />
                          <p className={styles.summary}>{lesson.summary}</p>
                        </div>
                      )
                    );
                  })}
                </div>
              </Card>
            )}
            <Card title="記録の保存">
              <p role="status">{SAVING[saving]}</p>
              <ClearRecords study={study} />
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
