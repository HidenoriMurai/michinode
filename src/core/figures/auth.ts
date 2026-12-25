import { choose } from "../figure";
import type { Picture, Say } from "../picture";

const pictureOf = (says: readonly Say[], line: string, shown: boolean): Picture => ({
  kind: "stack",
  pictures: [
    { kind: "talk", who: ["ログイン中の佐藤さん", "店のサーバ"], says },
    { kind: "screen", title: "注文 10235", lines: [[line, shown ? "on" : undefined]] },
  ],
});

export default choose({
  goal: "佐藤さんが、注文番号を1つ変えて開きました。確認のあり、なしで、他人の注文が見えるかを見比べてください",
  label: "「この人が見てよいか」の確認",
  choices: [
    {
      name: "確認なし",
      picture: pictureOf(
        [
          [0, 1, "注文 10234 を見せて"],
          [1, 0, "どうぞ"],
          [0, 1, "注文 10235 を見せて", "new"],
          [1, 0, "どうぞ"],
        ],
        "鈴木さん　釣りセット　大阪へ配送",
        true,
      ),
      result: "ログインしているかだけを見ているので、鈴木さんの注文が見えてしまいました。",
    },
    {
      name: "確認あり",
      picture: pictureOf(
        [
          [0, 1, "注文 10234 を見せて"],
          [1, 0, "どうぞ"],
          [0, 1, "注文 10235 を見せて", "new"],
          [1, 1, "持ち主は鈴木さん。佐藤さんではない"],
          [1, 0, "見られません"],
        ],
        "この注文は見られません",
        false,
      ),
      result:
        "注文の持ち主を確かめたので、断れました。番号を変えられても、他人の注文は見えません。",
    },
  ],
});
