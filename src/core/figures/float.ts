import { walk } from "../figure";
import type { Picture } from "../picture";

const TIMES = 10;

function pictureOf(added: number, sum: number): Picture {
  const exact = added === TIMES ? "1" : added === 0 ? "0" : `0.${added}`;
  return {
    kind: "table",
    head: ["", "答え"],
    rows: [
      ["紙で計算", exact],
      ["コンピュータ", String(sum)],
    ],
    ...(String(sum) === exact ? {} : { on: [1] }),
  };
}

function* sums() {
  let sum = 0;
  for (let added = 1; added <= TIMES; added += 1) {
    sum += 0.1;
    const same = Math.abs(sum - added / TIMES) < Number.EPSILON / 8;
    yield {
      next: "0.1を足す",
      picture: pictureOf(added, sum),
      result:
        added === TIMES
          ? "10回足しても、1ちょうどになりませんでした。小さなずれが積もっています。"
          : same
            ? `${added}回足しました。見た目には、ずれは出ていません。`
            : `${added}回足しました。下のほうの桁に、小さなずれが見えています。`,
    };
  }
}

export default walk({
  goal: "0.1を1回ずつ足して、10回で1ちょうどになるかを見てください",
  note: "コンピュータの答えは、いま実際に計算したものです。",
  start: { picture: pictureOf(0, 0), result: "0から始めます。" },
  steps: [...sums()],
});
