import { walk } from "../figure";
import type { Picture, Say } from "../picture";

const PHONE = ["40001", "スマホの 5001番"] as const;
const PC = ["40002", "PCの 5001番"] as const;

function pictureOf(
  who: string,
  says: readonly Say[],
  rows: readonly (readonly string[])[],
  used?: number,
): Picture {
  return {
    kind: "stack",
    pictures: [
      { kind: "talk", who: [who, "家のルータ", "店のサーバ"], says },
      {
        kind: "table",
        caption: "ルータの表",
        head: ["外の番号", "家の中の相手"],
        rows: rows.length ? rows : [["なし", "なし"]],
        ...(used === undefined ? {} : { on: [used] }),
      },
    ],
  };
}

export default walk({
  goal: "スマホとPCから順に通信して、ルータの表に行が増え、返事がどこへ戻るかを見てください",
  start: {
    picture: pictureOf("スマホとPC", [], []),
    result: "ルータの表は、まだ空です。",
  },
  steps: [
    {
      next: "スマホから送る",
      picture: pictureOf(
        "スマホ",
        [
          [0, 1, "送り主 5001番"],
          [1, 2, "送り主 40001番", "new"],
        ],
        [PHONE],
        0,
      ),
      result:
        "ルータは、送り主を外用の住所の40001番に書き換えました。元の相手を、表に1行書きます。",
    },
    {
      next: "PCから送る",
      picture: pictureOf(
        "PC",
        [
          [0, 1, "送り主 5001番"],
          [1, 2, "送り主 40002番", "new"],
        ],
        [PHONE, PC],
        1,
      ),
      result:
        "PCも同じ5001番ですが、外では40002番になりました。番号が違うので、表で見分けられます。",
    },
    {
      next: "40001番へ返事が来る",
      picture: pictureOf(
        "スマホ",
        [
          [2, 1, "40001番へ"],
          [1, 0, "スマホの5001番へ", "new"],
        ],
        [PHONE, PC],
        0,
      ),
      result: "表で40001番を探すと、スマホでした。返事は、スマホに戻ります。",
    },
    {
      next: "40002番へ返事が来る",
      picture: pictureOf(
        "PC",
        [
          [2, 1, "40002番へ"],
          [1, 0, "PCの5001番へ", "new"],
        ],
        [PHONE, PC],
        1,
      ),
      result: "40002番はPCでした。同じ住所に来た返事でも、番号で元の機器に分けられます。",
    },
  ],
});
