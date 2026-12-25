import { Component, type ComponentType, lazy, type ReactNode, Suspense } from "react";
import type { FigureId, Frame } from "../../core/lesson";
import styles from "./Figure.module.css";
import { PictureView } from "./PictureView";

/** 動かす図。その図がある話を開いたときに読み込む。 */
const MOVABLE_FIGURES: Record<FigureId, ComponentType> = {
  bits: lazy(() => import("./BitsFigure")),
};

/** 図が壊れても、説明文と「つぎへ」は使えるようにする。 */
class FigureBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    return this.state.failed ? <p>この図を動かせませんでした</p> : this.props.children;
  }
}

function MovableView({ id }: { id: FigureId }) {
  const Movable = MOVABLE_FIGURES[id];
  return (
    <FigureBoundary>
      <Suspense>
        <Movable />
      </Suspense>
    </FigureBoundary>
  );
}

export function Figure({ figure }: Pick<Frame, "figure">) {
  return (
    <div className={styles.figure}>
      {figure.kind === "movable" ? (
        <MovableView id={figure.id} />
      ) : (
        <PictureView picture={figure} />
      )}
    </div>
  );
}
