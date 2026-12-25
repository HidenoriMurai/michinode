import type { FigureModel } from "../figure";

const COUNT = 16;

type State = { place: number; way: 1 | -1 | null };

const digits = (place: number) => place.toString(2).padStart(4, "0");
const turn = (place: number, by: number) => (place + by + COUNT) % COUNT;
/** 左端が1なら、マイナスとして読む。 */
const read = (place: number) => String(place < 8 ? place : place - COUNT).replace("-", "−");

function resultOf({ place, way }: State): string {
  const now = `${digits(place)}は、${read(place)}と読みます。`;
  if (way === -1 && place === 15) return `0000の1つ前は1111。${now}`;
  if (way === 1 && place === 0) return `1111の次は0000に戻りました。${now}`;
  if (way === 1 && place === 8)
    return "7の次で、左端が1になりました。1000は、いちばん小さい−8です。";
  if (way === -1 && place === 7) return "−8の1つ前は、いちばん大きい7です。左端は0になりました。";
  return now;
}

const neg: FigureModel<State> = {
  goal: "メーターを1つずつ回して、0の1つ前と、7の次に、何が出るかを見てください",
  initial: { place: 0, way: null },
  view: (state) => {
    const { place } = state;
    const shown = [turn(place, -1), place, turn(place, 1)];
    return {
      picture: {
        kind: "table",
        head: ["メーター", "読み方", ""],
        rows: shown.map((at, index) => [
          digits(at),
          read(at),
          ["1つ前", "いまここ", "1つ次"][index] ?? "",
        ]),
        on: [1],
      },
      result: resultOf(state),
      controls: [
        {
          kind: "buttons",
          buttons: [
            { label: "1つ戻す", to: { place: turn(place, -1), way: -1 } },
            { label: "1つ回す", to: { place: turn(place, 1), way: 1 } },
          ],
        },
      ],
    };
  },
};

export default neg;
