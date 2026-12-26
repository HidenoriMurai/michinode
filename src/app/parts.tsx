import { Fragment, type ReactNode } from "react";
import { Link } from "react-router";
import { CHAPTERS } from "../../content";
import { EXAMS, type Lesson } from "../core/lesson";
import type { Study } from "../core/records";
import { BackIcon, ChapterIcon, CheckIcon } from "./icons";
import { type LessonVisit, lessonPath } from "./lesson/visit";
import styles from "./parts.module.css";

/** 見出しの付いたカード。`more` は、右上に置くリンク */
export function Card({
  title,
  more,
  wide = false,
  children,
}: {
  title: string;
  more?: ReactNode;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <section className={wide ? `${styles.card} ${styles.wide}` : styles.card}>
      <h2 className={styles.label}>
        {title}
        {more}
      </h2>
      {children}
    </section>
  );
}

export function ChapterBadge({ chapter }: { chapter: number }) {
  return (
    <span className={styles.icon} data-chapter={chapter}>
      <ChapterIcon chapter={chapter} />
    </span>
  );
}

/** 概要の下の画面から、概要へ戻るリンク */
export function BackToOverview() {
  return (
    <Link className={`${styles.back} ${styles.wide}`} to="/">
      <BackIcon />
      概要
    </Link>
  );
}

/** 話を開くリンク。閉じたときに、開く前の画面へ戻れるようにする。 */
export function LessonLink({
  lesson,
  className,
  children,
}: {
  lesson: Pick<Lesson, "id" | "chapter">;
  className?: string | undefined;
  children: ReactNode;
}) {
  return (
    <Link
      className={className}
      to={lessonPath(lesson.id)}
      state={{ entered: true } satisfies LessonVisit}
      data-chapter={lesson.chapter}
    >
      {children}
    </Link>
  );
}

function progressText({ id, frames }: Lesson, { read, positions }: Study): string {
  if (read.has(id)) return "読んだ";
  const position = positions.get(id);
  return position && position.frame > 0
    ? `${Math.min(position.frame + 1, frames.length)}コマ目まで`
    : `${frames.length}コマ`;
}

/** 当てはまる試験のタグ。続けて読み上げられないよう、間に空白を入れる。 */
export function ExamTags({ exams }: Pick<Lesson, "exams">) {
  return exams.map((exam) => (
    <Fragment key={exam}>
      {" "}
      <small className={styles.tag} data-exam={exam}>
        {EXAMS[exam]}
      </small>
    </Fragment>
  ));
}

/** 話の一覧の1行 */
export function LessonRow({ lesson, study }: { lesson: Lesson; study: Study }) {
  const { id, chapter, title } = lesson;
  return (
    <LessonLink className={styles.row} lesson={lesson}>
      <span className={styles.icon}>
        {study.read.has(id) ? <CheckIcon /> : <ChapterIcon chapter={chapter} />}
      </span>
      <span>
        <b>{title}</b>
        <span className={`${styles.sub} ${styles.tags}`}>
          {progressText(lesson, study)}
          <ExamTags exams={lesson.exams} />
        </span>
      </span>
    </LessonLink>
  );
}

/** 章ごとの、読んだ話の数 */
export function ChapterProgress({ study }: { study: Study }) {
  return (
    <ul className={styles.rows}>
      {CHAPTERS.map(({ number, title, lessons }) => {
        const count = lessons.filter(({ id }) => study.read.has(id)).length;
        return (
          <li key={number}>
            <Link className={styles.row} to={`/toc#chapter-${number}`} data-chapter={number}>
              <span className={styles.icon}>
                <ChapterIcon chapter={number} />
              </span>
              <span style={{ flex: 1 }}>
                <span style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                  <b>{title}</b>
                  <span className={styles.sub} style={{ flex: "none" }}>
                    {count} / {lessons.length}話
                  </span>
                </span>
                <span className={styles.bar}>
                  <span style={{ width: `${(count / lessons.length) * 100}%` }} />
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
