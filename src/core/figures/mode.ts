import { choose } from "../figure";
import type { Picture } from "../picture";
import { sha256 } from "../sha256";

/** 絵は24×24の点でできていて、点1つを1つの区切りとする */
const BLOCKS = 24;

/** 区切りの中身。ハートの形の中なら黒い */
function isBlack(column: number, row: number): boolean {
  const x = ((column + 0.5) / BLOCKS - 0.5) * 2.7;
  const y = (0.54 - (row + 0.5) / BLOCKS) * 2.7;
  return (x * x + y * y - 1) ** 3 - x * x * y ** 3 < 0;
}

/** 区切り1つを「暗号」にする。中身が同じで、混ぜる値も同じなら、いつも同じ結果になる */
const encrypt = (black: boolean, mixed: string) =>
  sha256(`k358:${black ? "black" : "white"}:${mixed}`);

const blocks = Array.from({ length: BLOCKS * BLOCKS }, (_, at) =>
  isBlack(at % BLOCKS, Math.floor(at / BLOCKS)),
);

const alone = blocks.map((black) => encrypt(black, ""));
const chained: string[] = [];
for (const black of blocks) chained.push(encrypt(black, chained.at(-1) ?? "毎回変わる値"));

const original = blocks.map((black) => (black ? 1 : 0));
const darkness = (cipher: readonly string[]) =>
  cipher.map((block) => Number.parseInt(block.slice(0, 2), 16) / 255);

const pictureOf = (cipher: readonly string[], label: string): Picture => ({
  kind: "side",
  sides: [
    {
      title: "元の絵",
      picture: { kind: "pixels", label: "ハートの絵", columns: BLOCKS, pixels: original },
    },
    {
      title: "暗号にした絵",
      picture: { kind: "pixels", label, columns: BLOCKS, pixels: darkness(cipher) },
    },
  ],
});

export default choose({
  goal: "区切りのつなげ方を切り替えて、暗号にした絵から、元の形が透けるかを見てください",
  note: "点を1つずつ区切って暗号にし、濃さで表しています。計算は、分かりやすくした例です。",
  label: "区切りのつなげ方",
  choices: [
    {
      name: "どれも同じやり方",
      picture: pictureOf(alone, "ハートの形が透けて見える、暗号の絵"),
      result: "ハートの形が透けています。同じ色の点が、どれも同じ暗号になったからです。",
    },
    {
      name: "前の結果を混ぜる",
      picture: pictureOf(chained, "砂嵐のような、暗号の絵"),
      result: "ただの砂嵐になりました。同じ色の点でも、混ぜる値が違うので、違う暗号になります。",
    },
  ],
});
