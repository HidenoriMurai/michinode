import type { FigureModel } from "../figure";

/** 送った並び。最後の1つは、1の数を偶数にするための印 */
const SENT = [1, 0, 1, 1, 0, 0, 1, 0] as const;

const ones = (bits: readonly number[]) => bits.filter((bit) => bit === 1).length;

const parity: FigureModel<readonly number[]> = {
  goal: "届く途中の0と1を書き換えて、1か所のときと、2か所のときで、気づけるかを見比べてください",
  initial: SENT,
  view: (bits) => {
    const count = ones(bits);
    const changed = bits.filter((bit, index) => bit !== SENT[index]).length;
    const noticed = count % 2 === 1;
    return {
      picture: {
        kind: "stack",
        pictures: [
          {
            kind: "cells",
            rows: [
              {
                label: "送った並び（右端が印）",
                cells: SENT.map((bit) => [String(bit), "off"]),
              },
            ],
          },
          {
            kind: "facts",
            facts: [
              ["化けた場所", `${changed}か所`],
              [
                "届いた1の数",
                `${count}個（${noticed ? "奇数" : "偶数"}）`,
                noticed ? "on" : undefined,
              ],
            ],
          },
        ],
      },
      result:
        changed === 0
          ? "1の数は4個で偶数です。送ったとおりに届いています。"
          : noticed
            ? `1の数が${count}個で奇数になりました。途中で化けたと気づき、もう一度送ってもらえます。`
            : `${changed}か所化けたのに、1の数は偶数に戻りました。受け取った側は気づけず、見逃します。`,
      controls: [
        {
          kind: "switches",
          switches: bits.map((bit, index) => {
            const caption = index === SENT.length - 1 ? "印" : `${index + 1}`;
            return {
              label: index === SENT.length - 1 ? "届いた印" : `届いた並びの${index + 1}番`,
              caption,
              on: bit === 1,
              recent: bit !== SENT[index],
              to: bits.map((other, at) => (at === index ? 1 - other : other)),
            };
          }),
        },
      ],
    };
  },
};

export default parity;
