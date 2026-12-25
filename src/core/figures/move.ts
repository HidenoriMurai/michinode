import { choose } from "../figure";
import type { Picture } from "../picture";

const BRANCHES = ["横浜店", "大阪店", "福岡店"] as const;

const pictureOf = (state: readonly string[], stopped: string, work: string): Picture => ({
  kind: "stack",
  pictures: [
    {
      kind: "table",
      head: ["店", "移した日に失敗したら"],
      rows: BRANCHES.map((branch, index) => [branch, state[index] ?? ""]),
      on: state.flatMap((text, index) => (text === "止まる" ? [index] : [])),
    },
    {
      kind: "facts",
      facts: [
        ["止まる店", stopped, "on"],
        ["手間", work],
      ],
    },
  ],
});

export default choose({
  goal: "移し方を切り替えて、新しいシステムが失敗したときに、止まる店がいくつあるかを見てください",
  label: "移し方",
  choices: [
    {
      name: "一度に全部",
      picture: pictureOf(["止まる", "止まる", "止まる"], "3つ全部", "一番少ない"),
      result: "3つの店が全部止まりました。早く終わる代わりに、失敗したときの傷が大きい移し方です。",
    },
    {
      name: "少しずつ",
      picture: pictureOf(["止まる", "まだ古いほう", "まだ古いほう"], "1つだけ", "長くかかる"),
      result: "止まったのは、先に移した横浜店だけです。原因を直してから、残りの店へ移せます。",
    },
    {
      name: "両方動かす",
      picture: pictureOf(
        ["古いほうで続く", "古いほうで続く", "古いほうで続く"],
        "なし",
        "2倍かかる",
      ),
      result:
        "古いほうも動いているので、どの店も止まりません。その間は、両方に入力する手間がかかります。",
    },
  ],
});
