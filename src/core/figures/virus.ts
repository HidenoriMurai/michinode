import { choose } from "../figure";
import type { Picture } from "../picture";

const pictureOf = (found: readonly [string, string, string], on: readonly number[]): Picture => ({
  kind: "table",
  head: ["調べたもの", "結果"],
  rows: [
    ["昔からあるウイルス", found[0]],
    ["昨日作られた、新しいウイルス", found[1]],
    ["たくさんのファイルを直す、普通のソフト", found[2]],
  ],
  on,
});

export default choose({
  goal: "見つけ方を切り替えて、昔からあるものと、新しいものの、どちらが見つかるかを見てください",
  label: "見つけ方",
  choices: [
    {
      name: "手配写真と比べる",
      picture: pictureOf(["見つけた", "見逃した", "通した"], [0]),
      result:
        "写真のある昔のものは、確実に見つかりました。新しいものは、まだ写真がないので見逃します。",
    },
    {
      name: "動きを見る",
      picture: pictureOf(["見つけた", "見つけた", "間違えて止めた"], [0, 1, 2]),
      result:
        "ファイルを次々に書き換える動きで、新しいものにも気づきました。代わりに、似た動きをする普通のソフトまで止めています。",
    },
  ],
});
