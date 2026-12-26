import { useRef } from "react";
import { CHAPTERS, LESSONS } from "../../../content";
import type { Lesson } from "../../core/lesson";
import type { Study } from "../../core/records";
import { BackIcon, CheckIcon, CloseIcon, DownIcon } from "../icons";
import { ChapterBadge, ExamTags } from "../parts";
import parts from "../parts.module.css";
import styles from "./LessonHeader.module.css";

type Props = {
  lesson: Lesson;
  study: Study;
  /** 前の話を見直しているときの、元の話 */
  origin: string | undefined;
  onClose: () => void;
  onOpen: (lesson: string) => void;
};

/** 学習画面の上部。左上のボタン、話の数、話のバー、試験のタグ、題の5つだけを置く。 */
export function LessonHeader({ lesson, study, origin, onClose, onOpen }: Props) {
  const list = useRef<HTMLDialogElement>(null);
  const { id, chapter, number, title, exams } = lesson;
  const { lessons = [], title: chapterTitle } = CHAPTERS[chapter - 1] ?? {};
  const home = LESSONS.find((other) => other.id === origin);

  function open(next: string) {
    list.current?.close();
    if (next !== id) onOpen(next);
  }

  return (
    <header className={styles.header}>
      {home ? (
        <button className={styles.home} type="button" onClick={() => open(home.id)}>
          <BackIcon />
          <span>{home.number}話</span>
          <span className={styles.spoken}>へ戻る</span>
        </button>
      ) : (
        <button className={styles.close} type="button" aria-label="閉じる" onClick={onClose}>
          <CloseIcon />
        </button>
      )}
      <button
        className={styles.place}
        type="button"
        aria-haspopup="dialog"
        onClick={() => list.current?.showModal()}
      >
        {chapter}章　{number} / {lessons.length}話
        <DownIcon />
      </button>
      <nav className={styles.bar} aria-label="この章の話">
        {lessons.map((other) => (
          <button
            key={other.id}
            type="button"
            aria-label={`${other.number}話　${other.title}`}
            aria-current={other.id === id ? "page" : undefined}
            data-passed={other.number <= number}
            onClick={() => open(other.id)}
          />
        ))}
      </nav>
      <p className={`${styles.exams} ${parts.tags}`}>
        <ExamTags exams={exams} />
      </p>
      <h1 className={styles.title}>{title}</h1>

      {/* biome-ignore lint/a11y/useKeyWithClickEvents: キーボードでは Esc で閉じる。 */}
      <dialog
        ref={list}
        className={styles.list}
        aria-label="話の一覧"
        onClick={(event) => {
          // 一覧の外側を押したときは、dialog 自身に届く。
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div>
          <h2>
            <ChapterBadge chapter={chapter} />
            {chapter}章　{chapterTitle}
          </h2>
          <ol>
            {lessons.map((other) => (
              <li key={other.id}>
                <button
                  type="button"
                  aria-current={other.id === id ? "page" : undefined}
                  onClick={() => open(other.id)}
                >
                  <span>{other.number}</span>
                  <b>{other.title}</b>
                  {study.read.has(other.id) && (
                    <>
                      <span className={styles.spoken}>読んだ</span>
                      <CheckIcon />
                    </>
                  )}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </dialog>
    </header>
  );
}
