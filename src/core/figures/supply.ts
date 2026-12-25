import { choose } from "../figure";
import type { Picture } from "../picture";

type Step = readonly [title: string, note: string];

const pictureOf = (steps: readonly Step[], reached: string): Picture => ({
  kind: "stack",
  pictures: [
    { kind: "steps", steps, now: steps.length - 1 },
    { kind: "facts", facts: [["会員の名簿まで", reached, "on"]] },
  ],
});

export default choose({
  goal: "攻撃者の入口を切り替えて、店の守りを固めていても、どこまで届くかを見てください",
  label: "攻撃者の入口",
  choices: [
    {
      name: "店の正面",
      picture: pictureOf(
        [
          ["店の入口を狙う", "更新済みで、多要素認証あり"],
          ["入口で止まった", "中へ入れない"],
        ],
        "届かない",
      ),
      result: "店の守りは固いので、入口で止まりました。攻撃者は、もっと弱い所を探します。",
    },
    {
      name: "委託先",
      picture: pictureOf(
        [
          ["発送を頼んだ会社を狙う", "更新を忘れたPCがある"],
          ["店とつながる線を通る", "いつもの通信に見える"],
          ["店の中に入った", "正面は通っていない"],
        ],
        "届いた",
      ),
      result:
        "委託先からの通信は信用していたので、店の中まで入られました。店の正面の守りは、役に立っていません。",
    },
    {
      name: "使っている部品",
      picture: pictureOf(
        [
          ["公開されている部品を狙う", "悪い命令を混ぜる"],
          ["店が部品を更新する", "いつもの更新に見える"],
          ["店のアプリの中で動いた", "自分で取り込んでいる"],
        ],
        "届いた",
      ),
      result:
        "店が自分で取り込んだ部品の中に、悪い命令が入っていました。入口の守りは、通りようがありません。",
    },
  ],
});
