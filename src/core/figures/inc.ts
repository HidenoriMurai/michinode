import { choose } from "../figure";
import type { Picture } from "../picture";

const pictureOf = (
  rows: readonly (readonly [string, string])[],
  on: readonly number[],
): Picture => ({
  kind: "table",
  head: ["気になること", "どうなったか"],
  rows,
  on,
});

export default choose({
  goal: "感染したPCへの、最初の対応を切り替えて、証拠が残るか、広がりが止まるかを見比べてください",
  label: "最初にすること",
  choices: [
    {
      name: "電源を切る",
      picture: pictureOf(
        [
          ["ほかのPCへの広がり", "止まった"],
          ["メモリの中の証拠", "消えた"],
          ["後から、動いていたものを", "調べられない"],
        ],
        [0],
      ),
      result:
        "広がりは止まりましたが、メモリの証拠が消えました。何が動いていたのか、もう分かりません。",
    },
    {
      name: "ネットワークから切り離す",
      picture: pictureOf(
        [
          ["ほかのPCへの広がり", "止まった"],
          ["メモリの中の証拠", "残った"],
          ["後から、動いていたものを", "調べられる"],
        ],
        [0, 1, 2],
      ),
      result:
        "広がりを止めたうえで、証拠も残せました。どこと通信していたかを、後から調べられます。",
    },
  ],
});
