import { walk } from "../figure";
import type { Picture } from "../picture";

const LOG = [
  ["10:00", "サイトが止まった", "—"],
  ["10:05", "予備のサーバに切り替えた", "インシデント管理"],
  ["13:00", "記録から、原因を見つけた", "問題管理"],
  ["翌日 15:00", "影響と戻し方を確かめた", "変更管理"],
  ["翌日 23:00", "お客さんの少ない夜に直した", "変更管理"],
] as const;

const pictureOf = (at: number): Picture => ({
  kind: "table",
  head: ["時刻", "したこと", "仕事の名前"],
  rows: LOG.slice(0, at + 1),
  on: [at],
});

export default walk({
  goal: "サイトが止まった後の時間をたどって、仕事が次の人へ移っていくのを見てください",
  start: {
    picture: pictureOf(0),
    result: "注文ができなくなりました。原因は、まだ分かっていません。",
  },
  steps: [
    {
      next: "まず動かす",
      picture: pictureOf(1),
      result:
        "5分で、注文ができるようになりました。原因は分からないままですが、いまはこれで十分です。",
    },
    {
      next: "原因を探す",
      picture: pictureOf(2),
      result:
        "記録を調べ、ディスクがいっぱいだったと分かりました。落ち着いて調べられるのは、もう動いているからです。",
    },
    {
      next: "直し方を確かめる",
      picture: pictureOf(3),
      result:
        "古い記録を自動で消すことにしました。ほかへの影響と、うまくいかないときの戻し方も決めます。",
    },
    {
      next: "変更する",
      picture: pictureOf(4),
      result: "お客さんの少ない時間に、安全に直しました。同じ原因では、もう止まりません。",
    },
  ],
});
