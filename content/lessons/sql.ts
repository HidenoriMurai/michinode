import type { LessonSource } from "../source";

export const sql: LessonSource = {
  title: "「探し方」ではなく「ほしいもの」を言う",
  field: "データベース",
  moves: "1歩ずつ進める",
  exams: ["fe", "sc"],
  frames: [
    {
      text: "【SQL】は、データベースへの注文書です。探し方は書きません。「この表から、こういう行の、この列がほしい」とだけ伝えます。",
      figure: {
        kind: "stack",
        pictures: [
          {
            kind: "program",
            lines: ["SELECT 商品名", "FROM 商品", "WHERE 価格 ＜ 1000"],
          },
          {
            kind: "big",
            text: "1,000円未満の商品名がほしい",
          },
        ],
      },
    },
    {
      text: "読む順番は、FROM、WHERE、SELECT です。【どの表から】【どの行を】【どの列を】。この順で読むと、すっと頭に入ります。",
      figure: {
        kind: "steps",
        steps: [
          ["FROM", "どの表から"],
          ["WHERE", "どの行を"],
          ["SELECT", "どの列を"],
        ],
      },
    },
    {
      text: "「店舗ごとの合計」のように【まとめたい】ときは、GROUP BY です。同じ店舗の行が1つになり、合計や件数を出せます。",
      figure: {
        kind: "stack",
        pictures: [
          {
            kind: "table",
            caption: "売上の表",
            head: ["店舗", "金額"],
            rows: [
              ["東京", "700"],
              ["大阪", "300"],
              ["東京", "500"],
            ],
          },
          {
            kind: "table",
            caption: "GROUP BY 店舗 でまとめた結果",
            head: ["店舗", "合計"],
            rows: [
              ["東京", "1,200"],
              ["大阪", "300"],
            ],
          },
        ],
      },
    },
    {
      text: "まとめる前の行に付ける条件が WHERE、まとめた後の結果に付ける条件が HAVING です。違いは、【まとめる前か、後か】だけです。",
      figure: "movable",
    },
    {
      text: "2つの表は、番号を手がかりに横につなげます。これが【結合】です。両方にある行だけ残すのが内部結合、相手がいない行も残すのが外部結合です。",
      figure: {
        kind: "table",
        caption: "商品と注文を、外部結合した結果",
        head: ["商品名", "注文番号"],
        rows: [
          ["テーブル", "1"],
          ["釣りセット", "2"],
          ["帽子（売れていない）", "空（NULL）"],
        ],
        on: [2],
      },
    },
  ],
  summary: "FROM、WHERE、SELECT の順に読む。まとめる前は WHERE、まとめた後は HAVING。",
  terms: ["SQL", "GROUP BY", "HAVING", "結合（JOIN）", "NULL"],
};
