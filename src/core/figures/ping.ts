import { walk } from "../figure";
import type { Picture } from "../picture";

const PLACES = [
  { name: "家のルータ", reply: "1ミリ秒" },
  { name: "通信会社のルータ", reply: "8ミリ秒" },
  { name: "店の入口のルータ", reply: null },
  { name: "店のサーバ", reply: null },
] as const;

function pictureOf(asked: number): Picture {
  return {
    kind: "table",
    head: ["近い順", "相手", "返事"],
    rows: PLACES.map(({ name, reply }, index) => [
      String(index + 1),
      name,
      index < asked ? (reply ? `あり（${reply}）` : "なし") : "",
    ]),
    ...(asked > 0 ? { on: [asked - 1] } : {}),
  };
}

const RESULTS = [
  "返事がありました。自分のパソコンと、家のルータは動いています。",
  "ここも返事がありました。家から外へは出られています。",
  "初めて、返事が途切れました。怪しいのは、通信会社から店の入口までの間です。",
  "その先にも、やはり届きません。まず直すのは、途切れ始めた店の入口です。",
];

export default walk({
  goal: "店のページが開きません。近い機器から順に呼びかけて、どこで返事が途切れるかを見てください",
  note: "安全のため、呼びかけに返事をしない設定の機器もあります。",
  start: { picture: pictureOf(0), result: "まだ、どこにも呼びかけていません。" },
  steps: PLACES.map(({ name }, index) => ({
    next: `${name}に呼びかける`,
    picture: pictureOf(index + 1),
    result: RESULTS[index] ?? "",
  })),
});
