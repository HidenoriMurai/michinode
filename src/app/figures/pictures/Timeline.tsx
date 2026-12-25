import type { Picture } from "../../../core/picture";
import { each } from "../../each";
import styles from "./Timeline.module.css";

/** 時間の帯。左から右へ時間が進む。 */
export function Timeline({ length, rows, legend = [] }: Extract<Picture, { kind: "timeline" }>) {
  const share = (value: number) => `${(value / length) * 100}%`;
  return (
    <div className={styles.timeline}>
      {each(rows, ({ label, bars }) => (
        <div className={styles.row}>
          <span>{label}</span>
          <div className={styles.track}>
            {each(bars, ([start, size, text, tone]) => (
              <span data-tone={tone} style={{ left: share(start), width: share(size) }}>
                {text}
              </span>
            ))}
          </div>
        </div>
      ))}
      {legend.length > 0 && (
        <ul className={styles.legend}>
          {each(legend, ([text, tone]) => (
            <li>
              <i data-tone={tone} />
              {text}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
