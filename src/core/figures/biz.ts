import { walk } from "../figure";
import type { Picture } from "../picture";

type Numbers = { orders: number; stock: number; coming: number; sales: number };

const PRICE = 3000;
const REORDER = 10;
const LOT = 30;

const START: Numbers = { orders: 0, stock: 10, coming: 0, sales: 0 };
const ordered: Numbers = { ...START, orders: 1 };
const shipped: Numbers = { ...ordered, stock: ordered.stock - 1 };
const restocked: Numbers = { ...shipped, coming: LOT };
const booked: Numbers = { ...restocked, sales: PRICE };

const pictureOf = (now: Numbers, at?: number): Picture => ({
  kind: "table",
  head: ["係", "見ている数字", "いま"],
  rows: [
    ["店先", "今日の注文", `${now.orders}件`],
    ["倉庫", "在庫", `${now.stock}個`],
    ["仕入れ", "注文中", `${now.coming}個`],
    ["会計", "今日の売上", `${now.sales.toLocaleString("ja-JP")}円`],
  ],
  ...(at === undefined ? {} : { on: [at] }),
});

export default walk({
  goal: "注文を1件入れて、4つの係の数字が、順番に変わっていくのを見てください",
  note: `1個${PRICE.toLocaleString("ja-JP")}円で、在庫が${REORDER}個を切ったら${LOT}個仕入れる例です。`,
  start: {
    picture: pictureOf(START),
    result: "開店したばかりです。4つの係は、同じデータを見ています。",
  },
  steps: [
    {
      next: "注文が入る",
      picture: pictureOf(ordered, 0),
      result: "店先に注文が1件入りました。人が打ち込むのは、この1回だけです。",
    },
    {
      next: "倉庫へ",
      picture: pictureOf(shipped, 1),
      result: `在庫が${shipped.stock}個に減りました。倉庫の人は、電話を待たずに箱に詰め始められます。`,
    },
    {
      next: "仕入れへ",
      picture: pictureOf(restocked, 2),
      result: `在庫が${REORDER}個を切ったので、${LOT}個の仕入れが自動で出ました。品切れに気づくのを待つ必要はありません。`,
    },
    {
      next: "会計へ",
      picture: pictureOf(booked, 3),
      result: `売上に${PRICE.toLocaleString("ja-JP")}円が入りました。1件の注文が、4つの係の数字を全部動かしました。`,
    },
  ],
});
