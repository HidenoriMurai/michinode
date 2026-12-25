import { choose } from "../figure";
import type { Picture, Say } from "../picture";

const pictureOf = (says: readonly Say[], cart: string, kept: boolean): Picture => ({
  kind: "stack",
  pictures: [
    { kind: "talk", who: ["ブラウザ", "店のサーバ"], says },
    { kind: "screen", title: "カートのページ", lines: [[cart, kept ? "on" : "gone"]] },
  ],
});

export default choose({
  goal: "番号札があるときと、ないときで、次のページにカートの中身が残るかを見比べてください",
  label: "番号札（Cookie）",
  choices: [
    {
      name: "札なし",
      picture: pictureOf(
        [
          [0, 1, "帽子をカートに入れて"],
          [1, 0, "入れました"],
          [0, 1, "カートを見せて"],
          [1, 0, "どちら様ですか？"],
        ],
        "カートは空です",
        false,
      ),
      result: "サーバは、さっきの人だと分かりません。帽子を入れたのに、カートは空になりました。",
    },
    {
      name: "札あり",
      picture: pictureOf(
        [
          [0, 1, "帽子をカートに入れて"],
          [1, 0, "入れました。札 A7F3 をどうぞ", "new"],
          [0, 1, "カートを見せて（札 A7F3）", "new"],
          [1, 0, "札 A7F3 のカートはこれです"],
        ],
        "青い帽子　1個",
        true,
      ),
      result: "札の番号で、さっきの人だと分かりました。カートに帽子が残っています。",
    },
  ],
});
