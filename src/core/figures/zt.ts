import { choose } from "../figure";
import type { Picture } from "../picture";

type Verdict = readonly [reason: string, verdict: string];

const pictureOf = (old: Verdict, now: Verdict): Picture => ({
  kind: "side",
  sides: [
    {
      title: "昔の守り方",
      note: "場所で決める",
      picture: { kind: "steps", steps: [["見るもの", old[0]], [old[1]]], now: 1 },
    },
    {
      title: "今の守り方",
      note: "毎回確かめる",
      picture: { kind: "steps", steps: [["見るもの", now[0]], [now[1]]], now: 1 },
    },
  ],
});

export default choose({
  goal: "場面を切り替えて、昔と今の守り方で、入れるかどうかが変わるのを見比べてください",
  label: "つなごうとしている端末",
  choices: [
    {
      name: "社内の、いつものPC",
      picture: pictureOf(["堀の中にいる", "入れる"], ["本人で、更新済み", "入れる"]),
      result: "どちらでも入れます。違うのは、今の守り方では、社内にいても確かめていることです。",
    },
    {
      name: "家にいる、会社のPC",
      picture: pictureOf(["堀の外にいる", "入れない"], ["本人で、更新済み", "入れる"]),
      result:
        "今の守り方なら、家からでも仕事ができます。場所ではなく、人と端末を見ているからです。",
    },
    {
      name: "社内の、更新していないPC",
      picture: pictureOf(["堀の中にいる", "入れる"], ["更新が止まっている", "入れない"]),
      result:
        "昔の守り方では、弱点のあるPCが素通りです。今の守り方では、更新が済むまで断られます。",
    },
  ],
});
