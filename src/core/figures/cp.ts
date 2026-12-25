import { choose } from "../figure";
import type { Picture } from "../picture";

const DAYS = { A: 3, B: 5, C: 2, D: 4, E: 1 } as const;
type Task = keyof typeof DAYS;

const ROUTES: readonly (readonly Task[])[] = [
  ["A", "B", "E"],
  ["A", "C", "D", "E"],
];

const lengthOf = (route: readonly Task[], late?: Task) =>
  route.reduce((sum, task) => sum + DAYS[task] + (task === late ? 1 : 0), 0);

const totalOf = (late?: Task) => Math.max(...ROUTES.map((route) => lengthOf(route, late)));

function pictureOf(late?: Task): Picture {
  const total = totalOf(late);
  const longest = new Set(ROUTES.filter((route) => lengthOf(route, late) === total).flat());
  const node = (id: Task, at: readonly [number, number]) => ({
    id,
    at,
    text: `${id}　${DAYS[id] + (id === late ? 1 : 0)}日`,
    tone: longest.has(id) ? ("on" as const) : undefined,
  });
  const link = (from: Task, to: Task) => ({
    from,
    to,
    arrow: true,
    tone: longest.has(from) && longest.has(to) ? ("on" as const) : undefined,
  });
  return {
    kind: "stack",
    pictures: [
      {
        kind: "graph",
        label: `作業の順番。一番長い道は${total}日`,
        height: 170,
        nodes: [
          node("A", [12, 50]),
          node("B", [50, 14]),
          node("C", [36, 86]),
          node("D", [64, 86]),
          node("E", [88, 50]),
        ],
        links: [link("A", "B"), link("B", "E"), link("A", "C"), link("C", "D"), link("D", "E")],
      },
      {
        kind: "facts",
        facts: ROUTES.map((route) => [
          route.join("→"),
          `${lengthOf(route, late)}日`,
          lengthOf(route, late) === total ? "on" : undefined,
        ]),
      },
    ],
  };
}

const PLAN = totalOf();
const TASKS = ["A", "B", "C", "D", "E"] as const;

export default choose({
  goal: "作業を1つ選んで1日遅らせ、全体も遅れる作業と、全体は遅れない作業を見つけてください",
  label: "1日遅らせる作業",
  choices: [
    {
      name: "なし",
      picture: pictureOf(),
      result: `全体は${PLAN}日です。一番長い道は、A→C→D→E です。`,
    },
    ...TASKS.map((task) => {
      const total = totalOf(task);
      return {
        name: task,
        picture: pictureOf(task),
        result:
          total > PLAN
            ? `${task}が1日遅れると、全体も${total}日に延びました。${task}は、一番長い道の作業です。`
            : `${task}が1日遅れても、全体は${total}日のままです。${task}には、1日の余裕がありました。`,
      };
    }),
  ],
});
