import { useId } from "react";
import type { Control } from "../../core/figure";
import { each } from "../each";
import styles from "./controls.module.css";
import { SwitchFace } from "./switches";

type Act<State> = (next: State) => void;
type Of<State, Kind extends Control<State>["kind"]> = Extract<Control<State>, { kind: Kind }>;

export function SwitchRow<State>({
  switches,
  act,
}: Pick<Of<State, "switches">, "switches"> & { act: Act<State> }) {
  return (
    <div className={styles.switches} data-many={switches.length > 4}>
      {each(switches, ({ label, caption, on, recent, to }) => (
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label={label}
          data-recent={recent}
          onClick={() => act(to)}
        >
          <SwitchFace caption={caption} on={on} />
        </button>
      ))}
    </div>
  );
}

function Slider<State>({ control, act }: { control: Of<State, "slider">; act: Act<State> }) {
  const id = useId();
  const { label, min, max, by, value, text, to } = control;
  return (
    <div className={styles.slider}>
      <label htmlFor={id}>{label}</label>
      {/* 値は、つまみの aria-valuetext で読み上げる。 */}
      <span aria-hidden="true">{text}</span>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={by}
        value={value}
        aria-valuetext={text}
        onChange={(event) => act(to(event.currentTarget.valueAsNumber))}
      />
    </div>
  );
}

function TextField<State>({ control, act }: { control: Of<State, "text">; act: Act<State> }) {
  const id = useId();
  const { label, value, maxLength, to } = control;
  return (
    <div className={styles.text}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="text"
        value={value}
        maxLength={maxLength}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        onChange={(event) => act(to(event.currentTarget.value))}
      />
    </div>
  );
}

function Walk<State>({ control, act }: { control: Of<State, "walk">; act: Act<State> }) {
  const { at, last, next, to } = control;
  return (
    <div className={styles.walk}>
      <button
        type="button"
        aria-disabled={at === 0}
        onClick={() => {
          if (at > 0) act(to(at - 1));
        }}
      >
        1歩戻す
      </button>
      <span>
        {at} / {last}
      </span>
      <button
        className={styles.main}
        type="button"
        aria-disabled={at === last}
        onClick={() => {
          if (at < last) act(to(at + 1));
        }}
      >
        {next ?? "ここまで"}
      </button>
    </div>
  );
}

/** 図の下に置く、操作する部品。 */
export function ControlView<State>({ control, act }: { control: Control<State>; act: Act<State> }) {
  switch (control.kind) {
    case "buttons":
      return (
        <div className={styles.buttons}>
          {each(control.buttons, ({ label, to, disabled = false }) => (
            <button
              type="button"
              aria-disabled={disabled}
              onClick={() => {
                if (!disabled) act(to);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      );
    case "choices":
      return (
        <fieldset className={styles.choices}>
          <legend>{control.label}</legend>
          <div>
            {each(control.choices, ({ label, to, chosen }) => (
              <button type="button" aria-pressed={chosen} onClick={() => act(to)}>
                {label}
              </button>
            ))}
          </div>
        </fieldset>
      );
    case "slider":
      return <Slider control={control} act={act} />;
    case "text":
      return <TextField control={control} act={act} />;
    case "walk":
      return <Walk control={control} act={act} />;
    // 枠の側で、決まった場所に置く。
    case "press":
    case "switches":
      return null;
  }
}
