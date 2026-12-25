import { choose } from "../figure";

const TRAFFIC = [
  "使っていない23番の窓口への通信",
  "古いソフトの弱点を突く、443番への通信",
  "検索欄にSQLの命令を混ぜた、443番への通信",
] as const;

/** `stops` は、その機械が止める通信の番号 */
const choiceOf = (name: string, stops: number, result: string) => ({
  name,
  picture: {
    kind: "table" as const,
    head: ["店に届いた通信", name],
    rows: TRAFFIC.map((traffic, index) => [traffic, index === stops ? "止めた" : "通した"]),
    on: [stops],
  },
  result,
});

export default choose({
  goal: "守る機械を1つ選んで、3種類の通信のうち、どれが止まるかを見てください",
  note: "それぞれの得意な所が分かるように、分かりやすくした例です。",
  label: "置いた機械",
  choices: [
    choiceOf(
      "ファイアウォール",
      0,
      "窓口の番号で止めました。443番は通すと決めてあるので、残りの2つは中へ入ります。",
    ),
    choiceOf(
      "IPS",
      1,
      "知られている攻撃の形と同じだったので、止めました。検索欄の中身までは、くわしく見ていません。",
    ),
    choiceOf(
      "WAF",
      2,
      "Webの中身を開けて、SQLの命令を見つけました。Web以外の通信は、見る相手ではありません。",
    ),
  ],
});
