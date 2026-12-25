import type { FigureModel } from "../figure";
import { sha256 } from "../sha256";

const SIGNED = "注文は3個です";
const fingerprint = (text: string) => sha256(text).slice(0, 8);

const sign: FigureModel<string> = {
  goal: "署名した後の文を1文字書き換えて、受け取った側の確認がどうなるかを見てください",
  note: "指紋は、分かりやすいように先頭の8文字だけを出しています。",
  initial: SIGNED,
  view: (text) => {
    const [arrived, signed] = [fingerprint(text), fingerprint(SIGNED)];
    const same = arrived === signed;
    return {
      picture: {
        kind: "stack",
        pictures: [
          {
            kind: "facts",
            facts: [
              ["届いた文の指紋", arrived, same ? undefined : "on"],
              ["署名から分かる指紋", signed],
            ],
          },
          { kind: "big", text: same ? "合っている" : "合わない", note: "公開鍵で確かめた結果" },
        ],
      },
      result: same
        ? "2つの指紋が合いました。店が書いた文が、そのまま届いたと分かります。"
        : "指紋が合いません。署名した後に、だれかが文を書き換えたと分かります。",
      controls: [
        { kind: "text", label: "届いた文", value: text, maxLength: 40, to: (next) => next },
      ],
    };
  },
};

export default sign;
