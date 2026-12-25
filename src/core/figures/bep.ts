import { slide } from "../figure";

const PRICE = 1000;
const VARIABLE = 400;
const FIXED = 300_000;
const MAX = 1000;

const profitOf = (count: number) => (PRICE - VARIABLE) * count - FIXED;

const man = (yen: number) => `${(yen / 10_000).toLocaleString("ja-JP")}万円`;

function resultOf(count: number): string {
  const profit = profitOf(count);
  if (profit < 0) return `${man(-profit)}の赤字です。まだ、固定費を払い切れていません。`;
  if (profit === 0) return "もうけは、ちょうどゼロです。ここが、赤字と黒字の境目です。";
  return `${man(profit)}の黒字です。境目を超えた分だけ、もうけになります。`;
}

export default slide({
  goal: "売れた個数を変えて、赤字から黒字に変わる点を見つけてください",
  note: "1個1,000円で売り、変動費は1個400円、固定費は月30万円の例です。",
  label: "売れた個数",
  min: 0,
  max: MAX,
  by: 50,
  start: 300,
  text: (count) => `${count.toLocaleString("ja-JP")}個`,
  scene: (count) => {
    const [sales, cost] = [PRICE * count, FIXED + VARIABLE * count];
    return {
      picture: {
        kind: "stack",
        pictures: [
          {
            kind: "chart",
            label: `${count}個のとき、売上は${man(sales)}、費用は${man(cost)}`,
            x: { name: "売れた個数", min: 0, max: MAX },
            y: { name: "お金", min: 0, max: PRICE * MAX },
            lines: [
              {
                name: "売上",
                points: [
                  [0, 0],
                  [MAX, PRICE * MAX],
                ],
                tone: "on",
              },
              {
                name: "費用",
                points: [
                  [0, FIXED],
                  [MAX, FIXED + VARIABLE * MAX],
                ],
              },
            ],
            dots: [
              [count, sales, "on"],
              [count, cost],
            ],
          },
          {
            kind: "facts",
            facts: [
              ["売上", man(sales), "on"],
              ["費用", man(cost)],
            ],
          },
        ],
      },
      result: resultOf(count),
    };
  },
});
