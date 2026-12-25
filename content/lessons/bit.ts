import type { Lesson } from "../../src/core/lesson";
import { CHAPTERS } from "../chapters";
import { TERMS } from "../terms";

export const bit: Lesson = {
  id: "bit",
  chapter: CHAPTERS[1],
  title: "なぜ0と1だけで動くのか",
  frames: [
    {
      text: "部屋の明かりのスイッチは「切」と「入」の2つだけ。コンピュータの中にも、同じような電気の【スイッチ】がたくさん並んでいます。切を0、入を1と書き、1個分を【ビット】と呼びます。",
      figure: {
        kind: "switches",
        switches: [
          { caption: "切", on: false },
          { caption: "入", on: true },
        ],
      },
    },
    {
      text: "スイッチ1個で表せるのは2通り、2個なら4通り、3個なら8通り。1個増えるたびに【倍】になります。8個の組を【バイト】と呼び、256通りを表せます。",
      figure: {
        kind: "bars",
        bars: [
          { label: "1個", value: 2, text: "2通り" },
          { label: "2個", value: 4, text: "4通り" },
          { label: "3個", value: 8, text: "8通り" },
          { label: "4個", value: 16, text: "16通り" },
          { label: "5個", value: 32, text: "32通り" },
        ],
      },
    },
    {
      text: "数として読むときは、右から順に1、2、4、8…という【重さ】を決めておきます。「入」の場所の重さを足すと、その数になります。この書き方が【2進数】です。",
      figure: {
        kind: "switches",
        switches: [
          { caption: "8", on: false },
          { caption: "4", on: true },
          { caption: "2", on: false },
          { caption: "1", on: true },
        ],
        sum: { formula: "4＋1", total: 5 },
      },
    },
    {
      text: "たとえば8と4と1を「入」にすると、8＋4＋1で【13】です。2進数では1101と書きます。左に並ぶ0は、書かなくても同じ数です。",
      figure: { kind: "movable", id: "bits" },
    },
    {
      text: "文字は「65番はA」のように番号を決めて、数に直します。この対応表が【文字コード】です。画像や音も数に直すので、0と1だけで全部を扱えます。",
      figure: {
        kind: "steps",
        steps: [
          { title: "A", note: "文字" },
          { title: "65", note: "約束の番号" },
          { title: "01000001", note: "スイッチの並び" },
        ],
      },
    },
  ],
  summary: "スイッチは切と入しかないので、0と1で数える。右から1・2・4・8の重さを足せば読める。",
  terms: [TERMS.bit, TERMS.byte, TERMS.binary, TERMS.characterCode],
  field: "基礎理論",
};
