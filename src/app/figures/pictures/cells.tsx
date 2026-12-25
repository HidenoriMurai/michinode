import type { CSSProperties } from "react";
import type { Picture } from "../../../core/picture";
import { each } from "../../each";
import styles from "./cells.module.css";

export function Cells({ rows }: Extract<Picture, { kind: "cells" }>) {
  return (
    <div className={styles.rows}>
      {each(rows, ({ label, cells }) => (
        <div>
          {label && <p className={styles.label}>{label}</p>}
          <ol className={styles.cells} style={{ "--count": cells.length } as CSSProperties}>
            {each(cells, ([text, tone, caption]) => (
              <li data-tone={tone}>
                {caption && <span>{caption}</span>}
                <b>{text === "" ? "　" : text}</b>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}

/** 点の濃さは、明るい表示でも暗い表示でも同じ絵に見えるよう、決まった色で描く。 */
export function Pixels({ label, columns, pixels }: Extract<Picture, { kind: "pixels" }>) {
  const rows = Math.ceil(pixels.length / columns);
  return (
    <svg
      className={styles.pixels}
      viewBox={`0 0 ${columns} ${rows}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={label}
    >
      <rect width={columns} height={rows} fill="#fff" />
      {each(pixels, (darkness, index) => (
        <rect
          x={index % columns}
          y={Math.floor(index / columns)}
          width={1}
          height={1}
          fillOpacity={darkness}
        />
      ))}
    </svg>
  );
}

export function Tiles({ tiles, columns }: Extract<Picture, { kind: "tiles" }>) {
  return (
    <div>
      <div
        className={styles.tiles}
        style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}
        aria-hidden="true"
      >
        {each(
          tiles.flatMap(([, count, tone]) => Array.from({ length: count }, () => tone)),
          (tone) => (
            <i data-tone={tone} />
          ),
        )}
      </div>
      <ul className={styles.legend}>
        {each(tiles, ([text, count, tone]) => (
          <li>
            <i data-tone={tone} />
            {text} <b>{count}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
