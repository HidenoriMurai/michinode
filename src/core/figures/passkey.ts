import { choose } from "../figure";
import type { Picture } from "../picture";

const pictureOf = (
  address: string,
  word: readonly [string, string][],
  key: readonly [string, string][],
): Picture => ({
  kind: "stack",
  pictures: [
    { kind: "facts", facts: [["開いた住所", address, "on"]] },
    {
      kind: "side",
      sides: [
        { title: "パスワード", picture: { kind: "steps", steps: word, now: word.length - 1 } },
        { title: "パスキー", picture: { kind: "steps", steps: key, now: key.length - 1 } },
      ],
    },
  ],
});

export default choose({
  goal: "本物と偽サイトを切り替えて、パスワードとパスキーの、どちらが偽サイトで止まるかを見てください",
  label: "開いたサイト",
  choices: [
    {
      name: "本物のサイト",
      picture: pictureOf(
        "shop.example.jp",
        [
          ["本人が入力する", "sakura123"],
          ["ログインできた", "本物に届いた"],
        ],
        [
          ["端末が鍵を探す", "この住所の鍵がある"],
          ["ログインできた", "署名を送った"],
        ],
      ),
      result: "どちらの方法でも、ログインできました。",
    },
    {
      name: "偽サイト",
      picture: pictureOf(
        "shop-example.net",
        [
          ["本人が入力する", "本物だと思い込む"],
          ["盗まれた", "偽サイトに届いた"],
        ],
        [
          ["端末が鍵を探す", "この住所の鍵はない"],
          ["止まった", "何も送らない"],
        ],
      ),
      result:
        "パスワードは、本人が入力したので盗まれました。パスキーは、住所が違うので端末が鍵を出さず、止まりました。",
    },
  ],
});
