import { type TraceStep, trace } from "../figure";
import type { Picture } from "../picture";

/** 番号は1から数える。`next` の−1は、もう次がいない印 */
const ITEMS = [
  { name: "みかん", next: 3 },
  { name: "もも", next: -1 },
  { name: "ぶどう", next: 2 },
  { name: "りんご", next: 1 },
] as const;
const HEAD = 4;

const signed = (value: number) => String(value).replace("-", "−");
const itemAt = (place: number) => ITEMS[place - 1] ?? { name: "", next: -1 };

function table(now: number | null): Picture {
  return {
    kind: "table",
    head: ["番号", "名前 val", "次の番号 next"],
    rows: ITEMS.map(({ name, next }, index) => [String(index + 1), name, signed(next)]),
    ...(now === null || now < 0 ? {} : { on: [now - 1] }),
  };
}

function* run(): Generator<TraceStep> {
  let cur = HEAD;
  const shown: string[] = [];
  const facts = (tone?: "on"): TraceStep["facts"] => [
    ["cur", signed(cur), tone],
    ["出力", shown.join("、") || "なし", tone ? undefined : "on"],
  ];
  yield {
    line: 1,
    facts: facts("on"),
    picture: table(cur),
    result: `先頭は${HEAD}番です。curに${HEAD}を入れました。`,
  };
  while (cur > 0) {
    const { name, next } = itemAt(cur);
    shown.push(name);
    yield {
      line: 3,
      facts: facts(),
      picture: table(cur),
      result: `${cur}番の名前「${name}」を出力しました。`,
    };
    const from = cur;
    cur = next;
    yield {
      line: 4,
      facts: facts("on"),
      picture: table(cur),
      result:
        next > 0
          ? `${from}番のnextは${next}なので、次は${next}番へ行きます。`
          : `${from}番のnextは−1なので、もう次はいません。`,
    };
  }
  yield {
    line: 2,
    facts: facts(),
    picture: table(null),
    result: `curが−1になったので、終わります。出力は「${shown.join("、")}」の順でした。`,
  };
}

export default trace({
  goal: "1行ずつ動かして、nextに書かれた番号の順に、たどっていくのを見てください",
  lines: [
    "cur ← head",
    "while (cur ≠ －1)",
    "　val[cur] を出力する",
    "　cur ← next[cur]",
    "endwhile",
  ],
  start: {
    facts: [
      ["head", String(HEAD)],
      ["cur", "なし"],
    ],
    picture: table(null),
    result: "4つの名前が、ばらばらの順に入っています。先頭の番号はheadにあります。",
  },
  run: run(),
});
