import type { FigureModel } from "../figure";

type State = { a: 0 | 1; b: 0 | 1 };

const flip = (value: 0 | 1) => (value === 0 ? 1 : 0);

const gate: FigureModel<State> = {
  goal: "2本の線を切り替えて、ANDとXORが、足し算の答えになるのを見てください",
  initial: { a: 0, b: 0 },
  view: ({ a, b }) => {
    const carry = a & b;
    const digit = a ^ b;
    return {
      picture: {
        kind: "stack",
        pictures: [
          { kind: "big", text: `${a} ＋ ${b} ＝ ${carry ? "10" : digit}`, note: "2進数の足し算" },
          {
            kind: "facts",
            facts: [
              ["桁上がり（AND）", String(carry), carry ? "on" : undefined],
              ["下の桁（XOR）", String(digit), digit ? "on" : undefined],
            ],
          },
        ],
      },
      result: carry
        ? "両方が1なので、ANDが桁上がりの1を出しました。2進数の10は、10進数の2です。"
        : digit
          ? "片方だけが1なので、XORが1を出しました。桁上がりはありません。"
          : "両方が0なので、答えも0です。",
      controls: [
        {
          kind: "switches",
          switches: [
            { label: "Aの線", caption: "A", on: a === 1, to: { a: flip(a), b } },
            { label: "Bの線", caption: "B", on: b === 1, to: { a, b: flip(b) } },
          ],
        },
      ],
    };
  },
};

export default gate;
