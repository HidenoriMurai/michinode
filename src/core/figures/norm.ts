import { press } from "../figure";
import type { Picture } from "../picture";

const OLD = "帽子";
const NEW = "麦わら帽子";

function pictureOf(names: readonly [string, string], master: string, changed: boolean): Picture {
  return {
    kind: "side",
    sides: [
      {
        title: "1つの表",
        note: "注文のたびに名前を書く",
        picture: {
          kind: "table",
          caption: "注文",
          head: ["注文", "商品名"],
          rows: [
            ["1", names[0]],
            ["2", "釣りセット"],
            ["3", names[1]],
          ],
          ...(changed ? { on: [0] } : {}),
        },
      },
      {
        title: "分けた表",
        note: "名前は商品の表だけ",
        picture: {
          kind: "stack",
          pictures: [
            {
              kind: "table",
              caption: "注文",
              head: ["注文", "商品"],
              rows: [
                ["1", "P1"],
                ["2", "P2"],
                ["3", "P1"],
              ],
            },
            {
              kind: "table",
              caption: "商品",
              head: ["商品", "商品名"],
              rows: [
                ["P1", master],
                ["P2", "釣りセット"],
              ],
              ...(changed ? { on: [0] } : {}),
            },
          ],
        },
      },
    ],
  };
}

export default press({
  goal: `「${OLD}」を「${NEW}」に変えます。直す行を1つ忘れたとき、2つの分け方で違いが出るかを見比べてください`,
  button: "1行だけ商品名を変える",
  before: {
    picture: pictureOf([OLD, OLD], OLD, false),
    result: `どちらの分け方でも、注文1と注文3は「${OLD}」だと分かります。`,
  },
  after: {
    picture: pictureOf([NEW, OLD], NEW, true),
    result: `1つの表では、直し忘れた注文3だけが「${OLD}」のままです。分けた表では、1か所直すだけで、どの注文も「${NEW}」になりました。`,
  },
});
