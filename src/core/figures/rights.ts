import { choose } from "../figure";

const choiceOf = (
  name: string,
  [right, filing, term]: readonly [string, string, string],
  result: string,
) => ({
  name,
  picture: {
    kind: "table" as const,
    head: ["見ること", name],
    rows: [
      ["守る権利", right],
      ["国への届け出", filing],
      ["守られる長さ", term],
    ],
    on: [1],
  },
  result,
});

export default choose({
  goal: "守りたいものを切り替えて、守る権利と、届け出がいるかどうかを見てください",
  note: "2026年12月時点の決まりにもとづく、短い説明です。",
  label: "守りたいもの",
  choices: [
    choiceOf(
      "店のロゴ",
      ["商標権", "いる", "登録から10年。更新できる"],
      "商標権です。更新を続ければ、店がある限り守れます。",
    ),
    choiceOf(
      "新しい発明",
      ["特許権", "いる", "出願から20年"],
      "特許権です。中身を公開する代わりに、一定の間だけ、自分だけが使えます。",
    ),
    choiceOf(
      "帽子の形",
      ["意匠権", "いる", "出願から25年"],
      "意匠権です。働きではなく、見た目のデザインを守ります。",
    ),
    choiceOf(
      "プログラム",
      ["著作権", "いらない", "作った人の死後70年。会社なら公表後70年"],
      "著作権です。書いた時に自動で発生するので、届け出はいりません。",
    ),
  ],
});
