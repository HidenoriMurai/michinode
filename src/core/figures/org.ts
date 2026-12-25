import { choose } from "../figure";
import type { GraphLink, GraphNode, Picture } from "../picture";

const YOU: GraphNode = { id: "you", at: [50, 88], text: "帽子を縫う佐藤さん", tone: "on" };
const TOP: GraphNode = { id: "top", at: [50, 10], text: "社長" };

const pictureOf = (label: string, bosses: readonly GraphNode[]): Picture => ({
  kind: "stack",
  pictures: [
    {
      kind: "graph",
      label,
      height: 190,
      nodes: [TOP, ...bosses, YOU],
      links: bosses.flatMap((boss): GraphLink[] => [
        { from: "top", to: boss.id, arrow: true },
        { from: boss.id, to: "you", arrow: true, tone: "on" },
      ]),
    },
    { kind: "facts", facts: [["指示を出す人", `${bosses.length}人`, "on"]] },
  ],
});

export default choose({
  goal: "組織の形を切り替えて、佐藤さんに指示を出す人が変わるのを見てください",
  label: "組織の形",
  choices: [
    {
      name: "職能別",
      picture: pictureOf("職能別組織。縫製部長が指示を出す", [
        { id: "sew", at: [50, 48], text: "縫製部長" },
      ]),
      result:
        "指示を出すのは、縫う仕事にくわしい縫製部長です。技は磨けますが、売る側の事情は届きにくくなります。",
    },
    {
      name: "事業部制",
      picture: pictureOf("事業部制組織。帽子事業部長が指示を出す", [
        { id: "hat", at: [50, 48], text: "帽子事業部長" },
      ]),
      result:
        "指示を出すのは、帽子の全部を見ている事業部長です。その場で決められるので、速く動けます。",
    },
    {
      name: "マトリックス",
      picture: pictureOf("マトリックス組織。2人の部長が指示を出す", [
        { id: "sew", at: [20, 48], text: "縫製部長" },
        { id: "hat", at: [78, 48], text: "帽子事業部長" },
      ]),
      result: "2人から指示が来ます。両方の目で見てもらえますが、食い違ったときの決め方が要ります。",
    },
  ],
});
