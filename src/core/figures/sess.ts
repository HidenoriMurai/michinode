import { choose } from "../figure";
import type { Picture, Say } from "../picture";

const pictureOf = (login: string, last: readonly Say[], own: string, stolen: string): Picture => ({
  kind: "stack",
  pictures: [
    {
      kind: "talk",
      who: ["攻撃者", "本人", "店のサイト"],
      says: [
        [0, 1, "札 B200 を使わせる"],
        [1, 2, "札 B200 でログイン"],
        [2, 1, login, "new"],
        ...last,
      ],
    },
    {
      kind: "facts",
      facts: [
        ["本人の札", own],
        ["攻撃者の札", stolen, "on"],
      ],
    },
  ],
});

export default choose({
  goal: "攻撃者が、札 B200 を本人に使わせました。ログインのときに札を取り替えるかどうかで、攻撃者が入れるかを見比べてください",
  label: "ログインしたときに、札を",
  choices: [
    {
      name: "そのまま使う",
      picture: pictureOf(
        "ログインしました",
        [
          [0, 2, "札 B200 です"],
          [2, 0, "本人のページをどうぞ"],
        ],
        "B200",
        "B200（使える）",
      ),
      result: "札 B200 がログイン済みになりました。同じ札を持つ攻撃者も、本人のページに入れます。",
    },
    {
      name: "取り替える",
      picture: pictureOf(
        "新しい札 F71C をどうぞ",
        [
          [0, 2, "札 B200 です"],
          [2, 0, "その札は使えません"],
        ],
        "F71C",
        "B200（使えない）",
      ),
      result:
        "ログインした瞬間に、札が F71C に替わりました。攻撃者の知っている B200 では入れません。",
    },
  ],
});
