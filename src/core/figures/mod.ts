import { press } from "../figure";
import type { Picture } from "../picture";

const PARTS = ["注文", "見積り", "請求書", "お知らせ"] as const;
const [OLD, NEW] = ["700円", "800円"] as const;

function pictureOf(fee: string, changed: boolean): Picture {
  const mark = (changes: boolean) => (changed && changes ? `${fee}（直した）` : fee);
  return {
    kind: "side",
    sides: [
      {
        title: "それぞれが送料を持つ",
        picture: {
          kind: "table",
          head: ["部品", "送料"],
          rows: PARTS.map((part) => [part, mark(true)]),
          ...(changed ? { on: PARTS.map((_, index) => index) } : {}),
        },
      },
      {
        title: "送料の部品に聞く",
        picture: {
          kind: "table",
          head: ["部品", "送料"],
          rows: [["送料", mark(true)], ...PARTS.map((part) => [part, "聞く"])],
          ...(changed ? { on: [0] } : {}),
        },
      },
    ],
  };
}

export default press({
  goal: "「送料を変える」を押して、つながり方の違う2つで、直す場所の数を見比べてください",
  button: "送料を変える",
  before: {
    picture: pictureOf(OLD, false),
    result: "どちらも、送料は700円で正しく動いています。違いは、送料を書いてある場所の数です。",
  },
  after: {
    picture: pictureOf(NEW, true),
    result: `左は${PARTS.length}か所、右は1か所を直しました。左は、1つでも直し忘れると、請求書だけ金額が違うことになります。`,
  },
});
