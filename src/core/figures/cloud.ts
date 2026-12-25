import { choose } from "../figure";

const LAYERS = ["データ", "アプリ", "OS", "機械"] as const;

/** 上から `own` 段目までを、自分で守る */
const choiceOf = (name: string, own: number, result: string) => ({
  name,
  picture: {
    kind: "table" as const,
    head: ["守るもの", "守る人"],
    rows: LAYERS.map((layer, index) => [layer, index < own ? "自分" : "業者"]),
    on: LAYERS.flatMap((_, index) => (index < own ? [index] : [])),
  },
  result,
});

export default choose({
  goal: "借り方を切り替えて、自分で守る範囲がどう動くかを見てください",
  label: "借り方",
  choices: [
    choiceOf(
      "IaaS",
      3,
      "任せたのは機械だけです。OSの更新も、アプリの弱点を直すのも、自分の仕事になります。",
    ),
    choiceOf(
      "PaaS",
      2,
      "OSの更新は、業者の仕事になりました。自分で作ったアプリとデータは、自分で守ります。",
    ),
    choiceOf(
      "SaaS",
      1,
      "アプリまで業者に任せました。それでも、データをだれに見せるかは、自分で決めて守ります。",
    ),
  ],
});
