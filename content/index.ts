import type { Lesson } from "../src/core/lesson";
import { bit } from "./lessons/bit";

/** 全部の話。目次の順に並べる。 */
export const LESSONS: readonly [Lesson, ...Lesson[]] = [bit];
