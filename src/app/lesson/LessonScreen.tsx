import { Activity, useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate, useParams } from "react-router";
import { LESSONS } from "../../../content";
import type { Lesson } from "../../core/lesson";
import { type Study, startFrame } from "../../core/records";
import { savePosition, saveRead, useStudy } from "../records";
import { useStayOnVersion } from "../update";
import { Frames } from "./Frames";
import { LessonHeader } from "./LessonHeader";
import styles from "./LessonScreen.module.css";
import { Summary } from "./Summary";
import { type LessonVisit, lessonPath, visitFrom } from "./visit";

type Props = { lesson: Lesson; study: Study; visit: LessonVisit; start: number };

function Reader({ lesson, study, visit, start }: Props) {
  const navigate = useNavigate();
  const { id, chapter, frames } = lesson;
  const [position, setPosition] = useState(start);
  const [finished, setFinished] = useState(false);
  // はじめから読むときに、図も最初の状態に戻す。
  const [round, setRound] = useState(0);
  const isReview = visit.origin !== undefined;

  function moveTo(next: number) {
    window.scrollTo(0, 0);
    setFinished(false);
    setPosition(next);
    savePosition(id, next, isReview);
  }

  function finish() {
    window.scrollTo(0, 0);
    setFinished(true);
    saveRead(id);
  }

  function restart() {
    setRound(round + 1);
    moveTo(0);
  }

  function open(next: string) {
    const nextVisit = visitFrom(id, next, visit);
    // 見直しの間に閉じても、「続きから」が元の話を指すようにする。
    if (nextVisit.origin === id && !finished) savePosition(id, position, false);
    navigate(lessonPath(next), { replace: true, state: nextVisit });
  }

  function close() {
    if (visit.entered) navigate(-1);
    else navigate("/", { replace: true });
  }

  return (
    <div className={styles.screen} data-chapter={chapter}>
      <LessonHeader
        lesson={lesson}
        study={study}
        origin={visit.origin}
        onClose={close}
        onOpen={open}
      />
      {/* まとめを見ている間も、読んでいたコマと図の状態を残す。 */}
      <Activity mode={finished ? "hidden" : "visible"}>
        <Frames key={round} lesson={lesson} position={position} onMove={moveTo} onFinish={finish} />
      </Activity>
      {finished && (
        <Summary
          lesson={lesson}
          isMoya={study.moya.includes(id)}
          origin={visit.origin}
          onOpen={open}
          onBack={() => moveTo(frames.length - 1)}
          onRestart={restart}
        />
      )}
    </div>
  );
}

/** S4 学習と、S5 まとめ */
export function LessonScreen() {
  const { id } = useParams();
  const study = useStudy();
  const visit = (useLocation().state ?? {}) as LessonVisit;
  const lesson = LESSONS.find((other) => other.id === id);
  useStayOnVersion(true);

  // 話が替わったら、一番上から見せる。
  useEffect(() => {
    if (id) window.scrollTo(0, 0);
  }, [id]);

  if (!lesson) return <Navigate to="/" replace />;
  if (!study) return null;
  const returnedTo = visit.returned && study.positions.get(lesson.id)?.frame;
  const start = Math.min(returnedTo || startFrame(study, lesson), lesson.frames.length - 1);
  return <Reader key={lesson.id} lesson={lesson} study={study} visit={visit} start={start} />;
}
