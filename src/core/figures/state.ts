import type { FigureModel } from "../figure";
import type { Picture } from "../picture";

const COIN = 50;
const PRICE = 100;

type State = { money: number; result: string };

const START: State = { money: 0, result: "いまは「0円」の状態です。まだ、何も入れていません。" };

function insert({ money }: State): State {
  if (money >= PRICE) {
    return { money, result: `もう${PRICE}円入っているので、硬貨はそのまま戻ってきました。` };
  }
  const next = money + COIN;
  return {
    money: next,
    result:
      next >= PRICE
        ? `「${money}円」から「${next}円」へ移りました。これで、買うボタンが効くようになります。`
        : `「${money}円」から「${next}円」へ移りました。ジュースは${PRICE}円なので、まだ足りません。`,
  };
}

function buy({ money }: State): State {
  return money >= PRICE
    ? { money: 0, result: "ジュースが出て、「0円」へ戻りました。" }
    : { money, result: `「${money}円」の状態では、買うボタンを押しても何も起きません。` };
}

const pictureOf = (money: number): Picture => ({
  kind: "graph",
  label: `自動販売機の状態遷移図。いまは${money}円`,
  height: 170,
  nodes: [
    { id: "0", at: [12, 34], text: "0円", tone: money === 0 ? "on" : undefined },
    { id: "50", at: [50, 34], text: "50円", tone: money === 50 ? "on" : undefined },
    { id: "100", at: [88, 34], text: "100円", tone: money === 100 ? "on" : undefined },
    { id: "out", at: [50, 86], text: "買う" },
  ],
  links: [
    { from: "0", to: "50", text: "50円", arrow: true },
    { from: "50", to: "100", text: "50円", arrow: true },
    { from: "100", to: "out", arrow: true },
    { from: "out", to: "0", arrow: true },
  ],
});

const state: FigureModel<State> = {
  goal: "50円を入れたり、買うボタンを押したりして、今の状態によって起きることが変わるのを見てください",
  note: "50円だけが使える、100円のジュースの自動販売機です。",
  initial: START,
  view: (current) => ({
    picture: pictureOf(current.money),
    result: current.result,
    controls: [
      {
        kind: "buttons",
        buttons: [
          { label: "50円を入れる", to: insert(current) },
          { label: "買うを押す", to: buy(current) },
        ],
      },
    ],
  }),
};

export default state;
