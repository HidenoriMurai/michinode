import { choose } from "../figure";
import type { Picture } from "../picture";

const lineOf = (text: string, arrow: boolean): Picture => ({
  kind: "graph",
  label: `お客さんと注文は${text}`,
  height: 80,
  nodes: [
    { id: "person", at: [18, 50], text: "お客さん" },
    { id: "order", at: [82, 50], text: "注文" },
  ],
  links: [{ from: "person", to: "order", text, arrow }],
});

export default choose({
  goal: "1人が注文できる回数を切り替えて、線の形と、表の分け方が変わるのを見てください",
  label: "1人のお客さんが注文するのは",
  choices: [
    {
      name: "1回だけ",
      picture: {
        kind: "stack",
        pictures: [
          lineOf("1対1", false),
          {
            kind: "table",
            caption: "お客さんの表",
            head: ["会員番号", "名前", "注文日"],
            rows: [
              ["101", "佐藤", "4月1日"],
              ["102", "鈴木", "4月2日"],
            ],
          },
        ],
      },
      result: "1人に1つなので、注文日をお客さんの行に書けます。表は1つで済みます。",
    },
    {
      name: "何回でも",
      picture: {
        kind: "stack",
        pictures: [
          lineOf("1対多", true),
          {
            kind: "table",
            caption: "お客さんの表",
            head: ["会員番号", "名前"],
            rows: [
              ["101", "佐藤"],
              ["102", "鈴木"],
            ],
          },
          {
            kind: "table",
            caption: "注文の表",
            head: ["注文番号", "会員番号", "注文日"],
            rows: [
              ["1", "101", "4月1日"],
              ["2", "102", "4月2日"],
              ["3", "101", "4月9日"],
            ],
            on: [0, 2],
          },
        ],
      },
      result:
        "佐藤さんの注文が2つあるので、1行には書ききれません。注文の表を分けて、会員番号でつなぎます。",
    },
  ],
});
