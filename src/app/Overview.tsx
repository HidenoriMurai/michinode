import { Link } from "react-router";
import { CHAPTERS, LESSONS } from "../../content";
import type { Lesson } from "../core/lesson";
import { type Continue, continueFrom, recentLessons, type Study } from "../core/records";
import { each } from "./each";
import { useExams } from "./exams";
import styles from "./Overview.module.css";
import { Card, ChapterBadge, ChapterProgress, LessonLink, LessonRow } from "./parts";
import parts from "./parts.module.css";
import { useStudy } from "./records";

const lessonsOf = (ids: readonly string[]) =>
  ids.flatMap((id) => LESSONS.find((lesson) => lesson.id === id) ?? []);

/** 前の続きへの入口。一番大きく見せる。 */
function ContinueCard({ next }: { next: Continue<Lesson> }) {
  if (next.kind === "finished") {
    return (
      <Link className={styles.start} to="/toc" data-chapter={CHAPTERS.length}>
        <h2 className={styles.title}>最後の話まで読みました</h2>
        <span className={styles.go}>目次から選ぶ</span>
      </Link>
    );
  }
  const { chapter, number, title } = next.lesson;
  const { lessons = [], title: chapterTitle } = CHAPTERS[chapter - 1] ?? {};
  return (
    <LessonLink className={styles.start} lesson={next.lesson}>
      <span className={parts.label} data-chapter={chapter}>
        <ChapterBadge chapter={chapter} />
        <b>
          {chapter}章　{chapterTitle}
        </b>
      </span>
      <h2 className={styles.title}>{title}</h2>
      <span className={styles.bar} aria-hidden="true">
        {each(lessons, (lesson) => (
          <span data-passed={lesson.number <= number} />
        ))}
      </span>
      <span className={parts.sub}>
        {number} / {lessons.length}話
      </span>
      <span className={styles.go}>{next.kind === "first" ? "ここから始める" : "続きから"}</span>
    </LessonLink>
  );
}

function MoyaCard({ study }: { study: Study }) {
  const lessons = lessonsOf(study.moya);
  if (lessons.length === 0) return null;
  return (
    <Card
      title="モヤモヤする話"
      more={
        <Link className={parts.link} to="/toc">
          すべて見る
        </Link>
      }
    >
      <p className={parts.value}>
        {lessons.length}
        <small>話</small>
      </p>
      <div className={parts.rows}>
        {lessons.slice(0, 2).map((lesson) => (
          <LessonRow key={lesson.id} lesson={lesson} study={study} />
        ))}
      </div>
    </Card>
  );
}

function RecentCard({ study }: { study: Study }) {
  const [latest] = lessonsOf(recentLessons(study, 1));
  if (!latest) return null;
  return (
    <Card
      title="最近読んだ話"
      more={
        <Link className={parts.link} to="/records">
          記録を見る
        </Link>
      }
    >
      <p className={styles.latest}>{latest.title}</p>
      <p className={parts.sub}>{latest.summary}</p>
    </Card>
  );
}

/** 基本情報と支援士の、次の予定。応用情報は「すべて見る」の先に置く。 */
function ExamCard() {
  const state = useExams();
  if (state === null || state === "failed") return null;
  return (
    <Card
      title="試験日程"
      more={
        <Link className={parts.link} to="/exams">
          すべて見る
        </Link>
      }
    >
      <div className={parts.rows}>
        {state.exams.slice(0, 2).map(({ shortName, availability, events: [next] }) => (
          <div key={shortName} className={styles.exam}>
            <p className={parts.sub}>
              {shortName}
              {!availability && next && `　${next.name}`}
            </p>
            <p className={styles.when}>{availability ?? next?.text}</p>
            {next && (
              <p className={parts.sub}>{availability ? `${next.name}　${next.text}` : next.note}</p>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}

/** S1 概要。見せる話がないカードは、カードごと出さない。 */
export function Overview() {
  const study = useStudy();
  return (
    <div className={`${parts.page} ${styles.page}`}>
      <h1 className={parts.heading}>概要</h1>
      {study && (
        <>
          <ContinueCard next={continueFrom(study, LESSONS)} />
          <MoyaCard study={study} />
          <div className={styles.progress}>
            <Card title="章ごとの進み具合">
              <ChapterProgress study={study} />
            </Card>
          </div>
          <div className={styles.column}>
            <RecentCard study={study} />
            <ExamCard />
          </div>
        </>
      )}
    </div>
  );
}
