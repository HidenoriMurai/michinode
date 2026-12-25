import { choose } from "../figure";
import type { Picture } from "../picture";

const MACHINES = ["A社の懐中電灯", "B社の時計", "C社のラジオ"] as const;

const pictureOf = (fits: readonly boolean[], shape: string): Picture => ({
  kind: "stack",
  pictures: [
    { kind: "facts", facts: [["電池の形", shape]] },
    {
      kind: "table",
      head: ["つなぐ機械", "動くか"],
      rows: MACHINES.map((machine, index) => [machine, fits[index] ? "動く" : "入らない"]),
      on: fits.flatMap((fit, index) => (fit ? [index] : [])),
    },
  ],
});

export default choose({
  goal: "決まりに合う電池と、独自の形の電池を切り替えて、別の会社の機械で動くかを見てください",
  label: "電池の作り方",
  choices: [
    {
      name: "決まりに合わせる",
      picture: pictureOf([true, true, true], "単3形（みんなの決まり）"),
      result:
        "3つとも動きました。相談したことのない会社の機械でも、同じ決まりを見て作っているからです。",
    },
    {
      name: "独自の形にする",
      picture: pictureOf([true, false, false], "A社だけの形"),
      result: "動くのは、A社の機械だけです。A社が作るのをやめたら、替えの電池も手に入りません。",
    },
  ],
});
