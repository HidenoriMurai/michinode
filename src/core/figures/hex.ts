import type { FigureModel } from "../figure";

const WEIGHTS = [128, 64, 32, 16, 8, 4, 2, 1] as const;

/** `side` は最後に押したスイッチがある側 */
type State = { value: number; side: "左" | "右" | null };

const letter = (four: number) => four.toString(16).toUpperCase();
const digits = (four: number) => four.toString(2).padStart(4, "0");

const hex: FigureModel<State> = {
  goal: "スイッチを押して、左の4個と右の4個が、別々に1文字ずつ変わるのを見てください",
  initial: { value: 0b10110110, side: null },
  view: ({ value, side }) => {
    const [left, right] = [value >> 4, value & 15];
    const four = side === "右" ? right : left;
    return {
      picture: {
        kind: "stack",
        pictures: [
          {
            kind: "facts",
            facts: [
              [
                "左の4個",
                `${digits(left)} → ${left} → ${letter(left)}`,
                side === "左" ? "on" : undefined,
              ],
              [
                "右の4個",
                `${digits(right)} → ${right} → ${letter(right)}`,
                side === "右" ? "on" : undefined,
              ],
            ],
          },
          { kind: "big", text: letter(left) + letter(right), note: "16進数" },
        ],
      },
      result: side
        ? `${side}の4個が${digits(four)}になりました。数は${four}なので、文字は${letter(four)}です。`
        : "左の1011は11でB、右の0110は6。並べて、B6です。",
      controls: [
        {
          kind: "switches",
          switches: WEIGHTS.map((weight, place) => {
            const from = place < 4 ? "左" : "右";
            const caption = String(place < 4 ? weight >> 4 : weight);
            return {
              label: `${from}の4個の、${caption}のスイッチ`,
              caption,
              on: (value & weight) !== 0,
              to: { value: value ^ weight, side: from },
            };
          }),
        },
      ],
    };
  },
};

export default hex;
