import { walk } from "../figure";
import type { GraphNode, Picture } from "../picture";

const TARGET = 16;
const NODES = [
  { value: 12, at: [50, 12], left: 5, right: 23 },
  { value: 5, at: [25, 50], left: 2, right: 8 },
  { value: 23, at: [75, 50], left: 16, right: 38 },
  { value: 2, at: [11, 88] },
  { value: 8, at: [38, 88] },
  { value: 16, at: [62, 88] },
  { value: 38, at: [89, 88] },
] as const;
type Value = (typeof NODES)[number]["value"];
type TreeNode = { value: Value; at: readonly [number, number]; left?: Value; right?: Value };

const nodeOf = (value: Value): TreeNode => {
  const node = NODES.find((other) => other.value === value);
  if (!node) throw new Error(`${value} is not in the tree`);
  return node;
};

/** その点から下にある数。自分も含める。 */
function below(value: Value): Value[] {
  const { left, right } = nodeOf(value);
  return [value, ...(left ? below(left) : []), ...(right ? below(right) : [])];
}

function pictureOf(path: readonly Value[], left: readonly Value[]): Picture {
  const nodes = NODES.map(({ value, at }): GraphNode => {
    const tone = path.includes(value) ? "on" : left.includes(value) ? undefined : "off";
    return { id: String(value), at, text: String(value), tone };
  });
  const links = NODES.flatMap((node: TreeNode) =>
    [node.left, node.right].flatMap((child) =>
      child
        ? [
            {
              from: String(node.value),
              to: String(child),
              tone: path.includes(node.value) && path.includes(child) ? ("on" as const) : undefined,
            },
          ]
        : [],
    ),
  );
  return { kind: "graph", label: `${TARGET}を探す木`, height: 200, nodes, links };
}

function* search() {
  let now: Value = 12;
  const path: Value[] = [];
  while (true) {
    path.push(now);
    const { left, right } = nodeOf(now);
    const child: Value | undefined = now === TARGET ? undefined : TARGET < now ? left : right;
    const rest = child ? below(child) : [];
    yield {
      next: `${now}と比べる`,
      picture: pictureOf([...path], rest),
      result: child
        ? `${TARGET}は${now}より${TARGET < now ? "小さい" : "大きい"}ので、${TARGET < now ? "左" : "右"}へ下ります。残りの候補は${rest.length}個です。`
        : `${path.length}回比べて、${TARGET}に着きました。`,
    };
    if (!child) return;
    now = child;
  }
}

export default walk({
  goal: "16を探して枝を下り、1回比べるたびに、残りの候補が減るのを見てください",
  start: {
    picture: pictureOf(
      [],
      NODES.map(({ value }) => value),
    ),
    result: "7つの数が入っています。いちばん上の根から始めます。",
  },
  steps: [...search()],
});
