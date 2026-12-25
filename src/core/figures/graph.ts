import { walk } from "../figure";
import type { GraphNode, Picture } from "../picture";

const STATIONS = [
  { name: "中央", at: [12, 50], to: ["北町", "南町"] },
  { name: "北町", at: [40, 14], to: ["中央", "公園"] },
  { name: "南町", at: [40, 86], to: ["中央", "公園"] },
  { name: "公園", at: [66, 50], to: ["北町", "南町", "港"] },
  { name: "港", at: [89, 86], to: ["公園"] },
] as const;
const START = "中央";

const nextTo = (name: string): readonly string[] =>
  STATIONS.find((station) => station.name === name)?.to ?? [];

function pictureOf(
  distance: ReadonlyMap<string, number>,
  queue: readonly string[],
  now: string | null,
): Picture {
  const nodes = STATIONS.map(({ name, at }): GraphNode => {
    const far = distance.get(name);
    return {
      id: name,
      at,
      text: name,
      note: far === undefined ? undefined : `${far}駅`,
      tone: name === now ? "on" : far === undefined ? "off" : undefined,
    };
  });
  const links = STATIONS.flatMap(({ name, to }) =>
    to
      .filter(
        (other) =>
          STATIONS.findIndex((station) => station.name === other) >
          STATIONS.findIndex((station) => station.name === name),
      )
      .map((other) => ({
        from: name,
        to: other,
        tone: distance.has(name) && distance.has(other) ? ("on" as const) : undefined,
      })),
  );
  return {
    kind: "stack",
    pictures: [
      { kind: "graph", label: `${START}からの駅の数`, height: 220, nodes, links },
      { kind: "facts", facts: [["次に調べる駅", queue.join("、") || "なし"]] },
    ],
  };
}

function* explore() {
  const distance = new Map<string, number>([[START, 0]]);
  const queue: string[] = [START];
  for (let now = queue.shift(); now !== undefined; now = queue.shift()) {
    const far = (distance.get(now) ?? 0) + 1;
    const found = nextTo(now).filter((name) => !distance.has(name));
    for (const name of found) {
      distance.set(name, far);
      queue.push(name);
    }
    yield {
      next: `${now}の隣を調べる`,
      picture: pictureOf(new Map(distance), [...queue], now),
      result: found.length
        ? `${now}の隣で、${found.join("と")}が見つかりました。${START}から${far}駅です。`
        : `${now}の隣は、もう調べた駅だけです。${queue.length ? "列の次の駅へ移ります。" : "全部の駅を調べ終わりました。"}`,
    };
  }
}

export default walk({
  goal: "列の先頭の駅から順に隣を調べて、行ける所が、近い順に広がるのを見てください",
  start: {
    picture: pictureOf(new Map([[START, 0]]), [START], null),
    result: `出発は${START}です。まだ、ほかの駅は調べていません。`,
  },
  steps: [...explore()],
});
