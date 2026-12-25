import { choose } from "../figure";
import type { Picture, Say } from "../picture";

const pictureOf = (contract: string, says: readonly Say[], verdict: string): Picture => ({
  kind: "stack",
  pictures: [
    { kind: "facts", facts: [["契約書の名前", contract]] },
    { kind: "talk", who: ["頼んだ店", "相手の会社", "作業する人"], says },
    { kind: "facts", facts: [["この頼み方は", verdict, "on"]] },
  ],
});

export default choose({
  goal: "契約と、指示の出し方を切り替えて、頼んだ店が直接指示を出すとどうなるかを見てください",
  note: "2026年12月時点の決まりにもとづく、短い説明です。",
  label: "契約と、指示の出し方",
  choices: [
    {
      name: "請負で、会社を通す",
      picture: pictureOf(
        "請負",
        [
          [0, 1, "10月までに完成を"],
          [1, 2, "今日はここを作って"],
        ],
        "問題ない",
      ),
      result: "店が頼むのは「完成」だけです。だれが、どう作るかは、相手の会社が決めています。",
    },
    {
      name: "派遣で、直接",
      picture: pictureOf(
        "派遣",
        [
          [1, 2, "雇って、送り出す"],
          [0, 2, "今日はここを作って"],
        ],
        "問題ない",
      ),
      result:
        "派遣なので、店が直接指示を出せます。その分、働く時間などを守る責任も、店が一部を負います。",
    },
    {
      name: "請負で、直接",
      picture: pictureOf(
        "請負",
        [
          [0, 1, "10月までに完成を"],
          [0, 2, "今日はここを作って", "new"],
        ],
        "偽装請負になる",
      ),
      result:
        "契約書は請負でも、店が直接指示を出しているので、中身は派遣です。これは違法になります。",
    },
  ],
});
