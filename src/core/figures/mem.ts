import { slide } from "../figure";

const DESK = 10;
const SHELF = 60;

export default slide({
  goal: "机の上で見つかる割合を変えて、平均の待ち時間が、どちらに近づくかを見てください",
  note: "時間は、比べやすくするための値です。",
  label: "机の上で見つかる割合（ヒット率）",
  min: 0,
  max: 100,
  by: 10,
  start: 50,
  text: (rate) => `${rate}%`,
  scene: (rate) => {
    const average = (DESK * rate + SHELF * (100 - rate)) / 100;
    return {
      picture: {
        kind: "bars",
        bars: [
          ["机の上（キャッシュ）", DESK, String(DESK), "off"],
          ["平均", average, String(average), "on"],
          ["本棚（主記憶）", SHELF, String(SHELF), "off"],
        ],
      },
      result:
        rate === 0
          ? `机の上では一度も見つからないので、平均は本棚と同じ${SHELF}です。`
          : rate === 100
            ? `いつも机の上で見つかるので、平均は机と同じ${DESK}です。`
            : `10回のうち${rate / 10}回は机の上で見つかり、平均の待ち時間は${average}です。`,
    };
  },
});
