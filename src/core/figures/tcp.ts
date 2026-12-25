import { press } from "../figure";
import type { Picture, Say } from "../picture";

function side(title: string, says: readonly Say[], arrived: readonly number[]) {
  const picture: Picture = {
    kind: "stack",
    pictures: [
      { kind: "talk", who: ["送る側", "受け取る側"], says },
      {
        kind: "cells",
        rows: [
          {
            label: "届いた荷物",
            cells: [1, 2, 3].map((n) => (arrived.includes(n) ? [`${n}`, "on"] : ["なし", "gone"])),
          },
        ],
      },
    ],
  };
  return { title, picture };
}

const ALL = [1, 2, 3];

export default press({
  goal: "2番の荷物が途中でなくなると、どうなるかを見比べてください",
  note: "分かりやすくするため、TCPは1つずつ送る形にしています。実際は、いくつかをまとめて送ります。",
  button: "2番を途中でなくす",
  before: {
    picture: {
      kind: "side",
      sides: [
        side(
          "TCP",
          ALL.flatMap((n): Say[] => [
            [0, 1, `${n}番`],
            [1, 0, "届いた"],
          ]),
          ALL,
        ),
        side(
          "UDP",
          ALL.map((n) => [0, 1, `${n}番`]),
          ALL,
        ),
      ],
    },
    result: "どちらも3つ届きました。違いは、TCPだけが返事を待つことです。",
  },
  after: {
    picture: {
      kind: "side",
      sides: [
        side(
          "TCP",
          [
            [0, 1, "1番"],
            [1, 0, "届いた"],
            [0, 1, "2番", "lost"],
            [1, 0, "返事が来ない", "wait"],
            [0, 1, "2番をもう一度", "new"],
            [1, 0, "届いた"],
            [0, 1, "3番"],
            [1, 0, "届いた"],
          ],
          ALL,
        ),
        side(
          "UDP",
          [
            [0, 1, "1番"],
            [0, 1, "2番", "lost"],
            [0, 1, "3番"],
          ],
          [1, 3],
        ),
      ],
    },
    result:
      "TCPは返事が来ないので、2番を送り直しました。UDPは返事を待たないので、2番が欠けたまま先へ進みました。",
  },
});
