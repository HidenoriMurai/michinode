import { slide } from "../figure";

/** 大事さ、狙われやすさ、弱さ。どれも1〜5で、大きいほど危ない */
const OTHERS = [
  { name: "倉庫のカメラ", asset: 3, threat: 4, weakness: 3 },
  { name: "社内の掲示板", asset: 2, threat: 3, weakness: 4 },
] as const;
const TARGET = { name: "会員サイト", asset: 5, weakness: 3 } as const;
const MAX = 5;

export default slide({
  goal: "会員サイトの「狙われやすさ」を変えて、手を打つ順番が入れ替わるのを見てください",
  note: "大きさは、大事さ×狙われやすさ×弱さの掛け算です。どれも1〜5で付けた例です。",
  label: "会員サイトの狙われやすさ",
  min: 1,
  max: MAX,
  start: 1,
  text: (threat) => `${threat}`,
  scene: (threat) => {
    const risks = [...OTHERS, { ...TARGET, threat }]
      .map((risk) => ({ ...risk, size: risk.asset * risk.threat * risk.weakness }))
      .sort((a, b) => b.size - a.size);
    const place = risks.findIndex(({ name }) => name === TARGET.name) + 1;
    const size = TARGET.asset * threat * TARGET.weakness;
    return {
      picture: {
        kind: "bars",
        max: TARGET.asset * MAX * TARGET.weakness,
        bars: risks.map((risk, index) => [
          `${index + 1}番　${risk.name}`,
          risk.size,
          `${risk.asset}×${risk.threat}×${risk.weakness} = ${risk.size}`,
          risk.name === TARGET.name ? "on" : undefined,
        ]),
      },
      result:
        place === 1
          ? `会員サイトは${size}で、一番先に手を打つものになりました。`
          : `会員サイトは${size}で、${place}番目です。先に${risks[0]?.name}から手を打ちます。`,
    };
  },
});
