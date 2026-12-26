import { Link } from "react-router";
import { LESSONS } from "../../../content";
import { type Lesson, practiceOf } from "../../core/lesson";
import { saveMoya } from "../records";
import { focusWhenShown } from "./focus";
import styles from "./Summary.module.css";

type Props = {
  lesson: Lesson;
  isMoya: boolean;
  /** 前の話を見直しているときの、元の話 */
  origin: string | undefined;
  onOpen: (lesson: string) => void;
  onBack: () => void;
  onRestart: () => void;
};

/** S5 まとめ */
export function Summary({ lesson, isMoya, origin, onOpen, onBack, onRestart }: Props) {
  const next = LESSONS[LESSONS.findIndex(({ id }) => id === lesson.id) + 1];
  const home = LESSONS.find(({ id }) => id === origin);
  // 主なボタンは1つだけにする。見直しの間は、元の話へ戻るほうを主にする。
  const nextStyle = home ? styles.other : styles.main;

  return (
    <main className={styles.page} ref={focusWhenShown} tabIndex={-1} aria-label="まとめ">
      <p className={styles.summary}>{lesson.summary}</p>
      {home && (
        <button className={styles.main} type="button" onClick={() => onOpen(home.id)}>
          <span>{home.number}話へ戻る</span>
          <b>{home.title}</b>
        </button>
      )}
      {next && next.id !== home?.id && (
        <button className={nextStyle} type="button" onClick={() => onOpen(next.id)}>
          <span>次の話へ</span>
          <b>{next.title}</b>
        </button>
      )}
      {!next && (
        <Link className={styles.main} to="/toc" replace>
          <b>目次へ</b>
        </Link>
      )}
      <button
        className={styles.moya}
        type="button"
        aria-pressed={isMoya}
        onClick={() => saveMoya(lesson.id, !isMoya)}
      >
        まだモヤモヤする
      </button>
      <section className={styles.card}>
        <h2>この話で出てきた言葉</h2>
        <dl className={styles.terms}>
          {lesson.terms.map(({ name, description }) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{description}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className={styles.card}>
        <h2>過去問道場で解くときの分野</h2>
        <p>{practiceOf(lesson)}</p>
      </section>
      <div className={styles.links}>
        <button type="button" onClick={onBack}>
          最後のコマに戻る
        </button>
        <button type="button" onClick={onRestart}>
          はじめから読む
        </button>
      </div>
    </main>
  );
}
