import { choose } from "../figure";

/** 問い合わせの番号（16ビット）と、出口の番号に使える数 */
const IDS = 2 ** 16;
const PORTS = 65536 - 1024;
/** 本物の答えが届くまでに攻撃者が送れる偽の答えの数と、攻撃をくり返す回数 */
const FAKES = 10_000;
const TRIES = 1000;

const accepted = (combinations: number) => (TRIES * FAKES) / combinations;
const inTenThousands = (value: number) => Math.round(value / 10_000).toLocaleString("ja-JP");

const SAME = Math.round(accepted(IDS));
const SCATTERED = Math.round(accepted(IDS * PORTS));

function choiceOf(name: string, port: string, tone: string, count: number, result: string) {
  return {
    name,
    picture: {
      kind: "stack" as const,
      pictures: [
        {
          kind: "facts" as const,
          facts: [["出口の番号", port] as const, ["番号の組合せ", tone] as const],
        },
        {
          kind: "bars" as const,
          max: TRIES,
          bars: [
            [
              "1,000回のうち、受け取られた回数",
              count,
              count ? `約${count}回` : "0回",
              "on",
            ] as const,
          ],
        },
      ],
    },
    result,
  };
}

export default choose({
  goal: "偽の答えを送る攻撃を1,000回くり返します。出口の番号が同じ場合と、ばらばらの場合で、受け取られる回数を見比べてください",
  note: "1回の攻撃で、偽の答えを1万通送れるとした計算です。",
  label: "問い合わせの、出口の番号",
  choices: [
    choiceOf(
      "いつも同じ",
      "5300番だけ",
      `約${inTenThousands(IDS)}万通り`,
      SAME,
      `当てるのは、問い合わせの番号だけです。1,000回のうち約${SAME}回も、偽の答えが受け取られました。`,
    ),
    choiceOf(
      "毎回ばらばら",
      "毎回変わる",
      `約${Math.round((IDS * PORTS) / 1e8)}億通り`,
      SCATTERED,
      `出口の番号も当てなければならず、1回も受け取られませんでした。当たるのは、約${inTenThousands(TRIES / accepted(IDS * PORTS))}万回に1回です。`,
    ),
  ],
});
