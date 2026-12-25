import type { FigureModel } from "../figure";

type State = { inside: boolean; good: boolean };

const FRAMES = [
  { inside: true, good: true, name: "強み", event: "店員が、帽子を自分で直せる" },
  { inside: true, good: false, name: "弱み", event: "ネットの注文を受けられない" },
  { inside: false, good: true, name: "機会", event: "近くの帽子屋が閉店した" },
  { inside: false, good: false, name: "脅威", event: "安い量販店が駅前にできた" },
] as const;

const strat: FigureModel<State> = {
  goal: "「自分の中か、外か」と「よいか、悪いか」を切り替えて、出来事が入る枠が変わるのを見てください",
  initial: { inside: true, good: true },
  view: (state) => {
    const isHere = (frame: State) => frame.inside === state.inside && frame.good === state.good;
    const here = FRAMES.find(isHere) ?? FRAMES[0];
    const cellsOf = (inside: boolean) =>
      FRAMES.filter((frame) => frame.inside === inside).map(
        (frame) => [frame.name, isHere(frame) ? "on" : "off"] as const,
      );
    return {
      picture: {
        kind: "stack",
        pictures: [
          { kind: "facts", facts: [["出来事", here.event, "on"]] },
          {
            kind: "cells",
            rows: [
              { label: "自分の中", cells: cellsOf(true) },
              { label: "外の世界", cells: cellsOf(false) },
            ],
          },
        ],
      },
      result: `「${here.event}」は、${state.inside ? "自分の中のこと" : "外で起きた変化"}で、${state.good ? "よいこと" : "悪いこと"}です。だから「${here.name}」に入ります。`,
      controls: [
        {
          kind: "choices",
          label: "どこのことか",
          choices: [
            { label: "自分の中", chosen: state.inside, to: { ...state, inside: true } },
            { label: "外の世界", chosen: !state.inside, to: { ...state, inside: false } },
          ],
        },
        {
          kind: "choices",
          label: "よいか、悪いか",
          choices: [
            { label: "よいこと", chosen: state.good, to: { ...state, good: true } },
            { label: "悪いこと", chosen: !state.good, to: { ...state, good: false } },
          ],
        },
      ],
    };
  },
};

export default strat;
