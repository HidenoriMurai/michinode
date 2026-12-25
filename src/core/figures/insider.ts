import { choose } from "../figure";
import type { Picture } from "../picture";

const pictureOf = (
  rows: readonly (readonly [string, string, string])[],
  on: readonly number[],
): Picture => ({
  kind: "table",
  head: ["だれが", "会員の名簿", "給料の表"],
  rows,
  on,
});

export default choose({
  goal: "「必要な権限だけにする」のあり、なしで、辞めた人や担当外の人が開けるファイルを見比べてください",
  label: "必要な権限だけにする",
  choices: [
    {
      name: "なし",
      picture: pictureOf(
        [
          ["先月辞めた佐藤さん", "開ける", "開ける"],
          ["配送の鈴木さん", "開ける", "開ける"],
          ["経理の田中さん", "開ける", "開ける"],
        ],
        [0],
      ),
      result:
        "辞めた佐藤さんまで、名簿も給料の表も開けます。持ち出されても、だれか分かりにくくなります。",
    },
    {
      name: "あり",
      picture: pictureOf(
        [
          ["先月辞めた佐藤さん", "開けない", "開けない"],
          ["配送の鈴木さん", "配送先だけ", "開けない"],
          ["経理の田中さん", "開けない", "開ける"],
        ],
        [1, 2],
      ),
      result:
        "それぞれ、仕事で使うものだけになりました。佐藤さんの鍵は、辞めた日に止めてあります。",
    },
  ],
});
