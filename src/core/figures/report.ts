import { choose } from "../figure";
import type { Picture } from "../picture";

const pictureOf = (rows: readonly (readonly [string, string])[]): Picture => ({
  kind: "table",
  head: ["知らせる先", "頼めること、役割"],
  rows,
  on: [rows.length - 1],
});

export default choose({
  goal: "起きたことを切り替えて、知らせる先と、頼めることが変わるのを見てください",
  note: "代表的な知らせ先です。くわしい条件は、それぞれの公式の案内で確かめます。",
  label: "起きたこと",
  choices: [
    {
      name: "怪しい添付を開いた",
      picture: pictureOf([["社内の担当、CSIRT", "切り離しと調査"]]),
      result: "まず社内の担当です。早く言うほど、被害は小さく済みます。",
    },
    {
      name: "ソフトの弱点を見つけた",
      picture: pictureOf([["IPA", "届け出を受け付け、作った会社へつなぐ"]]),
      result: "IPAに届けます。直る前に世の中へ公開すると、悪用されるおそれがあります。",
    },
    {
      name: "個人情報が漏れた",
      picture: pictureOf([
        ["社内の担当、CSIRT", "漏れた範囲の調査"],
        ["本人", "知らせて、注意してもらう"],
        ["個人情報保護委員会", "法律で決まった報告を受ける"],
      ]),
      result:
        "決まった条件に当てはまる漏えいは、個人情報保護委員会への報告と、本人への通知が義務です。",
    },
    {
      name: "お金をだまし取られた",
      picture: pictureOf([
        ["銀行", "振込みを止める相談"],
        ["警察", "犯罪としての捜査"],
      ]),
      result: "振り込んだ直後なら、銀行が止められることがあります。犯罪なので、警察にも届けます。",
    },
  ],
});
