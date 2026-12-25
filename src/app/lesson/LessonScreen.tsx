import { Activity, useState } from "react";
import { Navigate, useLocation, useNavigate, useParams } from "react-router";
import { LESSONS } from "../../../content";
import type { Lesson } from "../../core/lesson";
import { CloseIcon } from "../icons";
import { Frames } from "./Frames";
import styles from "./LessonScreen.module.css";
import { Summary } from "./Summary";

function Header({ lesson: { id, chapter, title } }: { lesson: Lesson }) {
  const navigate = useNavigate();
  const { key } = useLocation();
  const number = LESSONS.filter((other) => other.chapter === chapter).findIndex(
    (other) => other.id === id,
  );

  function close() {
    // アドレスを直接開いたときは、戻る先がない。
    if (key === "default") navigate("/", { replace: true });
    else navigate(-1);
  }

  return (
    <header className={styles.header}>
      <button className={styles.close} type="button" aria-label="閉じる" onClick={close}>
        <CloseIcon />
      </button>
      <p className={styles.place}>
        {chapter.number}章　{number + 1}話
      </p>
      <h1 className={styles.title}>{title}</h1>
    </header>
  );
}

function Reader({ lesson, onRestart }: { lesson: Lesson; onRestart: () => void }) {
  const [finished, setFinished] = useState(false);

  function finish(next: boolean) {
    window.scrollTo(0, 0);
    setFinished(next);
  }

  return (
    <div className={styles.screen} data-chapter={lesson.chapter.number}>
      <Header lesson={lesson} />
      {/* まとめを見ている間も、読んでいたコマと図の状態を残す。 */}
      <Activity mode={finished ? "hidden" : "visible"}>
        <Frames frames={lesson.frames} onFinish={() => finish(true)} />
      </Activity>
      {finished && <Summary lesson={lesson} onBack={() => finish(false)} onRestart={onRestart} />}
    </div>
  );
}

/** S4 学習と、S5 まとめ */
export function LessonScreen() {
  const { id } = useParams();
  const lesson = LESSONS.find((other) => other.id === id);
  const [round, setRound] = useState(0);

  function restart() {
    window.scrollTo(0, 0);
    setRound(round + 1);
  }

  if (!lesson) return <Navigate to="/" replace />;
  return <Reader key={`${lesson.id}-${round}`} lesson={lesson} onRestart={restart} />;
}
