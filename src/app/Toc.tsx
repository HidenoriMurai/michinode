import { CHAPTERS, LESSONS } from "../../content";
import { Card, ChapterBadge, LessonRow } from "./parts";
import parts from "./parts.module.css";
import { useStudy } from "./records";
import styles from "./Toc.module.css";

/** S2 目次 */
export function Toc() {
  const study = useStudy();
  const moya = LESSONS.filter(({ id }) => study?.moya.includes(id));
  return (
    <div className={parts.page}>
      <h1 className={parts.heading}>目次</h1>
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
        CHAPTERS.map(({ number, title, lessons }) => (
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
