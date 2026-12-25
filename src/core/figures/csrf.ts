import { choose } from "../figure";
import type { Picture, Say } from "../picture";

const pictureOf = (last: readonly Say[], status: string): Picture => ({
  kind: "stack",
  pictures: [
    {
      kind: "talk",
      who: ["ブラウザ", "罠のページ", "店のサイト"],
      says: [[1, 0, "店に「退会」を送れ"], ...last],
    },
    { kind: "facts", facts: [["あなたの会員登録", status, "on"]] },
  ],
});

export default choose({
  goal: "罠のページを開いてしまいました。合言葉のあり、なしで、「退会」が店に通るかを見比べてください",
  label: "店のページの合言葉",
  choices: [
    {
      name: "合言葉なし",
      picture: pictureOf(
        [
          [0, 2, "退会します（札付き）", "new"],
          [2, 0, "退会を受け付けました"],
        ],
        "消えた",
      ),
      result: "札が自動で付くので、店は本人が押したと思いました。退会が通ってしまいます。",
    },
    {
      name: "合言葉あり",
      picture: pictureOf(
        [
          [0, 2, "退会します（札付き、合言葉なし）", "new"],
          [2, 2, "合言葉がない。店のページからではない"],
          [2, 0, "受け付けません"],
        ],
        "残っている",
      ),
      result:
        "札は付いていますが、合言葉がありません。店のページから送られたものではないと分かり、断りました。",
    },
  ],
});
