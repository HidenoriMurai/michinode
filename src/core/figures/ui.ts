import { choose } from "../figure";
import type { Picture } from "../picture";

type Lines = Extract<Picture, { kind: "screen" }>["lines"];

const pictureOf = (lines: Lines, knows: string): Picture => ({
  kind: "stack",
  pictures: [
    { kind: "screen", title: "注文の画面", lines },
    { kind: "facts", facts: [["お客さんに分かること", knows, "on"]] },
  ],
});

export default choose({
  goal: "電話番号を1けた少なく入れました。直す前と後の画面で、間違いの知らせ方を見比べてください",
  label: "画面の作り",
  choices: [
    {
      name: "直す前",
      picture: pictureOf(
        [
          ["入力エラー（E-1042）", "on"],
          ["名前　　（空になった）"],
          ["電話番号（空になった）"],
          ["住所　　（空になった）"],
        ],
        "何かが間違っている",
      ),
      result:
        "どこをどう直すかが分からず、入れたものまで消えました。ここで、買うのをやめる人が出ます。",
    },
    {
      name: "直した後",
      picture: pictureOf(
        [
          ["名前　　佐藤"],
          ["電話番号　090-0000-000"],
          ["あと1けた足りません（例 090-0000-0000）", "on"],
          ["住所　　横浜市"],
        ],
        "電話番号が1けた足りない",
      ),
      result:
        "間違えた場所のすぐ下に、直し方と例が出ました。ほかの入力は残っているので、1文字足せば終わります。",
    },
  ],
});
