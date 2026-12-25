import { slide } from "../figure";

const QUESTION = 60;
const ANSWER = 3000;
const MAX = 10;

const megabytes = (thousands: number, bytes: number) => (thousands * 1000 * bytes) / 1e6;
const format = (value: number) =>
  `${value.toLocaleString("ja-JP", { maximumFractionDigits: 2 })}MB`;

export default slide({
  goal: "差出人を偽った質問の数を増やして、標的に届く答えの量が、どれだけふくらむかを見てください",
  note: `質問1つが${QUESTION}バイト、答え1つが${ANSWER.toLocaleString("ja-JP")}バイトの例です。`,
  label: "送る質問の数",
  min: 1,
  max: MAX,
  start: 1,
  text: (thousands) => `${(thousands * 1000).toLocaleString("ja-JP")}個`,
  scene: (thousands) => {
    const [sent, arrived] = [megabytes(thousands, QUESTION), megabytes(thousands, ANSWER)];
    return {
      picture: {
        kind: "bars",
        max: megabytes(MAX, ANSWER),
        bars: [
          ["攻撃者が送った質問", sent, format(sent)],
          ["標的に届いた答え", arrived, format(arrived), "on"],
        ],
      },
      result: `攻撃者が送ったのは${format(sent)}だけですが、標的には${ANSWER / QUESTION}倍の${format(arrived)}が届きました。`,
    };
  },
});
