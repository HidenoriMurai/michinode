import { walk } from "../figure";
import type { Cell, Picture } from "../picture";

const TEXT = [..."あおいあおぞら"];
const WORD = [..."あおぞ"];

/** `start` の場所に重ねたとき、左から何文字続けて合うか */
function matched(start: number): number {
  const at = WORD.findIndex((letter, index) => letter !== TEXT[start + index]);
  return at < 0 ? WORD.length : at;
}

function pictureOf(start: number, compared: boolean): Picture {
  const same = compared ? matched(start) : 0;
  const toneOf = (index: number): Cell[1] => {
    if (!compared || index < 0 || index > same || index >= WORD.length) return undefined;
    return index < same ? "on" : "gone";
  };
  return {
    kind: "cells",
    rows: [
      {
        label: "文章",
        cells: TEXT.map((letter, index) => [letter, toneOf(index - start), `${index + 1}番`]),
      },
      {
        label: "探す言葉",
        cells: TEXT.map((_, index): Cell => {
          const letter = WORD[index - start];
          return letter ? [letter, toneOf(index - start)] : ["", "off"];
        }),
      },
    ],
  };
}

function* slideWord() {
  for (let start = 0; start + WORD.length <= TEXT.length; start += 1) {
    const same = matched(start);
    const place = `${start + 1}番から重ねると、`;
    yield {
      next: start === 0 ? "先頭に重ねて比べる" : "右へ1つずらして比べる",
      picture: pictureOf(start, true),
      result:
        same === WORD.length
          ? `${place}3文字とも合いました。答えは${start + 1}番です。`
          : same === 0
            ? `${place}1文字目から違います。残りの文字は比べません。`
            : `${place}${same}文字合いましたが、${same + 1}文字目が違います。`,
    };
    if (same === WORD.length) return;
  }
}

export default walk({
  goal: "探す言葉を右へずらして、合った文字に色が付くのを見てください",
  start: { picture: pictureOf(0, false), result: "「あおぞ」を、7文字の中から探します。" },
  steps: [...slideWord()],
});
