import { choose } from "../figure";

const PEOPLE = [
  ["101", "佐藤", "横浜"],
  ["102", "鈴木", "大阪"],
  ["103", "佐藤", "福岡"],
] as const;

function choiceOf(id: string) {
  const at = PEOPLE.findIndex(([other]) => other === id);
  const person = PEOPLE[at];
  return {
    name: id,
    picture: {
      kind: "stack" as const,
      pictures: [
        {
          kind: "table" as const,
          caption: "注文の表",
          head: ["注文番号", "会員番号", "金額"],
          rows: [["1", person ? id : `${id}（断られた）`, "3,000"]],
          ...(person ? { on: [0] } : {}),
        },
        {
          kind: "table" as const,
          caption: "お客さんの表",
          head: ["会員番号", "名前", "町"],
          rows: PEOPLE,
          ...(person ? { on: [at] } : {}),
        },
      ],
    },
    result: person
      ? `注文1は、${id}番の${person[1]}さん（${person[2]}）につながっています。`
      : `${id}番のお客さんはいません。相手がいない番号なので、データベースが書き込みを断りました。`,
  };
}

export default choose({
  goal: "注文1の会員番号を書き換えて、つながるお客さんが変わるのと、断られるときを見てください",
  label: "注文1の会員番号",
  choices: ["102", "101", "103", "109"].map(choiceOf),
});
