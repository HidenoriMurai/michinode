import { slide } from "../figure";

const OTHERS = [800, 900, 1000, 1100] as const;
const LEAST = 1200;
const MOST = 21200;

const format = (value: number) => `${value.toLocaleString("ja-JP")}円`;

/** 奇数個の並びの、真ん中の値 */
const medianOf = (values: readonly number[]) =>
  [...values].sort((a, b) => a - b)[(values.length - 1) / 2] ?? 0;

export default slide({
  goal: "5件の注文のうち、1件だけ金額を上げて、平均値と中央値の動き方を見比べてください",
  label: "5件目の注文",
  min: LEAST,
  max: MOST,
  by: 2000,
  start: LEAST,
  text: format,
  scene: (last) => {
    const orders = [...OTHERS, last];
    const mean = orders.reduce((sum, order) => sum + order, 0) / orders.length;
    const median = medianOf(orders);
    return {
      picture: {
        kind: "stack",
        pictures: [
          {
            kind: "bars",
            max: MOST,
            bars: orders.map((order, index) => [
              `${index + 1}件目`,
              order,
              format(order),
              index === orders.length - 1 ? "on" : undefined,
            ]),
          },
          {
            kind: "facts",
            facts: [
              ["平均値", format(mean), last === LEAST ? undefined : "on"],
              ["中央値", format(median)],
            ],
          },
        ],
      },
      result:
        last === LEAST
          ? `平均値も中央値も、${format(median)}です。`
          : `平均値は${format(mean)}に上がりましたが、中央値は${format(median)}のままです。${mean > 1100 ? "5件のうち4件は、平均より下です。" : ""}`,
    };
  },
});
