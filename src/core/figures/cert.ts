import { choose } from "../figure";

const CHECKS = ["信頼するCAの署名がある", "開いた住所と、名前が同じ", "期限内で、失効していない"];

/** `stop` は、確認が止まる場所。最後まで通れば null */
function choiceOf(
  name: string,
  address: string,
  owner: string,
  stop: number | null,
  result: string,
) {
  return {
    name,
    picture: {
      kind: "stack" as const,
      pictures: [
        {
          kind: "facts" as const,
          facts: [["開いた住所", address] as const, ["証明書の名前", owner] as const],
        },
        {
          kind: "table" as const,
          head: ["ブラウザの確認", "結果"],
          rows: CHECKS.map((check, index) => [
            check,
            stop === null || index < stop ? "合格" : index === stop ? "ここで止まる" : "見ない",
          ]),
          ...(stop === null ? {} : { on: [stop] }),
        },
      ],
    },
    result,
  };
}

export default choose({
  goal: "開いた店を切り替えて、ブラウザの確認が、どこで止まるかを見てください",
  label: "開いた店",
  choices: [
    choiceOf(
      "本物の店",
      "shop.example.jp",
      "shop.example.jp",
      null,
      "全部の確認を通りました。証明書の公開鍵は、この店のものだと分かります。",
    ),
    choiceOf(
      "証明書を自作した偽の店",
      "shop.example.jp",
      "shop.example.jp",
      0,
      "名前は同じでも、信頼するCAの署名がありません。ブラウザは警告を出して、ページを開きません。",
    ),
    choiceOf(
      "証明書を写した偽の店",
      "shop-example.net",
      "shop.example.jp",
      1,
      "CAの署名は本物ですが、証明書の名前が、開いた住所と違います。よその証明書だと分かり、警告が出ます。",
    ),
  ],
});
