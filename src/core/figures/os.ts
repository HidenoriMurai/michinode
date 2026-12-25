import { walk } from "../figure";
import type { Fact, Picture } from "../picture";

const NAMES = ["メール", "ブラウザ", "音楽"] as const;
type Name = (typeof NAMES)[number];
type Status = "実行可能" | "実行" | "待ち";

const TURNS: readonly { runs: Name; waits: readonly Name[]; result: string }[] = [
  { runs: "メール", waits: [], result: "メールが動きました。ほかの2つは、順番待ちです。" },
  { runs: "ブラウザ", waits: [], result: "ブラウザに交代しました。ページの読み込みを頼みます。" },
  {
    runs: "音楽",
    waits: ["ブラウザ"],
    result: "ブラウザは、読み込みが終わるまで待ちです。その間に、音楽が動きました。",
  },
  {
    runs: "メール",
    waits: ["ブラウザ"],
    result: "ブラウザはまだ待ちなので、飛ばしてメールの番になりました。",
  },
  {
    runs: "音楽",
    waits: [],
    result: "読み込みが終わり、割込みで知らせが入りました。ブラウザは、順番待ちの列に戻ります。",
  },
  { runs: "メール", waits: [], result: "ブラウザより先に並んでいた、メールが動きました。" },
  { runs: "ブラウザ", waits: [], result: "ブラウザの番が来て、続きから動きました。" },
];

function pictureOf(time: number): Picture {
  const now = TURNS[time - 1];
  const statusOf = (name: Name): Status =>
    now?.runs === name ? "実行" : now?.waits.includes(name) ? "待ち" : "実行可能";
  return {
    kind: "stack",
    pictures: [
      {
        kind: "timeline",
        length: TURNS.length,
        rows: NAMES.map((name) => ({
          label: name,
          bars: TURNS.slice(0, time).flatMap(({ runs }, at) =>
            runs === name ? [[at, 1, String(at + 1), "on"] as const] : [],
          ),
        })),
      },
      {
        kind: "facts",
        facts: NAMES.map((name): Fact => {
          const status = statusOf(name);
          if (status === "実行") return [name, status, "on"];
          return status === "待ち" ? [name, status, "gone"] : [name, status];
        }),
      },
    ],
  };
}

export default walk({
  goal: "時間を1目盛りずつ送り、3つのプログラムが交代するのと、待ちに入るのを見てください",
  start: {
    picture: pictureOf(0),
    result: "3つとも順番待ち（実行可能）です。まだ、どれも動いていません。",
  },
  steps: TURNS.map(({ runs, result }, at) => ({
    next: `${runs}を動かす`,
    picture: pictureOf(at + 1),
    result,
  })),
});
