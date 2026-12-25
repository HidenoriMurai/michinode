import { choose } from "../figure";
import type { Picture, Say } from "../picture";

const pictureOf = (says: readonly Say[], has: string, opens: boolean): Picture => ({
  kind: "stack",
  pictures: [
    { kind: "talk", who: ["お客さん", "見ている人", "店"], says },
    {
      kind: "facts",
      facts: [
        ["見ている人の手元", has],
        ["箱を", opens ? "開けられる" : "開けられない", "on"],
      ],
    },
  ],
});

export default choose({
  goal: "鍵の渡し方を切り替えて、途中で見ている人が、箱を開けられるかを見てください",
  label: "使う鍵",
  choices: [
    {
      name: "同じ鍵を送る",
      picture: pictureOf(
        [
          [0, 2, "鍵Aを送ります"],
          [1, 1, "鍵Aを写し取った"],
          [0, 2, "鍵Aで閉めた箱"],
          [1, 1, "鍵Aで開けて、中を見た"],
        ],
        "鍵Aの写しと、箱",
        true,
      ),
      result: "鍵も箱も同じ道を通るので、写した鍵で中を見られてしまいました。",
    },
    {
      name: "公開鍵を使う",
      picture: pictureOf(
        [
          [2, 0, "公開鍵（南京錠）をどうぞ"],
          [1, 1, "公開鍵は写せた"],
          [0, 2, "公開鍵で閉めた箱"],
          [2, 2, "秘密鍵で開ける"],
        ],
        "公開鍵の写しと、箱",
        false,
      ),
      result:
        "公開鍵は閉める専用なので、写しても箱は開きません。開けられるのは、秘密鍵を持つ店だけです。",
    },
  ],
});
