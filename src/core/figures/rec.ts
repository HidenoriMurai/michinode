import { type TraceStep, trace } from "../figure";
import type { Picture } from "../picture";

const START = 11;

/** 呼び出しの重なり。いちばん右が、いま動いているもの */
function calls(stack: readonly number[]): Picture {
  return {
    kind: "cells",
    rows: [
      {
        label: "呼び出し中（右ほど新しい）",
        cells: stack.length
          ? stack.map((n, index) => [`toBin(${n})`, index === stack.length - 1 ? "on" : "off"])
          : [["なし", "off"]],
      },
    ],
  };
}

function* run(): Generator<TraceStep> {
  const stack: number[] = [];
  function* toBin(n: number): Generator<TraceStep, string> {
    stack.push(n);
    const small = n < 2;
    yield {
      line: 2,
      facts: [["n", String(n), "on"]],
      picture: calls([...stack]),
      result: small
        ? `${n}は2より小さいので、ここで止まります。`
        : `${n}は2より小さくないので、もっと小さい箱に任せます。`,
    };
    if (small) {
      yield {
        line: 3,
        facts: [
          ["n", String(n)],
          ["戻り値", `"${n}"`, "on"],
        ],
        picture: calls([...stack]),
        result: `答えの"${n}"を、呼んだ側に返します。ここから帰りです。`,
      };
      stack.pop();
      return String(n);
    }
    const [half, rest] = [Math.floor(n / 2), n % 2];
    yield {
      line: 5,
      facts: [
        ["n", String(n)],
        ["次に渡す値", String(half), "on"],
      ],
      picture: calls([...stack]),
      result: `${n}を2で割った商の${half}を渡して、自分をもう一度呼びます。答えが返るまで待ちます。`,
    };
    const inner = yield* toBin(half);
    const answer = `${inner}${rest}`;
    yield {
      line: 5,
      facts: [
        ["n", String(n)],
        ["余り", String(rest)],
        ["戻り値", `"${answer}"`, "on"],
      ],
      picture: calls([...stack]),
      result:
        n === START
          ? `"${inner}"が返り、余りの${rest}を付けました。${START}を2進数に直した答えは、"${answer}"です。`
          : `"${inner}"が返ってきました。余りの${rest}を後ろに付けて、"${answer}"を返します。`,
    };
    stack.pop();
    return answer;
  }
  yield* toBin(START);
}

export default trace({
  goal: "1行ずつ動かして、呼び出しが重なっていくのと、答えを持って戻ってくるのを見てください",
  lines: [
    "○文字列型: toBin(整数型: n)",
    "　if (n ＜ 2)",
    "　　return n を文字列にしたもの",
    "　else",
    "　　return toBin(n ÷ 2 の商) ＋ (n ÷ 2 の余り を文字列にしたもの)",
    "　endif",
  ],
  start: {
    facts: [["n", String(START)]],
    picture: calls([]),
    result: "11を渡して、2進数に直してもらいます。",
  },
  run: run(),
});
