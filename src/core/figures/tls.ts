import { walk } from "../figure";
import type { Picture } from "../picture";

const SENT = [
  { from: "ブラウザ", what: "鍵の材料", seen: "読める" },
  { from: "サーバ", what: "鍵の材料", seen: "読める" },
  { from: "サーバ", what: "証明書と署名", seen: "読めない" },
  { from: "ブラウザ", what: "帽子を1つください", seen: "読めない" },
] as const;

const pictureOf = (done: number): Picture => ({
  kind: "table",
  head: ["送る側", "送ったもの", "途中の人には"],
  rows: done
    ? SENT.slice(0, done).map(({ from, what, seen }) => [from, what, seen])
    : [["なし", "なし", ""]],
  ...(done ? { on: [done - 1] } : {}),
});

export default walk({
  goal: "打合せを1歩ずつ追って、途中で見ている人が、どこから読めなくなるかを見てください",
  note: "今の標準のTLS 1.3の流れを、大事な所だけにまとめています。",
  start: {
    picture: pictureOf(0),
    result: "これから打合せを始めます。まだ、暗号の鍵はありません。",
  },
  steps: [
    {
      next: "ブラウザが材料を送る",
      picture: pictureOf(1),
      result: "材料は、そのまま送ります。見られても、これだけでは鍵を作れません。",
    },
    {
      next: "サーバも材料を送る",
      picture: pictureOf(2),
      result: "これで2人は、同じ鍵を作れます。途中の人は、両方の材料を見ても作れません。",
    },
    {
      next: "証明書と署名を送る",
      picture: pictureOf(3),
      result: "ここから先は、できた鍵で暗号になります。証明書も、途中の人には読めません。",
    },
    {
      next: "注文を送る",
      picture: pictureOf(4),
      result:
        "相手が本物の店だと確かめてから、注文を送りました。途中の人に見えるのは、読めないデータだけです。",
    },
  ],
});
