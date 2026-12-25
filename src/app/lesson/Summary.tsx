import type { Lesson } from "../../core/lesson";
import { focusWhenShown } from "./focus";
import styles from "./Summary.module.css";

type Props = { lesson: Lesson; onBack: () => void; onRestart: () => void };

/** S5 まとめ */
export function Summary({ lesson, onBack, onRestart }: Props) {
  return (
    <main className={styles.main} ref={focusWhenShown} tabIndex={-1} aria-label="まとめ">
      <p className={styles.summary}>{lesson.summary}</p>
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
        <p>{lesson.field}</p>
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
