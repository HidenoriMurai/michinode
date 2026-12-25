import { walk } from "../figure";
import type { Picture } from "../picture";

const YEAR = 2026;
const LEAST = 400;
const SALES = [
  { shop: "東京", year: 2026, amount: 700 },
  { shop: "大阪", year: 2026, amount: 300 },
  { shop: "東京", year: 2026, amount: 500 },
  { shop: "大阪", year: 2025, amount: 900 },
  { shop: "福岡", year: 2026, amount: 400 },
];
const SQL = [
  "SELECT 店舗, SUM(金額)",
  "FROM 売上",
  `WHERE 年 = ${YEAR}`,
  "GROUP BY 店舗",
  `HAVING SUM(金額) ≧ ${LEAST}`,
];

const format = (value: number) => value.toLocaleString("ja-JP");
const pictureOf = (line: number, table: Extract<Picture, { kind: "table" }>): Picture => ({
  kind: "stack",
  pictures: [{ kind: "program", lines: SQL, now: line }, table],
});

const rows = SALES.map(({ shop, year, amount }) => [shop, String(year), format(amount)]);
const dropped = SALES.flatMap(({ year }, index) => (year === YEAR ? [] : [index]));
const kept = SALES.filter(({ year }) => year === YEAR);
const shops = [...new Set(kept.map(({ shop }) => shop))];
const totals = shops.map((shop) => ({
  shop,
  total: kept.filter((sale) => sale.shop === shop).reduce((sum, { amount }) => sum + amount, 0),
}));
const passed = totals.filter(({ total }) => total >= LEAST);
const totalRows = (list: typeof totals) => list.map(({ shop, total }) => [shop, format(total)]);

export default walk({
  goal: "注文書を上から順に効かせて、行を絞る、まとめる、まとまりを絞る、の違いを見てください",
  start: {
    picture: pictureOf(1, {
      kind: "table",
      caption: "売上の表",
      head: ["店舗", "年", "金額"],
      rows,
    }),
    result: `売上の表から、${SALES.length}行を読みました。`,
  },
  steps: [
    {
      next: "WHEREで行を絞る",
      picture: pictureOf(2, {
        kind: "table",
        caption: "WHEREの後",
        head: ["店舗", "年", "金額"],
        rows: rows.map((row, index) =>
          dropped.includes(index) ? [...row.slice(0, 2), "外れた"] : row,
        ),
        off: dropped,
      }),
      result: "2025年の大阪の1行が外れました。まとめる前なので、1行ずつ見て決めています。",
    },
    {
      next: "GROUP BYでまとめる",
      picture: pictureOf(3, {
        kind: "table",
        caption: "GROUP BYの後",
        head: ["店舗", "合計"],
        rows: totalRows(totals),
      }),
      result: `同じ店舗の行が1つになり、合計が出ました。東京は、700と500で${format(totals[0]?.total ?? 0)}です。`,
    },
    {
      next: "HAVINGでまとまりを絞る",
      picture: pictureOf(4, {
        kind: "table",
        caption: "HAVINGの後",
        head: ["店舗", "合計"],
        rows: totalRows(passed),
      }),
      result: `合計が${LEAST}に届かない大阪が外れました。残ったのは、${passed.map(({ shop }) => shop).join("と")}です。`,
    },
  ],
});
