import { walk } from "../figure";
import type { Picture } from "../picture";

const NOTES = [
  ["22番と443番の窓口が開いている", "入口の場所"],
  ["Webのソフトが、2年前の版", "弱点がありそうな所"],
  ["総務の担当は山田さん", "名前を借りる相手"],
  ["今週、山田さんは出張中", "確かめにくい時期"],
] as const;

const pictureOf = (done: number): Picture => ({
  kind: "table",
  caption: "下見をする人のメモ",
  head: ["分かったこと", "使い道"],
  rows: done ? NOTES.slice(0, done) : [["なし", ""]],
  ...(done ? { on: [done - 1] } : {}),
});

export default walk({
  goal: "下見を1つずつ追って、小さな情報が集まると、何が分かってしまうかを見てください",
  note: "作り物の会社の例です。",
  start: { picture: pictureOf(0), result: "まだ、何も分かっていません。" },
  steps: [
    {
      next: "窓口を順に調べる",
      picture: pictureOf(1),
      result: "開いている窓口が2つ見つかりました。使わない窓口を閉じておけば、ここには載りません。",
    },
    {
      next: "返事の中身を見る",
      picture: pictureOf(2),
      result: "ソフトの古さが分かりました。更新と、版の番号を出さない設定で防げます。",
    },
    {
      next: "求人の記事を読む",
      picture: pictureOf(3),
      result: "担当者の名前が分かりました。電話やメールで、その人のふりができてしまいます。",
    },
    {
      next: "社員のSNSを読む",
      picture: pictureOf(4),
      result:
        "本人に確かめにくい時期まで分かりました。4つがそろうと、もっともらしい偽メールが作れます。",
    },
  ],
});
