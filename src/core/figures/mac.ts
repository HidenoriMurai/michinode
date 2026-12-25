import { walk } from "../figure";
import type { Picture } from "../picture";

const PLACES = ["PC", "ルータ1", "ルータ2", "店"] as const;
const GOAL = "203.0.113.10（店）";

function pictureOf(at: number): Picture {
  const next = PLACES[at + 1];
  return {
    kind: "stack",
    pictures: [
      {
        kind: "cells",
        rows: [
          {
            label: "荷物のある場所",
            cells: PLACES.map((place, index) => [place, index === at ? "on" : "off"]),
          },
        ],
      },
      {
        kind: "nest",
        layers: next
          ? [
              ["外側の封筒　宛先MAC", next === "店" ? "店のサーバ" : next],
              ["中の封筒　宛先IP", GOAL],
            ]
          : [
              ["外側の封筒", "開けた"],
              ["中の封筒　宛先IP", GOAL],
            ],
      },
    ],
  };
}

export default walk({
  goal: "荷物を1区間ずつ進めて、外側と中の封筒の宛先が、変わるかどうかを見てください",
  start: {
    picture: pictureOf(0),
    result: "次に渡す相手はルータ1なので、外側の封筒にはルータ1のMACアドレスを書きます。",
  },
  steps: [
    {
      next: "ルータ1へ渡す",
      picture: pictureOf(1),
      result: "外側の宛先が、ルータ1からルータ2に書き換わりました。中の宛先は、そのままです。",
    },
    {
      next: "ルータ2へ渡す",
      picture: pictureOf(2),
      result: "外側の宛先が、店のサーバに書き換わりました。中の宛先は、ここでも変わりません。",
    },
    {
      next: "店のサーバへ渡す",
      picture: pictureOf(3),
      result: "最後の住所に着きました。中の封筒の宛先は、出発したときから一度も変わっていません。",
    },
  ],
});
