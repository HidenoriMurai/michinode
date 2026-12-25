import { walk } from "../figure";
import type { Picture, Say } from "../picture";

const SAYS: readonly Say[] = [
  [1, 0, "銀行の画面で許可してください"],
  [0, 2, "ログインして「見るだけ」を許可"],
  [2, 1, "引換券"],
  [1, 2, "引換券と合言葉"],
  [2, 1, "合鍵"],
  [1, 2, "合鍵で、明細をください"],
];

const HAS = ["なし", "なし", "なし", "引換券", "引換券", "合鍵（見るだけ）", "合鍵（見るだけ）"];

const pictureOf = (done: number): Picture => ({
  kind: "stack",
  pictures: [
    {
      kind: "talk",
      who: ["あなた", "家計簿アプリ", "銀行"],
      says: SAYS.slice(0, done),
      ...(done ? { now: [done - 1, done] as const } : {}),
    },
    {
      kind: "facts",
      facts: [
        ["アプリが持っているもの", HAS[done] ?? "", done === 3 || done === 5 ? "on" : undefined],
        ["銀行のパスワード", "アプリは知らない"],
      ],
    },
  ],
});

export default walk({
  goal: "合鍵を受け取るまでを1歩ずつ追って、パスワードが、アプリに一度も渡らないのを見てください",
  start: { picture: pictureOf(0), result: "アプリは、まだ何も持っていません。" },
  steps: [
    {
      next: "銀行の画面へ移る",
      picture: pictureOf(1),
      result: "アプリは、自分の画面でパスワードを聞きません。銀行の画面へ案内します。",
    },
    {
      next: "銀行で許可する",
      picture: pictureOf(2),
      result: "パスワードを入れたのは、銀行の画面です。アプリには見えません。",
    },
    {
      next: "引換券を受け取る",
      picture: pictureOf(3),
      result: "アプリに届いたのは引換券です。これだけでは、明細を見られません。",
    },
    {
      next: "合言葉を添えて交換する",
      picture: pictureOf(4),
      result: "最初に決めた合言葉も見せます。引換券だけを盗んだ人は、ここで断られます。",
    },
    {
      next: "合鍵を受け取る",
      picture: pictureOf(5),
      result: "明細を見ることだけできる合鍵です。振込みには使えません。",
    },
    {
      next: "合鍵で明細をもらう",
      picture: pictureOf(6),
      result: "明細を取り込めました。最後まで、パスワードはアプリに渡っていません。",
    },
  ],
});
