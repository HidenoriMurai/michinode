import { choose } from "../figure";

const CHECKS = [
  ["辞めた人のIDを止めた", "止めたはず", "1人分が残っていた"],
  ["毎日バックアップを取った", "取っているはず", "先週から失敗していた"],
  ["変更には承認がある", "あるはず", "承認の記録があった"],
] as const;

const choiceOf = (name: string, column: 1 | 2, found: number, result: string) => ({
  name,
  picture: {
    kind: "stack" as const,
    pictures: [
      {
        kind: "table" as const,
        head: ["確かめること", "分かったこと"],
        rows: CHECKS.map((check) => [check[0], check[column]]),
        on: CHECKS.flatMap((_, index) => (index < found ? [index] : [])),
      },
      { kind: "facts" as const, facts: [["見つかった問題", `${found}つ`, "on"] as const] },
    ],
  },
  result,
});

export default choose({
  goal: "確かめる人を切り替えて、見落としが残るかどうかを見てください",
  label: "確かめる人",
  choices: [
    choiceOf(
      "作った本人",
      1,
      0,
      "記録を見ずに、「はず」で答えています。うそをつく気がなくても、見落としは残ります。",
    ),
    choiceOf(
      "関わっていない人",
      2,
      2,
      "3つとも記録を見せてもらい、2つの問題に気づきました。証拠があるので、直すかどうかでもめません。",
    ),
  ],
});
