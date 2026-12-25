import { choose } from "../figure";
import type { Picture, Say } from "../picture";

const pictureOf = (last: readonly Say[], leaked: string): Picture => ({
  kind: "stack",
  pictures: [
    {
      kind: "talk",
      who: ["攻撃者", "店のサーバ", "社内の場所"],
      says: [[0, 1, "この住所の「画像」を表示して"], ...last],
    },
    { kind: "facts", facts: [["外に出た情報", leaked, "on"]] },
  ],
});

export default choose({
  goal: "画像の行き先に、社内の住所が入っています。行き先を絞る対策のあり、なしで、中身が外に出るかを見比べてください",
  label: "行ってよい場所",
  choices: [
    {
      name: "決めていない",
      picture: pictureOf(
        [
          [1, 2, "取りに行く"],
          [2, 1, "社員の名簿"],
          [1, 0, "取ってきました", "new"],
        ],
        "社員の名簿",
      ),
      result:
        "サーバは言われたとおりに取りに行きました。外からは届かない名簿が、攻撃者に渡ります。",
    },
    {
      name: "画像の置き場だけ",
      picture: pictureOf(
        [
          [1, 1, "許可した場所ではない", "new"],
          [1, 0, "表示できません"],
        ],
        "なし",
      ),
      result:
        "行き先が許可した場所にないので、取りに行く前に断りました。社内には、1回も通信していません。",
    },
  ],
});
