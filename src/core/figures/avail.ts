import { slide } from "../figure";

/** 100分の1の単位で計算し、小数の誤差を出さない */
const inSeries = (percent: number) => (percent * percent) / 100;
const inParallel = (percent: number) => 100 - ((100 - percent) * (100 - percent)) / 100;

const rate = (percent: number) => String(Number((percent / 100).toFixed(4)));

export default slide({
  goal: "1台の稼働率を変えて、2台を直列にした場合と並列にした場合で、全体がどう変わるかを見てください",
  label: "1台の稼働率",
  min: 50,
  max: 99,
  start: 90,
  text: (percent) => rate(percent),
  scene: (percent) => {
    const [series, parallel] = [inSeries(percent), inParallel(percent)];
    return {
      picture: {
        kind: "bars",
        max: 100,
        bars: [
          ["1台だけ", percent, rate(percent)],
          ["2台を直列", series, rate(series), "on"],
          ["2台を並列", parallel, rate(parallel), "on"],
        ],
      },
      result: `直列では ${rate(series)} に下がり、並列では ${rate(parallel)} に上がります。同じ2台でも、つなぎ方で結果が逆になります。`,
    };
  },
});
