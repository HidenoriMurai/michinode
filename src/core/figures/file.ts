import { walk } from "../figure";
import type { GraphNode, Picture } from "../picture";

const PATH = ["..", "写真", "青い帽子.jpg"] as const;

/** `here` は今いる場所、`reads` は読んでいる区切り */
function pictureOf(here: string, reads: number): Picture {
  const node = (id: string, x: number, y: number): GraphNode => ({
    id,
    at: [x, y],
    text: id,
    tone: id === here ? "on" : undefined,
  });
  return {
    kind: "stack",
    pictures: [
      {
        kind: "steps",
        steps: [["../写真/青い帽子.jpg", "読む場所の書き方"]],
      },
      {
        kind: "graph",
        label: `今いる場所は「${here}」`,
        height: 220,
        nodes: [
          node("/", 50, 10),
          node("店", 50, 37),
          node("注文", 24, 64),
          node("写真", 72, 64),
          node("青い帽子.jpg", 72, 91),
        ],
        links: [
          { from: "/", to: "店" },
          { from: "店", to: "注文", tone: reads === 0 ? "on" : undefined },
          { from: "店", to: "写真", tone: reads === 1 ? "on" : undefined },
          { from: "写真", to: "青い帽子.jpg", tone: reads === 2 ? "on" : undefined },
        ],
      },
    ],
  };
}

export default walk({
  goal: "今は「注文」にいます。書き方を左から1区切りずつ読んで、今いる場所が移るのを見てください",
  start: {
    picture: pictureOf("注文", -1),
    result: "今いる場所は「注文」です。ここから、相対パスをたどります。",
  },
  steps: [
    {
      next: `「${PATH[0]}」を読む`,
      picture: pictureOf("店", 0),
      result: "「..」は1つ上という意味です。「注文」から「店」へ上がりました。",
    },
    {
      next: `「${PATH[1]}」を読む`,
      picture: pictureOf("写真", 1),
      result: "「店」の中の「写真」へ入りました。",
    },
    {
      next: `「${PATH[2]}」を読む`,
      picture: pictureOf("青い帽子.jpg", 2),
      result: "目当てのファイルに着きました。絶対パスなら「/店/写真/青い帽子.jpg」です。",
    },
  ],
});
