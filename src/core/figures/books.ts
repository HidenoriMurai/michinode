import { walk } from "../figure";
import type { Picture } from "../picture";

const START = 50;

/** その月に動く、手元のお金と、もうけ（万円） */
const MONTHS = [
  {
    next: "4月　仕入れる",
    cash: -40,
    profit: 0,
    result: "40万円で仕入れて、すぐに払いました。帽子は残っているので、もうけは減っていません。",
  },
  {
    next: "5月　全部売れる",
    cash: 0,
    profit: 20,
    result:
      "60万円で売れて、20万円のもうけです。でも、代金をもらえるのは7月なので、手元は増えません。",
  },
  {
    next: "6月　家賃を払う",
    cash: -15,
    profit: -15,
    result:
      "もうけは5万円の黒字なのに、手元のお金が5万円足りません。ここで払えないと、店は倒れます。",
  },
  {
    next: "7月　代金が入る",
    cash: 60,
    profit: 0,
    result: "ようやく60万円が入りました。もうけの5万円が、手元のお金にも表れました。",
  },
] as const;

const total = (at: number, of: "cash" | "profit") =>
  MONTHS.slice(0, at).reduce((sum, month) => sum + month[of], of === "cash" ? START : 0);

const man = (value: number) => `${value < 0 ? "−" : ""}${Math.abs(value)}万円`;

const pictureOf = (at: number): Picture => {
  const [cash, profit] = [total(at, "cash"), total(at, "profit")];
  return {
    kind: "bars",
    max: 60,
    bars: [
      ["もうけ（足していった分）", Math.max(0, profit), man(profit)],
      ["手元のお金", Math.max(0, cash), man(cash), "on"],
    ],
  };
};

export default walk({
  goal: "1か月ずつ追って、もうけと、手元のお金が、どこでずれるかを見てください",
  note: "手元に50万円ある店の例です。売った代金は、2か月後に入ります。",
  start: {
    picture: pictureOf(0),
    result: "4月の初めです。手元に50万円あり、もうけはまだありません。",
  },
  steps: MONTHS.map(({ next, result }, index) => ({ next, result, picture: pictureOf(index + 1) })),
});
