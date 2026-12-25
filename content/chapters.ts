import type { Chapter } from "../src/core/lesson";

/** 章。話を作った章だけを足していく。 */
export const CHAPTERS = {
  1: { number: 1, title: "コンピュータの正体" },
} as const satisfies Record<number, Chapter>;
