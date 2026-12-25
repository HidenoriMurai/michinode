import { walk } from "../figure";
import type { Picture } from "../picture";

const PARTS = [
  ["設問", "動いていたプログラムを特定できなかった理由は？"],
  ["本文の手がかり1", "担当者は、すぐにPCの電源を切った"],
  ["本文の手がかり2", "調査では、動いていたプログラムを特定できなかった"],
  ["間をつなぐ知識", "メモリの内容は、電源を切ると消える"],
  ["答え", "電源を切ったので、メモリの証拠が消えたから"],
] as const;

const pictureOf = (done: number): Picture => ({
  kind: "table",
  head: ["開いたもの", "書いてあること"],
  rows: PARTS.map(([name, text], index) => [name, index < done ? text : "？"]),
  ...(done ? { on: [done - 1] } : {}),
});

export default walk({
  goal: "設問、手がかり、知識を1つずつ開いて、答えがつながっていくのを見てください",
  note: "この話のために作った、短い例です。",
  start: { picture: pictureOf(0), result: "まだ、何も開いていません。まず設問から読みます。" },
  steps: [
    {
      next: "設問を読む",
      picture: pictureOf(1),
      result: "探すものが決まりました。「特定できなかった」につながる事実を、本文から探します。",
    },
    {
      next: "手がかりを1つ見つける",
      picture: pictureOf(2),
      result: "本文の前のほうに、気になる行動がありました。まだ、理由かどうかは分かりません。",
    },
    {
      next: "離れた手がかりを見つける",
      picture: pictureOf(3),
      result:
        "ずっと後ろに、設問と同じ言葉が出てきました。2つの文は、原因と結果になっていそうです。",
    },
    {
      next: "知識でつなぐ",
      picture: pictureOf(4),
      result: "電源とメモリの関係だけは、本文に書いてありません。ここが、覚えておく知識です。",
    },
    {
      next: "聞かれた形で答える",
      picture: pictureOf(5),
      result: "理由を聞かれたので、「〜から」で終えました。使った言葉は、ほとんど本文にあります。",
    },
  ],
});
