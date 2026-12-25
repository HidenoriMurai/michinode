import { choose } from "../figure";
import type { Picture } from "../picture";

type Row = readonly [string, string];

const pictureOf = (rows: readonly Row[], make: string): Picture => ({
  kind: "stack",
  pictures: [
    { kind: "table", head: ["すること", "だれがするか"], rows },
    { kind: "facts", facts: [["自分で作る部品", make, "on"]] },
  ],
});

const TASKS = [
  "支払いの画面",
  "カード会社とのやり取り",
  "カード番号を守ること",
  "使う約束を守ること",
];

const choiceOf = (name: string, who: readonly string[], result: string) => ({
  name,
  picture: pictureOf(
    TASKS.map((task, index): Row => [task, who[index] ?? ""]),
    `${who.slice(0, 3).filter((person) => person === "自分").length}つ`,
  ),
  result,
});

export default choose({
  goal: "支払いの仕組みを、自分で作る場合と、借りる場合で切り替えて、作る量と守る約束の違いを見てください",
  label: "支払いの仕組み",
  choices: [
    choiceOf(
      "自分で作る",
      ["自分", "自分", "自分", "なし"],
      "自由に作れますが、3つとも自分の仕事です。カード番号が漏れれば、その責任も自分にあります。",
    ),
    choiceOf(
      "APIを借りる",
      ["自分", "支払いの会社", "支払いの会社", "自分"],
      "作るのは画面だけになりました。その代わり、手数料や使い方の約束を守り、相手が止まれば支払いも止まります。",
    ),
  ],
});
