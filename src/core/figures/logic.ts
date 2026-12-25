import type { FigureModel } from "../figure";

type State = { member: boolean; coupon: boolean };

function resultOf({ member, coupon }: State): string {
  if (member && coupon) return "両方が1なので、ANDとORは1。XORは、違わないので0です。";
  if (member || coupon) return "片方だけが1なので、ORとXORは1。ANDは、両方ではないので0です。";
  return "両方が0なので、3つとも0です。";
}

const logic: FigureModel<State> = {
  goal: "2つの条件を切り替えて、AND、OR、XORの結果が、どこで分かれるかを見てください",
  initial: { member: false, coupon: false },
  view: (state) => {
    const { member, coupon } = state;
    const rows = [
      ["AND", "両方とも", member && coupon],
      ["OR", "どちらかだけでも", member || coupon],
      ["XOR", "違っていたら", member !== coupon],
    ] as const;
    return {
      picture: {
        kind: "table",
        head: ["", "意味", "結果"],
        rows: rows.map(([name, meaning, on]) => [name, meaning, on ? "1" : "0"]),
        on: rows.flatMap(([, , on], index) => (on ? [index] : [])),
      },
      result: resultOf(state),
      controls: [
        {
          kind: "switches",
          switches: [
            {
              label: "会員かどうか",
              caption: "会員",
              on: member,
              to: { ...state, member: !member },
            },
            {
              label: "クーポンがあるかどうか",
              caption: "クーポン",
              on: coupon,
              to: { ...state, coupon: !coupon },
            },
          ],
        },
      ],
    };
  },
};

export default logic;
