import { choose } from "../figure";

const PV = 500;

function choiceOf(name: string, ev: number, ac: number, result: string) {
  const index = (value: number) => String(Number(value.toFixed(2)));
  return {
    name,
    picture: {
      kind: "stack" as const,
      pictures: [
        {
          kind: "bars" as const,
          max: 600,
          bars: [
            ["PV　予定していた分", PV, `${PV}万円`] as const,
            ["EV　終えた分", ev, `${ev}万円`, "on"] as const,
            ["AC　使ったお金", ac, `${ac}万円`] as const,
          ],
        },
        {
          kind: "facts" as const,
          facts: [["EV ÷ PV", index(ev / PV)] as const, ["EV ÷ AC", index(ev / ac)] as const],
        },
      ],
    },
    result,
  };
}

export default choose({
  goal: "場面を切り替えて、EVの棒が、PVやACより長いか、短いかを見てください",
  label: "場面",
  choices: [
    choiceOf(
      "予定どおり",
      500,
      500,
      "3本が同じ長さです。予定した分が終わり、予定したお金を使っています。",
    ),
    choiceOf(
      "遅れ",
      400,
      400,
      "EVがPVより短いので、遅れています。ACとは同じ長さなので、お金は使いすぎていません。",
    ),
    choiceOf(
      "使いすぎ",
      500,
      600,
      "EVはPVと同じなので、遅れていません。ACより短いので、終えた分より多くお金を使っています。",
    ),
    choiceOf(
      "両方",
      400,
      450,
      "EVが、PVよりもACよりも短くなりました。遅れているうえに、お金も使いすぎています。",
    ),
  ],
});
