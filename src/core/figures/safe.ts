import { choose } from "../figure";
import type { Picture } from "../picture";

const pictureOf = (happened: string, action: string, name: string, kept: string): Picture => ({
  kind: "stack",
  pictures: [
    {
      kind: "steps",
      steps: [
        ["起きたこと", happened],
        ["機械の動き", action],
      ],
      now: 1,
    },
    {
      kind: "facts",
      facts: [
        ["考え方", name, "on"],
        ["守ったもの", kept],
      ],
    },
  ],
});

export default choose({
  goal: "場面を切り替えて、壊れたときや間違えたときに、機械がどう動くかを見てください",
  label: "場面",
  choices: [
    {
      name: "踏切",
      picture: pictureOf("機械が故障した", "棒が下りたままになる", "フェールセーフ", "人の安全"),
      result: "通れなくて不便ですが、電車とはぶつかりません。壊れたら、安全なほうに止まります。",
    },
    {
      name: "飛行機",
      picture: pictureOf(
        "エンジンが1つ止まった",
        "残りのエンジンで飛び続ける",
        "フェールソフト",
        "飛び続けること",
      ),
      result: "空の上では、止まるほうが危険です。力は減りますが、近くの空港まで飛び続けます。",
    },
    {
      name: "電子レンジ",
      picture: pictureOf(
        "扉を開けたままボタンを押した",
        "動かない",
        "フールプルーフ",
        "使う人の安全",
      ),
      result:
        "壊れたのではなく、人が間違えた場面です。間違えても、危ないことが起きないように作ってあります。",
    },
  ],
});
