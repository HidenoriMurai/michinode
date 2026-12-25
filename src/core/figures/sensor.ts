import { walk } from "../figure";
import type { Picture } from "../picture";

const TARGET = 26;
const START = 30;
/** 差が大きいほど強く動かす。1回で差の半分だけ近づく */
const powerOf = (gap: number) => (gap >= 4 ? "強く冷やす" : gap > 0 ? "弱く冷やす" : "止める");
const next = (room: number) => room - Math.ceil((room - TARGET) / 2);

const pictureOf = (room: number, before = room): Picture => ({
  kind: "stack",
  pictures: [
    {
      kind: "bars",
      max: 32,
      bars: [
        ["いまの室温", room, `${room}度`, "on"],
        ["設定した温度", TARGET, `${TARGET}度`],
      ],
    },
    {
      kind: "facts",
      facts: [
        ["設定との差", `${before - TARGET}度`],
        ["エアコンの動き", powerOf(before - TARGET)],
      ],
    },
  ],
});

const first = next(START);
const second = next(first);
const third = next(second);
const SUNNY = TARGET + 2;
const fourth = next(SUNNY);

export default walk({
  goal: "測る、比べる、動かすを1回ずつ行って、室温が設定した温度に近づくのを見てください",
  note: "温度の下がり方は、分かりやすくした例です。",
  start: {
    picture: pictureOf(START),
    result: `いまは${START}度で、設定より${START - TARGET}度高くなっています。`,
  },
  steps: [
    {
      next: "測って、動かす",
      picture: pictureOf(first, START),
      result: `差が${START - TARGET}度と大きいので、強く冷やしました。${first}度まで下がりました。`,
    },
    {
      next: "もう1回測る",
      picture: pictureOf(second, first),
      result: `差は${first - TARGET}度に縮んでいたので、弱く冷やしました。${second}度になりました。`,
    },
    {
      next: "もう1回測る",
      picture: pictureOf(third, second),
      result: `残りの1度も縮まり、設定した${third}度になりました。冷やしすぎないうちに止めます。`,
    },
    {
      next: "日が差してきた",
      picture: pictureOf(SUNNY),
      result: `部屋が${SUNNY}度に暖まりました。次に測ったときに、エアコンが自分で気づきます。`,
    },
    {
      next: "もう1回測る",
      picture: pictureOf(fourth, SUNNY),
      result: `また弱く冷やし始め、${fourth}度まで戻しました。測り続けているので、予想外のことにも合わせられます。`,
    },
  ],
});
