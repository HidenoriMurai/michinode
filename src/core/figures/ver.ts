import { press } from "../figure";
import type { Picture } from "../picture";

type Rows = readonly (readonly [string, string])[];

const pictureOf = (kept: Rows, lost: Rows, on: readonly number[]): Picture => ({
  kind: "side",
  sides: [
    {
      title: "記録がある店",
      picture: { kind: "table", head: ["版", "状態"], rows: kept, on },
    },
    {
      title: "記録がない店",
      picture: { kind: "table", head: ["版", "状態"], rows: lost, on },
    },
  ],
});

export default press({
  goal: "「まちがった版を出す」を押して、版の記録がある店とない店で、前の版に戻せるかを見比べてください",
  button: "まちがった版を出す",
  before: {
    picture: pictureOf(
      [
        ["13", "控えあり"],
        ["14", "動いている"],
      ],
      [
        ["？", "上書きした"],
        ["最新", "動いている"],
      ],
      [1],
    ),
    result:
      "いまは、どちらの店のサイトも動いています。違いは、前の版が残っているかどうかだけです。",
  },
  after: {
    picture: pictureOf(
      [
        ["15", "おかしい"],
        ["14", "戻した"],
      ],
      [
        ["最新2", "おかしい"],
        ["？", "戻せない"],
      ],
      [1],
    ),
    result:
      "記録がある店は、すぐに14版へ戻せました。ない店は、何を変えたかを思い出して、作り直すしかありません。",
  },
});
