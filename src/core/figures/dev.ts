import { slide } from "../figure";

const LOWEST = 1;
const HIGHEST = 100;

/** 約束は「1以上100以下が有効」。上の境目を「100より小さい」と書き間違えている */
const promised = (value: number) => value >= LOWEST && value <= HIGHEST;
const answered = (value: number) => value >= LOWEST && value < HIGHEST;

const word = (valid: boolean) => (valid ? "有効" : "無効");

export default slide({
  goal: "「1から100まで有効」のはずのプログラムです。入れる値を変えて、答えがおかしくなるところを見つけてください",
  label: "入れる値",
  min: 95,
  max: 105,
  start: 97,
  text: (value) => String(value),
  scene: (value) => {
    const [expected, actual] = [promised(value), answered(value)];
    return {
      picture: {
        kind: "stack",
        pictures: [
          {
            kind: "program",
            lines: [
              `もし 値 ≧ ${LOWEST} かつ 値 < ${HIGHEST} なら`,
              "　　「有効」と答える",
              "でなければ 「無効」と答える",
            ],
            now: actual ? 1 : 2,
          },
          {
            kind: "facts",
            facts: [
              ["約束の答え", word(expected)],
              ["実際の答え", word(actual), expected === actual ? undefined : "on"],
            ],
          },
        ],
      },
      result:
        expected === actual
          ? `${value}は、約束どおり「${word(actual)}」です。この値だけでは、間違いに気づけません。`
          : `${value}だけ、答えが約束と違います。「100以下」と書くところが、「100より小さい」になっていました。`,
    };
  },
});
