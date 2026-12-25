import { walk } from "../figure";
import type { Picture } from "../picture";

const TOPICS = ["猫", "帽子", "料理", "政治", "科学"] as const;
const SHOWN = 10;
/** 猫の記事を開くたびに、猫の重みを増やす */
const BOOST = 5;

/** 10本の枠を、重みに合わせて分ける。余りは一番重い猫に足す */
function mixOf(opened: number): readonly number[] {
  const weights = TOPICS.map((_, index) => (index === 0 ? 1 + opened * BOOST : 1));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const counts = weights.map((weight) => Math.floor((SHOWN * weight) / total));
  const rest = SHOWN - counts.reduce((sum, count) => sum + count, 0);
  return counts.map((count, index) => (index === 0 ? count + rest : count));
}

const catsAt = (opened: number) => mixOf(opened)[0] ?? 0;
const kindsAt = (opened: number) => mixOf(opened).filter((count) => count > 0).length;

const pictureOf = (opened: number): Picture => ({
  kind: "bars",
  max: SHOWN,
  bars: TOPICS.map((topic, index) => {
    const count = mixOf(opened)[index] ?? 0;
    return [topic, count, `${count}本`, index === 0 ? "on" : undefined];
  }),
});

const NEXT = "猫の記事を開く";

export default walk({
  goal: "おすすめの記事を1つずつ開いて、次に並ぶ10本の記事が、片寄っていくのを見てください",
  note: "開いた記事に似たものを増やす、簡単な決まりで計算しています。",
  start: {
    picture: pictureOf(0),
    result: "まだ何も開いていないので、5つの話題が同じ数ずつ並んでいます。",
  },
  steps: [
    {
      next: NEXT,
      picture: pictureOf(1),
      result: `猫の記事が${catsAt(1)}本に増えました。ほかの話題は、1本ずつに減っています。`,
    },
    {
      next: NEXT,
      picture: pictureOf(2),
      result: `猫が${catsAt(2)}本になり、残った話題は${kindsAt(2)}つだけです。政治や科学の記事は、もう出てきません。`,
    },
  ],
});
