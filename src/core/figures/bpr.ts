import { choose } from "../figure";
import type { Picture } from "../picture";

type Step = readonly [name: string, minutes: number];

const BEFORE: readonly Step[] = [
  ["紙に書き写す", 10],
  ["上司の判子を待つ", 120],
  ["表に打ち直す", 15],
  ["在庫の係に電話する", 20],
  ["返事をする", 5],
];

/** 注文は直接データで入り、判子は高い注文だけにした */
const AFTER: readonly Step[] = [
  ["在庫を自動で確かめる", 1],
  ["返事をする", 5],
];

const minutesOf = (steps: readonly Step[]) => steps.reduce((sum, [, minutes]) => sum + minutes, 0);

const pictureOf = (steps: readonly Step[]): Picture => ({
  kind: "stack",
  pictures: [
    { kind: "steps", steps: steps.map(([name, minutes]) => [name, `${minutes}分`]) },
    {
      kind: "facts",
      facts: [
        ["手順の数", `${steps.length}つ`],
        ["返事までの時間", `${minutesOf(steps)}分`, "on"],
      ],
    },
  ],
});

export default choose({
  goal: "注文を受ける仕事を、見直す前と後で切り替えて、手順の数と、返事までの時間を見比べてください",
  label: "仕事のやり方",
  choices: [
    {
      name: "見直す前",
      picture: pictureOf(BEFORE),
      result: `返事まで${minutesOf(BEFORE)}分です。そのほとんどは、判子を待っている時間でした。`,
    },
    {
      name: "見直した後",
      picture: pictureOf(AFTER),
      result: `返事まで${minutesOf(AFTER)}分になりました。手順を速くしたのではなく、書き写しと、ふだんの判子をなくしたからです。`,
    },
  ],
});
