import { slide } from "../figure";

const BITS = 32;
const ADDRESS = [192, 168, 10, 5] as const;

/** 番地の部分を0にした、町そのものの住所 */
function townOf(prefix: number): string {
  return ADDRESS.map((part, index) => {
    const kept = Math.min(8, Math.max(0, prefix - index * 8));
    return part & (256 - 2 ** (8 - kept));
  }).join(".");
}

export default slide({
  goal: "町名の長さを変えて、番地に残るスイッチと、使える台数が変わるのを見てください",
  label: "町名の長さ",
  min: 16,
  max: 30,
  start: 24,
  text: (prefix) => `/${prefix}`,
  scene: (prefix) => {
    const rest = BITS - prefix;
    const usable = 2 ** rest - 2;
    return {
      picture: {
        kind: "stack",
        pictures: [
          {
            kind: "tiles",
            columns: 8,
            tiles: [
              ["町名", prefix, "on"],
              ["番地", rest],
            ],
          },
          {
            kind: "facts",
            facts: [
              ["町そのもの", `${townOf(prefix)}/${prefix}`],
              ["使える台数", `${usable.toLocaleString("ja-JP")}台`, "on"],
            ],
          },
        ],
      },
      result: `番地は${rest}個なので、2の${rest}乗で${(2 ** rest).toLocaleString("ja-JP")}通り。予約の2つを引いて、使えるのは${usable.toLocaleString("ja-JP")}台です。`,
    };
  },
});
