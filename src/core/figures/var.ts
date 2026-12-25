import { type TraceStep, trace } from "../figure";

function* run(): Generator<TraceStep> {
  let stock = 10;
  yield {
    line: 1,
    facts: [
      ["在庫", String(stock), "on"],
      ["注文", "なし"],
    ],
    result: "在庫の箱ができて、10が入りました。",
  };
  const orders = [3, 4];
  for (const [index, order] of orders.entries()) {
    yield {
      line: index === 0 ? 2 : 4,
      facts: [
        ["在庫", String(stock)],
        ["注文", String(order), "on"],
      ],
      result:
        index === 0
          ? "注文の箱ができて、3が入りました。在庫の箱は、そのままです。"
          : "注文の箱に4を入れました。前に入っていた3は消えます。",
    };
    const before = stock;
    stock -= order;
    yield {
      line: index === 0 ? 3 : 5,
      facts: [
        ["在庫", String(stock), "on"],
        ["注文", String(order)],
      ],
      result: `今の中身を使って、${before} − ${order} を計算しました。答えの${stock}を、在庫の箱に入れ直します。`,
    };
  }
}

export default trace({
  goal: "1行ずつ動かして、「在庫」と「注文」の箱の中身が、いつ変わるかを見てください",
  lines: ["在庫 ← 10", "注文 ← 3", "在庫 ← 在庫 － 注文", "注文 ← 4", "在庫 ← 在庫 － 注文"],
  start: {
    facts: [
      ["在庫", "なし"],
      ["注文", "なし"],
    ],
    result: "箱は、まだありません。1行目から動かします。",
  },
  run: run(),
});
