import { slide } from "../figure";
import type { GraphLink, GraphNode } from "../picture";

const MIN = 2;
const MAX = 10;
const START = 3;

const pairsOf = (people: number) => (people * (people - 1)) / 2;

/** 人を円に並べる */
function placeOf(index: number, people: number): readonly [number, number] {
  const angle = (index / people) * 2 * Math.PI - Math.PI / 2;
  return [Math.round(50 + 40 * Math.cos(angle)), Math.round(50 + 40 * Math.sin(angle))];
}

export default slide({
  goal: "人数を増やして、話をする組合せの数が、急に増えていくのを見てください",
  label: "人数",
  min: MIN,
  max: MAX,
  start: START,
  text: (people) => `${people}人`,
  scene: (people) => {
    const ids = Array.from({ length: people }, (_, index) => index + 1);
    const nodes = ids.map(
      (id, index): GraphNode => ({
        id: String(id),
        at: placeOf(index, people),
        text: String(id),
        tone: "on",
      }),
    );
    const links = ids.flatMap((from) =>
      ids
        .filter((to) => to > from)
        .map((to): GraphLink => ({ from: String(from), to: String(to) })),
    );
    return {
      picture: {
        kind: "stack",
        pictures: [
          {
            kind: "graph",
            label: `${people}人が、お互いに話をする線`,
            height: 240,
            nodes,
            links,
          },
          {
            kind: "facts",
            facts: [
              ["人数", `${people}人`],
              ["話をする組合せ", `${pairsOf(people)}通り`, "on"],
            ],
          },
        ],
      },
      result:
        people === START
          ? `${people}人なら、組合せは${pairsOf(people)}通りです。まだ、全員で話しても時間はかかりません。`
          : `${people}人では${pairsOf(people)}通りです。${START}人のときと比べて、人数は約${Number((people / START).toFixed(1))}倍、組合せは約${Number((pairsOf(people) / pairsOf(START)).toFixed(1))}倍です。`,
    };
  },
});
