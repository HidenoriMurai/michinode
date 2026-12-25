import { choose } from "../figure";

const MEMBERS = 1000;
/** 攻撃する人の条件。候補を全部試せば、必ず当たるとする */
const CANDIDATES = 1e9;
const HASHES_PER_SECOND = 1e8;
const HOUR = 3600;
const REPEATS = 100_000;

/** 1時間で破られる人数。`perMember` は、1人を破るのに必要な計算の回数 */
const brokenInAnHour = (perMember: number) =>
  Math.min(MEMBERS, Math.floor((HASHES_PER_SECOND * HOUR) / perMember));

const format = (value: number) => value.toLocaleString("ja-JP");

function choiceOf(name: string, stored: string, broken: number, result: string) {
  return {
    name,
    picture: {
      kind: "stack" as const,
      pictures: [
        { kind: "facts" as const, facts: [["盗まれた記録の例", stored] as const] },
        {
          kind: "bars" as const,
          max: MEMBERS,
          bars: [["1時間で破られた人数", broken, `${format(broken)}人`, "on"] as const],
        },
      ],
    },
    result,
  };
}

const salted = brokenInAnHour(CANDIDATES);
const stretched = brokenInAnHour(CANDIDATES * REPEATS);
const secondsEach = CANDIDATES / HASHES_PER_SECOND;

export default choose({
  goal: `会員${format(MEMBERS)}人分の記録が盗まれました。しまい方を切り替えて、1時間で破られる人数を見比べてください`,
  note: "全員がよくあるパスワードを使い、攻撃する人は候補10億個を、1秒に1億回の速さで試すとしています。",
  label: "しまい方",
  choices: [
    choiceOf(
      "そのまま",
      "sakura123",
      MEMBERS,
      "計算するまでもなく、盗まれた瞬間に全員分が読まれました。",
    ),
    choiceOf(
      "指紋だけ",
      "9f2c…",
      MEMBERS,
      `候補の指紋を1回ずつ作れば、全員と一度に見比べられます。${secondsEach}秒で全員が破られました。`,
    ),
    choiceOf(
      "おまけ付き",
      "x7Q　c03e…",
      salted,
      `1人ずつおまけが違うので、1人ごとに計算し直しです。1人に${secondsEach}秒かかり、1時間では${format(salted)}人までです。`,
    ),
    choiceOf(
      "何度も計算",
      "x7Q　77a4…",
      stretched,
      `1回試すのに${format(REPEATS / 10000)}万回の計算が要ります。1人破るだけで約${Math.floor((secondsEach * REPEATS) / 86400)}日かかり、1時間では1人も破られません。`,
    ),
  ],
});
