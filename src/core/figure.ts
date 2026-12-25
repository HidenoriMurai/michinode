import type { Fact, Picture } from "./picture";

type Press<State> = { label: string; to: State };

/** 操作する部品。押したり動かしたりした後の状態を、そのまま持つ。 */
export type Control<State> =
  /** ボタン1つだけの図。押した後は、同じボタンが「最初に戻す」に変わる。 */
  | ({ kind: "press" } & Press<State>)
  | { kind: "buttons"; buttons: readonly (Press<State> & { disabled?: boolean | undefined })[] }
  /** どれか1つを選ぶ */
  | { kind: "choices"; label: string; choices: readonly (Press<State> & { chosen: boolean })[] }
  /** 図の一部になるスイッチ。図のすぐ上に並べる。 */
  | {
      kind: "switches";
      switches: readonly (Press<State> & {
        caption: string;
        on: boolean;
        recent?: boolean | undefined;
      })[];
    }
  | {
      kind: "slider";
      label: string;
      min: number;
      max: number;
      by: number;
      value: number;
      text: string;
      to: (value: number) => State;
    }
  | {
      kind: "text";
      label: string;
      value: string;
      maxLength: number;
      to: (value: string) => State;
    }
  /** 1歩ずつ。`next` は次に起きること。最後まで来たら書かない。 */
  | {
      kind: "walk";
      at: number;
      last: number;
      next?: string | undefined;
      to: (at: number) => State;
    };

export type FigureView<State> = {
  picture: Picture;
  /** 何が起きたか。1〜2文で書く。正解や間違いとは書かない。 */
  result: string;
  controls: readonly Control<State>[];
};

/** 動かす図の計算。同じ状態なら、いつも同じ絵と文になる。 */
export type FigureModel<State = unknown> = {
  /** 試すこと。どこを見ればよいかを1〜2文で書く。 */
  goal: string;
  /** 分かりやすくするために省いたこと */
  note?: string | undefined;
  initial: State;
  view(state: State): FigureView<State>;
};

type Scene = { picture: Picture; result: string };
type Text = { goal: string; note?: string | undefined };

const textOf = ({ goal, note }: Text): Text => ({ goal, note });

/** ボタンを1回押すと変化が起きる図 */
export function press(
  figure: Text & { button: string; before: Scene; after: Scene },
): FigureModel<boolean> {
  return {
    ...textOf(figure),
    initial: false,
    view: (pressed) =>
      pressed
        ? { ...figure.after, controls: [] }
        : {
            ...figure.before,
            controls: [{ kind: "press", label: figure.button, to: true }],
          },
  };
}

/** いくつかから1つを選んで、違いを見る図 */
export function choose(
  figure: Text & { label: string; choices: readonly (Scene & { name: string })[] },
): FigureModel<number> {
  return {
    ...textOf(figure),
    initial: 0,
    view: (chosen) => ({
      ...sceneAt(figure.choices, chosen),
      controls: [
        {
          kind: "choices",
          label: figure.label,
          choices: figure.choices.map(({ name }, index) => ({
            label: name,
            to: index,
            chosen: index === chosen,
          })),
        },
      ],
    }),
  };
}

/** つまみを動かすと、結果が続けて変わる図 */
export function slide(
  figure: Text & {
    label: string;
    min: number;
    max: number;
    by?: number;
    start: number;
    text: (value: number) => string;
    scene: (value: number) => Scene;
  },
): FigureModel<number> {
  const { label, min, max, by = 1, start } = figure;
  return {
    ...textOf(figure),
    initial: start,
    view: (value) => ({
      ...figure.scene(value),
      controls: [
        {
          kind: "slider",
          label,
          min,
          max,
          by,
          value,
          text: figure.text(value),
          to: (next) => next,
        },
      ],
    }),
  };
}

/** 1歩ずつ進める図。`next` には、その場面に進むボタンの文字を書く。 */
export function walk(
  figure: Text & { start: Scene; steps: readonly (Scene & { next: string })[] },
): FigureModel<number> {
  const scenes: readonly Scene[] = [figure.start, ...figure.steps];
  return {
    ...textOf(figure),
    initial: 0,
    view: (at) => {
      const following = figure.steps[at];
      return {
        ...sceneAt(scenes, at),
        controls: [
          {
            kind: "walk",
            at,
            last: figure.steps.length,
            next: following?.next,
            to: (next) => next,
          },
        ],
      };
    },
  };
}

function sceneAt(scenes: readonly Scene[], index: number): Scene {
  const scene = scenes[index];
  if (!scene) throw new RangeError(`scene ${index} is missing`);
  return { picture: scene.picture, result: scene.result };
}

/** `line` 行目を動かした後の、箱の中身と、起きたこと */
export type TraceStep = {
  line: number;
  facts: readonly Fact[];
  result: string;
  picture?: Picture | undefined;
};

/** プログラムを1行ずつ動かす図 */
export function trace(
  figure: Text & {
    lines: readonly string[];
    /** 1行も動かしていないときの、箱の中身と、起きたこと */
    start: Omit<TraceStep, "line">;
    run: Iterable<TraceStep>;
    /** ボタンの文字。書かなければ「○行目を動かす」 */
    next?: (line: number) => string;
  },
): FigureModel<number> {
  const { lines, start, next = (line) => `${line}行目を動かす` } = figure;
  const programAt = ({ facts, picture }: Omit<TraceStep, "line">, now?: number): Picture => {
    const program: Picture = {
      kind: "program",
      lines,
      facts,
      now,
    };
    return picture ? { kind: "stack", pictures: [picture, program] } : program;
  };
  const steps = [...figure.run].map((step) => ({
    next: next(step.line),
    picture: programAt(step, step.line - 1),
    result: step.result,
  }));
  return walk({
    ...textOf(figure),
    start: { picture: programAt(start), result: start.result },
    steps,
  });
}
