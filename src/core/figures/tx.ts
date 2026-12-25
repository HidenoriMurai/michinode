import { choose } from "../figure";
import type { Picture } from "../picture";

const pictureOf = (last: readonly [string, string], stock: string): Picture => ({
  kind: "stack",
  pictures: [
    {
      kind: "steps",
      steps: [["在庫を3つ減らす", "10個 → 7個"], ["停電", "注文の記録は、まだ書いていない"], last],
      now: 1,
    },
    {
      kind: "facts",
      facts: [
        ["在庫", stock, "on"],
        ["注文の記録", "なし"],
      ],
    },
  ],
});

export default choose({
  goal: "注文の途中で停電します。ひとまとめにしたときと、しないときで、記録が食い違うかを見比べてください",
  label: "2つの処理を",
  choices: [
    {
      name: "ばらばらに行う",
      picture: pictureOf(["電源が戻る", "そのまま再開する"], "7個"),
      result: "在庫は3つ減ったのに、注文の記録がありません。2つの記録が食い違いました。",
    },
    {
      name: "ひとまとめにする",
      picture: pictureOf(["電源が戻る", "途中の分を取り消す"], "10個"),
      result:
        "途中だったので、全部なかったことになりました。在庫は10個に戻り、記録と合っています。",
    },
  ],
});
