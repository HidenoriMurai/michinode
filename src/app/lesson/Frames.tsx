import { Activity, createElement, useEffect } from "react";
import type { Lesson } from "../../core/lesson";
import { Figure } from "../figures/Figure";
import styles from "./Frames.module.css";
import { focusWhenShown } from "./focus";

/** 【 】で囲んだ、大事な言葉を太字にする。 */
function Explanation({ text }: { text: string }) {
  const parts = text
    .split(/【(.+?)】/)
    .map((part, index) => (index % 2 ? createElement("b", null, part) : part));
  return createElement("p", { className: styles.text }, ...parts);
}

type Props = {
  lesson: Pick<Lesson, "id" | "frames">;
  /** 今のコマ。0から数える */
  position: number;
  onMove: (position: number) => void;
  onFinish: () => void;
};

/**
 * 1話のコマ。全部のコマを裏で用意し、今のコマだけを見せる。
 * 開いたときに図を待たずに済み、コマを移っても図の状態が残る。
 */
export function Frames({ lesson: { id, frames }, position, onMove, onFinish }: Props) {
  const isFirst = position === 0;
  const isLast = position === frames.length - 1;

  function goBack() {
    if (!isFirst) onMove(position - 1);
  }

  function goForward() {
    if (isLast) onFinish();
    else onMove(position + 1);
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.repeat) return;
      // つまみや入力欄の操作には、矢印キーを横取りしない。
      if (event.target instanceof Element && event.target.closest("input, select, textarea"))
        return;
      if (document.querySelector("dialog[open]")) return;
      if (event.key === "ArrowLeft") goBack();
      else if (event.key === "ArrowRight") goForward();
      else return;
      event.preventDefault();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <>
      <main className={styles.main} ref={focusWhenShown} tabIndex={-1}>
        {frames.map(({ text, figure }, index) => (
          <Activity key={text} mode={index === position ? "visible" : "hidden"}>
            <div className={styles.frame}>
              <Figure figure={figure} lesson={id} />
              <Explanation text={text} />
            </div>
          </Activity>
        ))}
      </main>
      <footer className={styles.footer}>
        <p className={styles.spoken} role="status">
          {frames.length}コマのうち{position + 1}コマ目
        </p>
        <nav className={styles.dots} aria-label="この話のコマ">
          {frames.map(({ text }, index) => (
            <button
              key={text}
              type="button"
              aria-label={`${frames.length}コマのうち${index + 1}コマ目`}
              aria-current={index === position ? "step" : undefined}
              onClick={() => onMove(index)}
            />
          ))}
        </nav>
        <div className={styles.steps}>
          <button className={styles.back} type="button" aria-disabled={isFirst} onClick={goBack}>
            もどる
          </button>
          <button className={styles.next} type="button" onClick={goForward}>
            {isLast ? "まとめを見る" : "つぎへ"}
          </button>
        </div>
      </footer>
    </>
  );
}
