import { choose } from "../figure";
import type { Picture } from "../picture";

/** 同じ売上の記録。曜日、商品、地域、金額（万円） */
const SALES = [
  ["平日", "帽子", "東京", 12],
  ["平日", "釣りセット", "福岡", 6],
  ["平日", "テーブル", "東京", 9],
  ["土曜", "釣りセット", "福岡", 22],
  ["土曜", "帽子", "大阪", 8],
  ["日曜", "釣りセット", "福岡", 18],
  ["日曜", "テーブル", "大阪", 14],
  ["日曜", "帽子", "東京", 11],
] as const;

const TOTAL = SALES.reduce((sum, sale) => sum + sale[3], 0);

function pictureOf(column: 0 | 1 | 2): Picture {
  const names = [...new Set(SALES.map((sale) => sale[column]))];
  const totals = names.map((name) => ({
    name,
    total: SALES.filter((sale) => sale[column] === name).reduce((sum, sale) => sum + sale[3], 0),
  }));
  const most = Math.max(...totals.map(({ total }) => total));
  return {
    kind: "stack",
    pictures: [
      {
        kind: "bars",
        max: 50,
        bars: totals.map(({ name, total }) => [
          name,
          total,
          `${total}万円`,
          total === most ? "on" : undefined,
        ]),
      },
      { kind: "facts", facts: [["全部の合計", `${TOTAL}万円`]] },
    ],
  };
}

export default choose({
  goal: "見方を切り替えて、同じ売上から、違うことが分かるのを見てください",
  label: "まとめ方",
  choices: [
    {
      name: "曜日別",
      picture: pictureOf(0),
      result:
        "日曜がいちばん多く、平日5日分の合計は、日曜1日に届きません。お知らせを出すなら週末です。",
    },
    {
      name: "商品別",
      picture: pictureOf(1),
      result: "釣りセットがいちばん多く売れています。仕入れを切らさないようにする商品です。",
    },
    {
      name: "地域別",
      picture: pictureOf(2),
      result: "福岡がいちばん多くなりました。釣りセットが売れているのは、福岡だったのです。",
    },
  ],
});
