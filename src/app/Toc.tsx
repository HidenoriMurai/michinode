import { useSearchParams } from "react-router";
import { CHAPTERS, LESSONS } from "../../content";
import { EXAMS, type Lesson } from "../core/lesson";
import { Card, ChapterBadge, LessonRow } from "./parts";
import parts from "./parts.module.css";
import { useStudy } from "./records";
import styles from "./Toc.module.css";

/**
 * 支援士の話だけに絞り込む。話から戻ったときに残るよう、アドレスに持たせる。
 * 基本情報は、絞り込んでも1話しか減らないので置かない。
 */
function useExamFilter() {
  const [params, setParams] = useSearchParams();
  const isOn = params.get("exam") === "sc";
  return {
    isOn,
    // 端末の「戻る」で、絞り込みを1つずつ戻らせない。
    set: (on: boolean) => setParams(on ? { exam: "sc" } : {}, { replace: true }),
    shows: ({ exams }: Lesson) => !isOn || exams.includes("sc"),
  };
}

/** S2 目次 */
export function Toc() {
  const study = useStudy();
  const filter = useExamFilter();
  const moya = LESSONS.filter((lesson) => study?.moya.includes(lesson.id) && filter.shows(lesson));
  const chapters = CHAPTERS.map((chapter) => ({
    ...chapter,
    lessons: chapter.lessons.filter(filter.shows),
  })).filter(({ lessons }) => lessons.length > 0);
  return (
    <div className={parts.page}>
      <div className={`${styles.top} ${parts.wide}`}>
        <h1 className={parts.heading}>目次</h1>
        <fieldset className={styles.filter} aria-label="試験で絞り込む">
          <button type="button" aria-pressed={!filter.isOn} onClick={() => filter.set(false)}>
            すべて
          </button>
          <button type="button" aria-pressed={filter.isOn} onClick={() => filter.set(true)}>
            {EXAMS.sc}
          </button>
        </fieldset>
      </div>
      {study && moya.length > 0 && (
        <Card title="モヤモヤする話" wide>
          <div className={parts.rows}>
            {study.moya.map((id) => {
              const lesson = moya.find((other) => other.id === id);
              return lesson && <LessonRow key={id} lesson={lesson} study={study} />;
            })}
          </div>
        </Card>
      )}
      {study &&
        chapters.map(({ number, title, lessons }) => (
          <section
            key={number}
            id={`chapter-${number}`}
            className={`${parts.card} ${styles.chapter}`}
          >
            <h2 className={parts.label} data-chapter={number}>
              <ChapterBadge chapter={number} />
              {number}章　{title}
              <span className={parts.count}>
                {lessons.filter(({ id }) => study.read.has(id)).length} / {lessons.length}話
              </span>
            </h2>
            <div className={parts.rows}>
              {lessons.map((lesson) => (
                <LessonRow key={lesson.id} lesson={lesson} study={study} />
              ))}
            </div>
          </section>
        ))}
    </div>
  );
}
