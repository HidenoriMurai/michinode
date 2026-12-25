import { walk } from "../figure";
import type { Picture } from "../picture";

const PAPERS = [
  ["困りごと", "電話の注文が取り切れない"],
  ["計画", "電話を半分に。9月末までに、200万円で"],
  ["要件", "スマホで注文できる。3秒以内に開く"],
  ["依頼書", "この要件で、作り方と値段の提案がほしい"],
  ["提案", "A社 180万円、B社 230万円"],
] as const;

const pictureOf = (at: number): Picture => ({
  kind: "table",
  head: ["決まったこと", "中身"],
  rows: PAPERS.map(([name, text], index) => [name, index <= at ? text : "？"]),
  on: [at],
});

export default walk({
  goal: "店の困りごとが、計画、要件、依頼書へと、だんだん具体的になっていくのを追ってください",
  start: {
    picture: pictureOf(0),
    result: "まだ「何とかしたい」だけです。このまま頼むと、相手は何を作ればよいか分かりません。",
  },
  steps: [
    {
      next: "計画を立てる",
      picture: pictureOf(1),
      result:
        "目的と、時期と、お金が決まりました。「電話を半分に」があるので、作った後に成功かどうかを測れます。",
    },
    {
      next: "要件を決める",
      picture: pictureOf(2),
      result:
        "必要な機能と、速さの条件が決まりました。「外国語のページ」のような、いらないものも分かります。",
    },
    {
      next: "依頼書を渡す",
      picture: pictureOf(3),
      result:
        "同じ依頼書を2つの会社に渡しました。条件がそろっているので、返ってきた答えを比べられます。",
    },
    {
      next: "提案を比べる",
      picture: pictureOf(4),
      result:
        "値段だけでなく、要件を満たすかも見て選びます。初めの計画の200万円が、判断の物差しになります。",
    },
  ],
});
