import { type TraceStep, trace } from "../figure";

function* run(): Generator<TraceStep> {
  let stock = 3;
  yield {
    line: 1,
    facts: [
      ["次に読む番号", "2", "on"],
      ["在庫", "3", "on"],
    ],
    result: "1番を実行して、在庫は3。次に読む番号は、1つ進んで2です。",
  };
  while (stock > 0) {
    stock -= 1;
    yield {
      line: 2,
      facts: [
        ["次に読む番号", "3", "on"],
        ["在庫", String(stock), "on"],
      ],
      result: `2番を実行して、在庫は${stock}に減りました。次に読む番号は3です。`,
    };
    const jumps = stock > 0;
    yield {
      line: 3,
      facts: [
        ["次に読む番号", jumps ? "2" : "4", "on"],
        ["在庫", String(stock)],
      ],
      result: jumps
        ? `在庫は${stock}で、0ではありません。次に読む番号を2に書き換えて、上へ飛びます。`
        : "在庫が0になったので、飛びません。番号は、そのまま4へ進みます。",
    };
  }
  yield { line: 4, facts: [["在庫", "0"]], result: "4番を読んで、止まりました。" };
}

export default trace({
  goal: "命令を1つずつ実行して、「次に読む番号」が進んだり、戻ったりするのを見てください",
  lines: ["在庫を3にする", "在庫を1つ減らす", "在庫が0でなければ、2番へ飛ぶ", "止まる"],
  start: {
    facts: [
      ["次に読む番号", "1"],
      ["在庫", "なし"],
    ],
    result: "メモリに4つの命令が並んでいます。次に読むのは1番です。",
  },
  run: run(),
  next: (line) => `${line}番を実行する`,
});
