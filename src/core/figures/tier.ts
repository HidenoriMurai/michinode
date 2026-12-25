import { choose } from "../figure";

const ARRIVING = 60;
const MINUTES = 10;

type Role = readonly [name: string, machines: number, perMachine: number];

function choiceOf(name: string, roles: readonly Role[], tell: (waiting: number) => string) {
  const capacity = Math.min(...roles.map(([, machines, each]) => machines * each));
  const waiting = Math.max(0, ARRIVING - capacity) * MINUTES;
  return {
    name,
    picture: {
      kind: "stack" as const,
      pictures: [
        {
          kind: "table" as const,
          head: ["役割", "台数", "1分にさばける人"],
          rows: roles.map(([role, machines, each]) => [
            role,
            `${machines}台`,
            `${machines * each}人`,
          ]),
          on: roles.flatMap(([, machines, each], index) =>
            machines * each === capacity && capacity < ARRIVING ? [index] : [],
          ),
        },
        {
          kind: "facts" as const,
          facts: [
            ["使う機械", `${roles.reduce((sum, [, machines]) => sum + machines, 0)}台`] as const,
            [`${MINUTES}分後に待つ人`, `${waiting}人`, "on"] as const,
          ],
        },
      ],
    },
    result: tell(waiting),
  };
}

export default choose({
  goal: "1分に60人が来る、混んだ日です。機械の分け方を切り替えて、待つ人の数を見比べてください",
  note: "さばける人数は、分かりやすくした例です。",
  label: "機械の分け方",
  choices: [
    choiceOf(
      "1台で全部",
      [["全部の役", 1, 40]],
      (waiting) => `1分に40人しかさばけず、10分後には${waiting}人が待っています。`,
    ),
    choiceOf(
      "役割で分ける",
      [
        ["店先", 1, 100],
        ["調理場", 1, 45],
        ["倉庫", 1, 90],
      ],
      (waiting) =>
        `分けただけでは、まだ${waiting}人が待ちます。でも、混んでいるのは調理場だけだと分かりました。`,
    ),
    choiceOf(
      "調理場だけ増やす",
      [
        ["店先", 1, 100],
        ["調理場", 2, 45],
        ["倉庫", 1, 90],
      ],
      (waiting) =>
        `調理場を1台増やしただけで、待つ人は${waiting}人になりました。ほかの役は、そのままで足ります。`,
    ),
  ],
});
