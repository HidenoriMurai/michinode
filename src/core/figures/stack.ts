import type { FigureModel } from "../figure";
import type { Picture } from "../picture";

const ITEMS = ["A", "B", "C", "D"] as const;

type Line = { inside: readonly string[]; out: readonly string[] };
type State = { put: number; stack: Line; queue: Line; last: "put" | "take" | null };

const EMPTY: Line = { inside: [], out: [] };

const add = ({ inside, out }: Line, item: string): Line => ({ inside: [...inside, item], out });
const takeLast = ({ inside, out }: Line): Line => ({
  inside: inside.slice(0, -1),
  out: [...out, ...inside.slice(-1)],
});
const takeFirst = ({ inside, out }: Line): Line => ({
  inside: inside.slice(1),
  out: [...out, ...inside.slice(0, 1)],
});

/** `next` は、次に出てくるものの場所 */
function pictureOf({ inside, out }: Line, next: number): Picture {
  const none = [["なし", "off"]] as const;
  return {
    kind: "cells",
    rows: [
      {
        label: "中",
        cells: inside.length
          ? inside.map((item, index) => [item, index === next ? "on" : undefined])
          : none,
      },
      { label: "出てきた順", cells: out.length ? out.map((item) => [item]) : none },
    ],
  };
}

function resultOf({ stack, queue, last }: State): string {
  if (last === null) return "どちらも空です。まず、いくつか入れます。";
  if (last === "put") {
    return `${stack.inside.at(-1)}を入れました。次に出るのは、スタックは${stack.inside.at(-1)}、キューは${queue.inside[0]}です。`;
  }
  const [fromStack, fromQueue] = [stack.out.at(-1), queue.out.at(-1)];
  return fromStack === fromQueue
    ? `どちらからも${fromStack}が出ました。`
    : `スタックからは最後に入れた${fromStack}、キューからは先に入れた${fromQueue}が出ました。`;
}

const stack: FigureModel<State> = {
  goal: "3つ入れてから1つずつ取り出して、出てくる順番を見比べてください",
  initial: { put: 0, stack: EMPTY, queue: EMPTY, last: null },
  view: (state) => {
    const item = ITEMS[state.put];
    const isEmpty = state.stack.inside.length === 0;
    return {
      picture: {
        kind: "side",
        sides: [
          {
            title: "スタック",
            note: "右から出る",
            picture: pictureOf(state.stack, state.stack.inside.length - 1),
          },
          { title: "キュー", note: "左から出る", picture: pictureOf(state.queue, 0) },
        ],
      },
      result: resultOf(state),
      controls: [
        {
          kind: "buttons",
          buttons: [
            {
              label: item ? `${item}を入れる` : "全部入れた",
              disabled: !item,
              to: item
                ? {
                    put: state.put + 1,
                    stack: add(state.stack, item),
                    queue: add(state.queue, item),
                    last: "put",
                  }
                : state,
            },
            {
              label: "1つ取り出す",
              disabled: isEmpty,
              to: isEmpty
                ? state
                : {
                    put: state.put,
                    stack: takeLast(state.stack),
                    queue: takeFirst(state.queue),
                    last: "take",
                  },
            },
          ],
        },
      ],
    };
  },
};

export default stack;
