import { Component, type ReactNode, Suspense, use } from "react";
import type { FigureModel } from "../../core/figure";
import type { Frame } from "../../core/lesson";
import styles from "./Figure.module.css";
import { MovableFigure } from "./MovableFigure";
import { PictureView } from "./pictures/PictureView";

/** 動かす図の計算。1つずつ別のファイルに分け、その図がある話を開いたときに読み込む。 */
const FILES = import.meta.glob<FigureModel>("../../core/figures/*.ts", { import: "default" });
const loading = new Map<string, Promise<FigureModel>>();

function loadFigure(lesson: string): Promise<FigureModel> {
  const known = loading.get(lesson);
  if (known) return known;
  const load = FILES[`../../core/figures/${lesson}.ts`];
  const model = load ? load() : Promise.reject(new Error(`図 ${lesson} がありません`));
  loading.set(lesson, model);
  return model;
}

/** 図が壊れても、説明文と「つぎへ」は使えるようにする。 */
class FigureBoundary extends Component<
  { lesson: string; children: ReactNode },
  { failed: boolean }
> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  /** 話を開き直したときに、もう一度読み込む。伝える前に忘れると、読み込みをくり返してしまう。 */
  override componentDidCatch() {
    loading.delete(this.props.lesson);
  }

  override render() {
    return this.state.failed ? <p>この図を動かせませんでした</p> : this.props.children;
  }
}

function LoadedFigure({ lesson }: { lesson: string }) {
  return <MovableFigure model={use(loadFigure(lesson))} />;
}

type Props = Pick<Frame, "figure"> & { lesson: string };

export function Figure({ figure, lesson }: Props) {
  return (
    <div className={styles.figure}>
      {figure === "movable" ? (
        <FigureBoundary lesson={lesson}>
          <Suspense>
            <LoadedFigure lesson={lesson} />
          </Suspense>
        </FigureBoundary>
      ) : (
        <PictureView picture={figure} />
      )}
    </div>
  );
}
