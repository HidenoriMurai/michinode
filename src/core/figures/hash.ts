import type { FigureModel } from "../figure";
import { sha256 } from "../sha256";

const FIRST = "注文は3個です";
const FIRST_HASH = sha256(FIRST);

const hash: FigureModel<string> = {
  goal: "文を1文字だけ書き換えて、指紋がどれだけ変わるかを見てください",
  note: "本物のSHA-256で計算しています。",
  initial: FIRST,
  view: (text) => {
    const value = sha256(text);
    const changed = [...value].filter((letter, index) => letter !== FIRST_HASH[index]).length;
    return {
      picture: {
        kind: "stack",
        pictures: [
          { kind: "big", text: value, note: "この文の指紋" },
          {
            kind: "facts",
            facts: [
              ["指紋の長さ", `${value.length}文字`],
              ["最初の指紋と違う文字", `${changed}文字`, changed ? "on" : undefined],
            ],
          },
        ],
      },
      result: changed
        ? `「${FIRST}」の指紋と比べると、${value.length}文字のうち${changed}文字が違います。長さは変わりません。`
        : `「${FIRST}」の指紋です。同じ文なら、いつ計算しても同じ値になります。`,
      controls: [
        { kind: "text", label: "指紋を取る文", value: text, maxLength: 40, to: (next) => next },
      ],
    };
  },
};

export default hash;
