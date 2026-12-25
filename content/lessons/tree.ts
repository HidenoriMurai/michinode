import type { LessonSource } from "../source";

export const tree: LessonSource = {
  title: "枝分かれで探す",
  field: "アルゴリズムとプログラミング",
  moves: "1歩ずつ進める",
  frames: [
    {
      text: "家系図やフォルダのように、枝分かれしていく形を【木構造】といいます。いちばん上を【根】、その先に枝がない所を【葉】と呼びます。",
      figure: {
        kind: "graph",
        label: "2分探索木",
        nodes: [
          {
            id: "12",
            at: [50, 12],
            text: "12",
            tone: "on",
          },
          {
            id: "5",
            at: [25, 50],
            text: "5",
          },
          {
            id: "23",
            at: [75, 50],
            text: "23",
          },
          {
            id: "2",
            at: [11, 88],
            text: "2",
            tone: "off",
          },
          {
            id: "8",
            at: [38, 88],
            text: "8",
            tone: "off",
          },
          {
            id: "16",
            at: [62, 88],
            text: "16",
            tone: "off",
          },
          {
            id: "38",
            at: [89, 88],
            text: "38",
            tone: "off",
          },
        ],
        links: [
          {
            from: "12",
            to: "5",
          },
          {
            from: "12",
            to: "23",
          },
          {
            from: "5",
            to: "2",
          },
          {
            from: "5",
            to: "8",
          },
          {
            from: "23",
            to: "16",
          },
          {
            from: "23",
            to: "38",
          },
        ],
        height: 200,
      },
    },
    {
      text: "置き方に決まりを付けると、探すのに使えます。どの分かれ道でも、【小さいものは左、大きいものは右】に置きます。この木が【2分探索木】です。",
      figure: {
        kind: "graph",
        label: "2分探索木",
        nodes: [
          {
            id: "12",
            at: [50, 12],
            text: "12",
          },
          {
            id: "5",
            at: [25, 50],
            text: "5",
            tone: "on",
          },
          {
            id: "23",
            at: [75, 50],
            text: "23",
          },
          {
            id: "2",
            at: [11, 88],
            text: "2",
            tone: "on",
          },
          {
            id: "8",
            at: [38, 88],
            text: "8",
            tone: "on",
          },
          {
            id: "16",
            at: [62, 88],
            text: "16",
          },
          {
            id: "38",
            at: [89, 88],
            text: "38",
          },
        ],
        links: [
          {
            from: "12",
            to: "5",
          },
          {
            from: "12",
            to: "23",
          },
          {
            from: "5",
            to: "2",
          },
          {
            from: "5",
            to: "8",
          },
          {
            from: "23",
            to: "16",
          },
          {
            from: "23",
            to: "38",
          },
        ],
        height: 200,
      },
    },
    {
      text: "探すときは、根から始めて、探す数と比べながら左か右へ下ります。1段下りるたびに、【もう片方の枝】は全部見なくて済みます。",
      figure: "movable",
    },
    {
      text: "新しい数を足すときも、同じように下りて、空いた所に置くだけです。左、自分、右の順にたどれば、【小さい順】に取り出せます。",
      figure: {
        kind: "steps",
        steps: [
          ["左の枝", "2　5　8"],
          ["自分", "12"],
          ["右の枝", "16　23　38"],
        ],
      },
    },
    {
      text: "ただし、小さい順に足していくと、右へ一直線に伸びてしまいます。これでは端から探すのと同じなので、左右の高さをそろえる【平衡木】が使われます。",
      figure: {
        kind: "side",
        sides: [
          {
            title: "かたよった木",
            note: "多くて4回",
            picture: {
              kind: "steps",
              steps: [["2"], ["5"], ["8"], ["12"]],
            },
          },
          {
            title: "そろえた木",
            note: "多くて3回",
            picture: {
              kind: "graph",
              label: "左右の高さをそろえた木",
              nodes: [
                {
                  id: "5",
                  at: [50, 12],
                  text: "5",
                },
                {
                  id: "2",
                  at: [20, 50],
                  text: "2",
                },
                {
                  id: "8",
                  at: [78, 50],
                  text: "8",
                },
                {
                  id: "12",
                  at: [78, 88],
                  text: "12",
                },
              ],
              links: [
                {
                  from: "5",
                  to: "2",
                },
                {
                  from: "5",
                  to: "8",
                },
                {
                  from: "8",
                  to: "12",
                },
              ],
              height: 180,
            },
          },
        ],
      },
    },
  ],
  summary: "小さいものは左、大きいものは右。分かれ道を選ぶだけで、目当てに着く。",
  terms: ["木構造", "根、葉", "2分探索木", "平衡木"],
};
