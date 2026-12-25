import type { Picture } from "../../core/lesson";
import styles from "./PictureView.module.css";
import { Sum, SwitchFace } from "./switches";

/** 見る図 */
export function PictureView({ picture }: { picture: Picture }) {
  switch (picture.kind) {
    case "switches":
      return (
        <>
          <div className={styles.switches}>
            {picture.switches.map(({ caption, on }) => (
              <SwitchFace key={caption} caption={caption} on={on} />
            ))}
          </div>
          {picture.sum && <Sum {...picture.sum} />}
        </>
      );
    case "bars": {
      const longest = Math.max(...picture.bars.map(({ value }) => value));
      return (
        <ul className={styles.bars}>
          {picture.bars.map(({ label, value, text }) => (
            <li key={label}>
              <span>{label}</span>
              <span className={styles.track}>
                <span style={{ width: `${(value / longest) * 100}%` }} />
              </span>
              <b>{text}</b>
            </li>
          ))}
        </ul>
      );
    }
    case "steps":
      return (
        <ol className={styles.steps}>
          {picture.steps.map(({ title, note }) => (
            <li key={title}>
              <b>{title}</b>
              <span>{note}</span>
            </li>
          ))}
        </ol>
      );
  }
}
