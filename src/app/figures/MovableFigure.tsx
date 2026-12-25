import { type ReactNode, useState } from "react";
import type { FigureModel } from "../../core/figures/figure";
import styles from "./MovableFigure.module.css";

type Props<State, Action> = {
  model: FigureModel<State, Action>;
  children: (state: State, act: (action: Action) => void) => ReactNode;
};

/** 動かす図の共通の枠。どの図も、試すこと、図、結果、「最初に戻す」を同じ順に並べる。 */
export function MovableFigure<State, Action>({ model, children }: Props<State, Action>) {
  const [state, setState] = useState(model.initial);

  return (
    <>
      <p className={styles.goal}>
        <span>試すこと</span>
        {model.goal}
      </p>
      {children(state, (action) => setState((current) => model.step(current, action)))}
      <p className={styles.result} role="status">
        {model.result(state)}
      </p>
      <button className={styles.reset} type="button" onClick={() => setState(model.initial)}>
        最初に戻す
      </button>
    </>
  );
}
