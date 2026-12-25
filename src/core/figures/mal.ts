import { choose } from "../figure";
import type { Picture } from "../picture";

const STAGES = [
  ["入る", "PCが感染した"],
  ["連絡する", "外から指示を受けた"],
  ["広がる", "共有の置き場まで届いた"],
  ["奪う", "暗号化された"],
] as const;

/** `stop` は、止まった段階。止まらなければ null */
const pictureOf = (stop: number | null, last = "ここで止まった"): Picture => ({
  kind: "table",
  head: ["段階", "起きたこと"],
  rows: STAGES.map(([stage, happened], index) => [
    stage,
    stop === null || index < stop ? happened : index === stop ? last : "起きない",
  ]),
  ...(stop === null ? {} : { on: [stop] }),
});

export default choose({
  goal: "守りを置く場所を切り替えて、どこで止まり、どこまで進まれるかを見てください",
  label: "守りを置く場所",
  choices: [
    {
      name: "なし",
      picture: pictureOf(null),
      result: "最後まで進まれました。バックアップも一緒に暗号化され、元に戻せません。",
    },
    {
      name: "入口",
      picture: pictureOf(0),
      result: "添付ファイルの検査で止まりました。ただし、新しい手口は見逃すことがあります。",
    },
    {
      name: "連絡",
      picture: pictureOf(1),
      result: "知らないサーバへの通信に気づき、止めました。感染したのは1台だけです。",
    },
    {
      name: "広がり",
      picture: pictureOf(2),
      result: "社内を区切り、権限を絞ってあったので、隣へ移れません。被害は1台で済みました。",
    },
    {
      name: "バックアップ",
      picture: pictureOf(3, "暗号化されたが、戻せた"),
      result:
        "切り離したバックアップから、元に戻せました。ただし、先に盗まれた情報は取り返せません。",
    },
  ],
});
