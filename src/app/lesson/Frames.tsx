import { Activity, createElement, useEffect, useState } from "react";
import type { Frame } from "../../core/lesson";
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

type Props = { frames: readonly Frame[]; onFinish: () => void };

/**
 * 1話のコマ。全部のコマを裏で用意し、今のコマだけを見せる。
 * 開いたときに図を待たずに済み、コマを移っても図の状態が残る。
 */
export function Frames({ frames, onFinish }: Props) {
  const [position, setPosition] = useState(0);
  const isFirst = position === 0;
  const isLast = position === frames.length - 1;

  function goTo(next: number) {
    window.scrollTo(0, 0);
    setPosition(next);
  }

  function goBack() {
    if (!isFirst) goTo(position - 1);
  }

  function goForward() {
    if (isLast) onFinish();
    else goTo(position + 1);
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.repeat) return;
      // つまみや入力欄の操作には、矢印キーを横取りしない。
      if (event.target instanceof Element && event.target.closest("input, select, textarea"))
        return;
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
              <Figure figure={figure} />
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
              onClick={() => goTo(index)}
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
