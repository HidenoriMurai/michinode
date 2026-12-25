import { slide } from "../figure";

const DEMAND = 1200;
const PER_ORDER = 2000;
const PER_ITEM = 120;
/** 選べる量。どれも1年に売れる数を割り切れる */
const LOTS = [50, 60, 80, 100, 120, 150, 200, 240, 300, 400, 600] as const;

const lotAt = (index: number) => LOTS[index - 1] ?? DEMAND;
const orderCost = (lot: number) => (DEMAND / lot) * PER_ORDER;
const keepCost = (lot: number) => (lot / 2) * PER_ITEM;
const costOf = (lot: number) => orderCost(lot) + keepCost(lot);

const CHEAPEST = Math.min(...LOTS.map(costOf));
const yen = (value: number) => `${value.toLocaleString("ja-JP")}円`;

function resultOf(lot: number): string {
  const times = `1年に${DEMAND / lot}回の注文です。`;
  if (costOf(lot) === CHEAPEST) {
    return `${times}2つの費用が同じ大きさになり、合計が一番小さくなりました。`;
  }
  return orderCost(lot) > keepCost(lot)
    ? `${times}少しずつ頼んでいるので、注文の手間のほうが大きくなっています。`
    : `${times}一度にたくさん頼んでいるので、置き場代のほうが大きくなっています。`;
}

export default slide({
  goal: "1回に仕入れる量を変えて、2つを足した費用が、一番小さくなる点を見つけてください",
  note: `1年に${DEMAND.toLocaleString("ja-JP")}個売れ、注文1回に${yen(PER_ORDER)}、置き場代は1個で年${yen(PER_ITEM)}の例です。`,
  label: "1回に仕入れる量",
  min: 1,
  max: LOTS.length,
  start: 2,
  text: (index) => `${lotAt(index)}個`,
  scene: (index) => {
    const lot = lotAt(index);
    return {
      picture: {
        kind: "bars",
        max: 50_000,
        bars: [
          ["注文の手間", orderCost(lot), yen(orderCost(lot))],
          ["置き場代", keepCost(lot), yen(keepCost(lot))],
          ["足した費用", costOf(lot), yen(costOf(lot)), "on"],
        ],
      },
      result: resultOf(lot),
    };
  },
});
