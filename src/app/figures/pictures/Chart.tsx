import type { Picture } from "../../../core/picture";
import { each } from "../../each";
import styles from "./Chart.module.css";

/** 折れ線と点。目盛りの数は、読み取る必要があるものだけを結果の文に書く。 */
export function Chart({ label, x, y, lines, dots = [] }: Extract<Picture, { kind: "chart" }>) {
  const across = (value: number) => ((value - x.min) / (x.max - x.min)) * 100;
  const up = (value: number) => 100 - ((value - y.min) / (y.max - y.min)) * 100;

  return (
    <div className={styles.chart}>
      <p className={styles.axis}>↑ {y.name}</p>
      <div className={styles.plot} role="img" aria-label={label}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {each(lines, ({ points, tone }) => (
            <polyline
              points={points.map(([px, py]) => `${across(px)},${up(py)}`).join(" ")}
              data-tone={tone}
            />
          ))}
        </svg>
        {each(dots, ([dx, dy, tone]) => (
          <i data-tone={tone} style={{ left: `${across(dx)}%`, top: `${up(dy)}%` }} />
        ))}
      </div>
      <p className={styles.axis} data-end="true">
        {x.name} →
      </p>
      {lines.length > 1 && (
        <ul className={styles.legend}>
          {each(lines, ({ name, tone }) => (
            <li data-tone={tone}>{name}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
