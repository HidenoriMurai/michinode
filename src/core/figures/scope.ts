import { choose } from "../figure";
import type { Picture } from "../picture";

const PLAN = 40;

type Request = { name: string; days: number };

const REQUESTS: readonly Request[] = [
  { name: "ポイントも付けたい", days: 12 },
  { name: "色をもう1つ選びたい", days: 2 },
  { name: "外国語のページもほしい", days: 15 },
];

/** 受けた頼みごとの日数だけ、終わる日が延びる */
const finishOf = (accepted: readonly Request[]) =>
  accepted.reduce((sum, { days }) => sum + days, PLAN);

function pictureOf(decide: (request: Request) => string, finish: number): Picture {
  return {
    kind: "stack",
    pictures: [
      {
        kind: "table",
        head: ["増えた頼みごと", "日数", "返事"],
        rows: REQUESTS.map((request) => [request.name, `${request.days}日`, decide(request)]),
      },
      {
        kind: "bars",
        max: finishOf(REQUESTS),
        bars: [
          ["はじめの計画", PLAN, `${PLAN}日`],
          ["終わる日", finish, `${finish}日`, "on"],
        ],
      },
    ],
  };
}

const small = REQUESTS.filter(({ days }) => days <= 5);
const [all, some] = [finishOf(REQUESTS), finishOf(small)];

export default choose({
  goal: "頼みごとが3つ増えました。影響を調べてから受けるかどうかを切り替えて、終わる日のずれを見比べてください",
  label: "影響を調べてから受ける",
  choices: [
    {
      name: "なし",
      picture: pictureOf(() => "受けた", all),
      result: `3つとも「いいですよ」と受けたら、${all - PLAN}日も延びました。約束した開店の日に、間に合いません。`,
    },
    {
      name: "あり",
      picture: pictureOf((request) => (small.includes(request) ? "受けた" : "次に回す"), some),
      result: `日数を調べてから話し合い、小さい1つだけを受けました。延びたのは${some - PLAN}日で済みます。`,
    },
  ],
});
