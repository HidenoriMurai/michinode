import { choose } from "../figure";
import type { Picture } from "../picture";

type Lines = Extract<Picture, { kind: "screen" }>["lines"];

const pictureOf = (sent: string, lines: Lines, ticket: string): Picture => ({
  kind: "stack",
  pictures: [
    { kind: "facts", facts: [["店が送ったページの中身", sent]] },
    { kind: "screen", title: "お客さんの画面　帽子のレビュー", lines },
    { kind: "facts", facts: [["お客さんの番号札", ticket, "on"]] },
  ],
});

export default choose({
  goal: "レビューに命令が書き込まれました。エスケープのあり、なしで、開いたお客さんの画面を見比べてください",
  note: "作り物の画面です。命令は、実際には動きません。",
  label: "画面に出すときのエスケープ",
  choices: [
    {
      name: "なし",
      picture: pictureOf(
        "<script>札を送る命令</script>",
        [["軽くて、かぶりやすいです"], ["（何も見えない）", "off"]],
        "攻撃者に送られた",
      ),
      result: "ブラウザは命令だと思って実行しました。画面には何も出ないまま、番号札が送られます。",
    },
    {
      name: "あり",
      picture: pictureOf(
        "&lt;script&gt;札を送る命令&lt;/script&gt;",
        [["軽くて、かぶりやすいです"], ["<script>札を送る命令</script>", "on"]],
        "手元にある",
      ),
      result:
        "命令の記号が、ただの文字になりました。書き込みがそのまま見えるだけで、何も起きません。",
    },
  ],
});
