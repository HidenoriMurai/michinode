import { press } from "../figure";
import type { Picture } from "../picture";

const MONTHS = 12;
const LEAKED = 6;

function side(title: string, note: string, read: number) {
  const picture: Picture = {
    kind: "stack",
    pictures: [
      {
        kind: "tiles",
        columns: 6,
        tiles:
          read === MONTHS
            ? [["読まれた月", MONTHS, "gone"]]
            : read === 0
              ? [["守られた月", MONTHS, "on"]]
              : [
                  ["守られた月", MONTHS - read, "on"],
                  ["読まれた月", read, "gone"],
                ],
      },
      { kind: "facts", facts: [["読まれた分", `${read}か月分`, read ? "on" : undefined]] },
    ],
  };
  return { title, note, picture };
}

const pictureOf = (same: number, monthly: number): Picture => ({
  kind: "side",
  sides: [
    side("ずっと同じ鍵", "1つの鍵で12か月", same),
    side("毎月替える鍵", "12個の鍵で12か月", monthly),
  ],
});

export default press({
  goal: `1年分の記録を暗号にしてあります。${LEAKED}月の鍵が漏れたとき、読まれる量を見比べてください`,
  note: "漏れた鍵で、暗号にした記録を開けられるとしています。",
  button: `${LEAKED}月の鍵が漏れた`,
  before: {
    picture: pictureOf(0, 0),
    result: "どちらも、12か月分の記録が守られています。",
  },
  after: {
    picture: pictureOf(MONTHS, 1),
    result: `同じ鍵だと、${MONTHS}か月分が全部読まれました。毎月替えていれば、読まれるのは${LEAKED}月の1か月分だけです。`,
  },
});
