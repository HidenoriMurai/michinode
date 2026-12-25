import { bits, formula, isOn, WEIGHTS } from "../../core/figures/bits";
import styles from "./BitsFigure.module.css";
import { MovableFigure } from "./MovableFigure";
import { Sum, SwitchFace } from "./switches";

/** 8個のスイッチを切り替えて、数を作る。 */
export default function BitsFigure() {
  return (
    <MovableFigure model={bits}>
      {(state, press) => (
        <>
          <div className={styles.switches}>
            {WEIGHTS.map((weight) => (
              <button
                key={weight}
                type="button"
                role="switch"
                aria-checked={isOn(state, weight)}
                aria-label={`${weight}のスイッチ`}
                data-pressed={weight === state.pressed}
                onClick={() => press(weight)}
              >
                <SwitchFace caption={String(weight)} on={isOn(state, weight)} />
              </button>
            ))}
          </div>
          <Sum formula={formula(state)} total={state.total} />
        </>
      )}
    </MovableFigure>
  );
}
