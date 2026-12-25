import styles from "./switches.module.css";

/** 1個のスイッチの絵。見る図と動かす図で、同じ絵を使う。 */
export function SwitchFace({ caption, on }: { caption: string; on: boolean }) {
  return (
    <span className={styles.face} data-on={on}>
      <span>{caption}</span>
      <span className={styles.lever} />
      <b>{on ? 1 : 0}</b>
    </span>
  );
}

/** 「入」の重さの足し算。`formula` が空なら、数だけを見せる。 */
export function Sum({ formula, total }: { formula: string; total: number }) {
  return (
    <p className={styles.sum}>
      <span>{formula ? `${formula} ＝` : "数は"}</span>
      <b>{total}</b>
    </p>
  );
}
