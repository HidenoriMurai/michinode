import { press } from "../figure";
import type { Picture } from "../picture";

const ENVELOPES = [
  "イーサネットの封筒（次の機器）",
  "IPの封筒（最終の住所）",
  "TCPの封筒（窓口の番号）",
  "HTTP「商品をください」",
];

/** `opened` は、外側から何枚の封筒に触れたか */
const pictureOf = (place: string, tags: readonly string[], opened: number): Picture => ({
  kind: "stack",
  pictures: [
    { kind: "facts", facts: [["いまの場所", place]] },
    {
      kind: "nest",
      layers: ENVELOPES.map((name, index) => [name, tags[index] ?? ""] as const),
      shut: opened,
    },
  ],
});

export default press({
  goal: "封筒は、途中の中継役「ルータ」に着いたところです。先へ回して、開ける深さの違いを見てください",
  button: "受け取る側へ回す",
  before: {
    picture: pictureOf("途中のルータ", ["開ける", "宛先を見る", "見ない", "見ない"], 2),
    result: "ルータは、IPの封筒の宛先を見るだけです。それより中は見ずに、次へ回します。",
  },
  after: {
    picture: pictureOf("受け取る側", ["開ける", "開ける", "開ける", "読む"], ENVELOPES.length),
    result: "受け取る側は、外側から順に全部開けて、中身を読みます。",
  },
});
