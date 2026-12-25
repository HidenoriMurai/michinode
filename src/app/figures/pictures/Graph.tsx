import type { CSSProperties } from "react";
import type { Picture } from "../../../core/picture";
import { each } from "../../each";
import styles from "./Graph.module.css";

/** 点と線。文字の大きさを変えないため、線だけをSVGで描き、点は上に重ねて置く。 */
export function Graph({ label, nodes, links, height }: Extract<Picture, { kind: "graph" }>) {
  const placeOf = (id: string) => nodes.find((node) => node.id === id)?.at ?? [0, 0];
  const linesOf = links.map((link) => {
    const [x1, y1] = placeOf(link.from);
    const [x2, y2] = placeOf(link.to);
    return { ...link, x1, y1, x2, y2 };
  });

  return (
    <div className={styles.graph} style={{ height }} role="img" aria-label={label}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {each(linesOf, ({ x1, y1, x2, y2, tone }) => (
          <line x1={x1} y1={y1} x2={x2} y2={y2} data-tone={tone} />
        ))}
      </svg>
      {each(linesOf, ({ x1, y1, x2, y2, text, tone, arrow }) => (
        <>
          {arrow && !text && (
            <span className={styles.head} data-tone={tone} style={headAt(x1, y1, x2, y2, height)} />
          )}
          {text && (
            <span
              className={styles.text}
              data-tone={tone}
              style={{ left: `${(x1 + x2) / 2}%`, top: `${(y1 + y2) / 2}%` }}
            >
              {arrow ? `${text}${arrowOf(x1, y1, x2, y2)}` : text}
            </span>
          )}
        </>
      ))}
      {each(nodes, ({ at: [x, y], text, note, tone }) => (
        <span className={styles.node} data-tone={tone} style={{ left: `${x}%`, top: `${y}%` }}>
          <b>{text}</b>
          {note && <small>{note}</small>}
        </span>
      ))}
    </div>
  );
}

/** 線の真ん中に置く、三角の向き。横の長さは画面の幅で変わるため、角度はCSSで求める。 */
function headAt(x1: number, y1: number, x2: number, y2: number, height: number): CSSProperties {
  const direction = { "--dx": x2 - x1, "--dy": `${((y2 - y1) * height) / 100}px` };
  return { left: `${(x1 + x2) / 2}%`, top: `${(y1 + y2) / 2}%`, ...direction } as CSSProperties;
}

/** 文字のある線の向きは、文字の矢印で伝える。 */
function arrowOf(x1: number, y1: number, x2: number, y2: number): string {
  if (Math.abs(x2 - x1) >= Math.abs(y2 - y1)) return x2 > x1 ? " →" : " ←";
  return y2 > y1 ? " ↓" : " ↑";
}
