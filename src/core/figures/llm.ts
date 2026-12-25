import { walk } from "../figure";
import type { Picture } from "../picture";

/** 用意した例。候補は、可能性の高い順に並べてある（%） */
const WORDS = [
  {
    candidates: [
      ["商品", 62],
      ["帽子", 24],
      ["品物", 14],
    ],
  },
  {
    candidates: [
      ["は、", 71],
      ["を", 20],
      ["が", 9],
    ],
  },
  {
    candidates: [
      ["本日", 48],
      ["明日", 33],
      ["すでに", 19],
    ],
  },
  {
    candidates: [
      ["発送しました。", 66],
      ["届きます。", 22],
      ["準備中です。", 12],
    ],
  },
] as const;
const START = "ご注文の";

const chosen = WORDS.map(({ candidates }) => candidates[0][0]);

function pictureOf(done: number): Picture {
  const sentence: Picture = {
    kind: "big",
    text: `${START}${chosen.slice(0, done).join("")}`,
    note: "ここまでの文",
  };
  const coming = WORDS[done];
  return {
    kind: "stack",
    pictures: coming
      ? [
          sentence,
          {
            kind: "bars",
            max: 100,
            bars: coming.candidates.map(([word, percent], index) => [
              word,
              percent,
              `${percent}%`,
              index === 0 ? "on" : undefined,
            ]),
          },
        ]
      : [sentence],
  };
}

export default walk({
  goal: "続きの候補から1語ずつ選ばれて、文が伸びていくのを見てください",
  note: "用意した例です。ここでは、いつも一番上の候補を選びます。",
  start: {
    picture: pictureOf(0),
    result: "「ご注文の」の続きに来そうな言葉を、予想しました。一番上は「商品」です。",
  },
  steps: WORDS.map((_, index) => {
    const word = chosen[index] ?? "";
    const coming = WORDS[index + 1];
    return {
      next: `「${word.replace(/[、。]$/, "")}」を選ぶ`,
      picture: pictureOf(index + 1),
      result: coming
        ? `「${word.replace(/[、。]$/, "")}」を文に足しました。伸びた文を読み直して、次の候補を予想します。`
        : "もっともらしい文ができました。でも、本当に発送したかどうかは、どこでも確かめていません。",
    };
  }),
});
