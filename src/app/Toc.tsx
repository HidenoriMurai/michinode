import { useSearchParams } from "react-router";
import { CHAPTERS, LESSONS } from "../../content";
import { EXAMS, type Exam, type Lesson } from "../core/lesson";
import { Card, ChapterBadge, LessonRow } from "./parts";
import parts from "./parts.module.css";
import { useStudy } from "./records";
import styles from "./Toc.module.css";

const EXAM_IDS = Object.keys(EXAMS) as Exam[];

/** 1つの試験の話だけに絞り込む。話から戻ったときに残るよう、アドレスに持たせる。 */
function useExamFilter() {
  const [params, setParams] = useSearchParams();
  const selected = EXAM_IDS.find((exam) => exam === params.get("exam"));
  return {
    selected,
    // 端末の「戻る」で、絞り込みを1つずつ戻らせない。
    select: (exam?: Exam) => setParams(exam ? { exam } : {}, { replace: true }),
    shows: ({ exams }: Lesson) => !selected || exams.includes(selected),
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
          {[undefined, ...EXAM_IDS].map((exam) => (
            <button
              key={exam ?? "all"}
              type="button"
              aria-pressed={filter.selected === exam}
              onClick={() => filter.select(exam)}
            >
              {exam ? EXAMS[exam] : "すべて"}
            </button>
          ))}
        </fieldset>
      </div>
      {/* 両方のタグだけでは、基本情報の勉強で支援士にも足りるように見える。 */}
      {filter.selected === "sc" && (
        <p className={`${styles.depth} ${parts.wide}`}>
          基本情報と同じ範囲でも、支援士ではもっと深く問われます。
        </p>
      )}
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
