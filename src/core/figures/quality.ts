import { press } from "../figure";
import type { Picture } from "../picture";

const CAUSES = [
  ["画面の文字の間違い", 6],
  ["入力の確かめ忘れ", 45],
  ["通信が切れたとき", 9],
  ["仕様の思い違い", 32],
  ["そのほか", 8],
] as const;

const TOTAL = CAUSES.reduce((sum, [, count]) => sum + count, 0);
const SORTED = CAUSES.toSorted(([, a], [, b]) => b - a);
const TOP = SORTED.slice(0, 2);
const TOP_COUNT = TOP.reduce((sum, [, count]) => sum + count, 0);

const pictureOf = (causes: typeof SORTED, top: number): Picture => ({
  kind: "bars",
  max: 50,
  bars: causes.map(([name, count], index) => [
    name,
    count,
    `${count}件`,
    index < top ? "on" : undefined,
  ]),
});

export default press({
  goal: "「多い順に並べる」を押して、100件の不具合が、いくつの原因に集まっているかを見つけてください",
  button: "多い順に並べる",
  before: {
    picture: pictureOf([...CAUSES], 0),
    result: `見つかった順に並んでいます。全部で${TOTAL}件ですが、どこから直せばよいか分かりにくい並び方です。`,
  },
  after: {
    picture: pictureOf(SORTED, TOP.length),
    result: `上の${TOP.length}つだけで${TOP_COUNT}件、全体の${Math.round((TOP_COUNT / TOTAL) * 100)}%でした。まず「${TOP[0]?.[0]}」から手を打ちます。`,
  },
});
