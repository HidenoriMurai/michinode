import { press } from "../figure";

export default press({
  goal: "はじめて行く店のページを開くところです。DNSが止まると、どうなるかを見てください",
  button: "DNSを止める",
  before: {
    picture: {
      kind: "talk",
      who: ["ブラウザ", "DNS", "店のサーバ"],
      says: [
        [0, 1, "shop.example.jp の住所は？"],
        [1, 0, "203.0.113.10 です"],
        [0, 2, "ページをください"],
        [2, 0, "どうぞ"],
      ],
    },
    result: "DNSが住所を教えたので、店のページが開きました。",
  },
  after: {
    picture: {
      kind: "talk",
      who: ["ブラウザ", "DNS（停止中）", "店のサーバ"],
      says: [
        [0, 1, "shop.example.jp の住所は？"],
        [1, 0, "返事が来ない", "wait"],
        [0, 2, "住所が分からず、話しかけられない", "lost"],
      ],
    },
    result: "住所が分からないので、店のページを開けません。店のサーバは動いたままです。",
  },
});
