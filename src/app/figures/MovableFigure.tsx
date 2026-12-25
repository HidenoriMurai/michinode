import { useState } from "react";
import type { Control, FigureModel } from "../../core/figure";
import { ControlView, SwitchRow } from "./controls";
import styles from "./MovableFigure.module.css";
import { PictureView } from "./pictures/PictureView";

function isPress<State>(control: Control<State>) {
  return control.kind === "press";
}

/**
 * 動かす図の共通の枠。どの図も、試すこと、図、結果、操作、「最初に戻す」を同じ順に並べる。
 * ボタンが1つだけの図では、同じボタンが「最初に戻す」に変わる。
 */
export function MovableFigure({ model }: { model: FigureModel }) {
  const [state, setState] = useState(model.initial);
  const { picture, result, controls } = model.view(state);
  const press = controls.find(isPress);

  return (
    <>
      <p className={styles.goal}>
        <span>試すこと</span>
        {model.goal}
      </p>
      {controls.map(
        (control) =>
          control.kind === "switches" && (
            <SwitchRow key="switches" switches={control.switches} act={setState} />
          ),
      )}
      <PictureView picture={picture} />
      <p className={styles.result} role="status">
        {result}
      </p>
      {controls
        .filter(({ kind }) => kind !== "switches" && kind !== "press")
        .map((control) => (
          <ControlView
            key={"label" in control ? control.label : control.kind}
            control={control}
            act={setState}
          />
        ))}
      <button
        className={press ? styles.press : styles.reset}
        type="button"
        onClick={() => setState(press ? press.to : model.initial)}
      >
        {press ? press.label : "最初に戻す"}
      </button>
      {model.note && <p className={styles.note}>{model.note}</p>}
    </>
  );
}
