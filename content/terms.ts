import type { Term } from "../src/core/lesson";

/** 用語の説明は、ここだけに書く。話からは記号で呼び出す。 */
export const TERMS = {
  bit: { name: "ビット", description: "0か1か。スイッチ1個分。" },
  byte: { name: "バイト", description: "ビット8個の組。256通りを表せる。" },
  binary: { name: "2進数", description: "0と1だけで数を書く方法。" },
  characterCode: { name: "文字コード", description: "文字と番号の対応表。" },
} as const satisfies Record<string, Term>;
