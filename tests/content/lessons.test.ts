import { describe, expect, it } from "vitest";
import { LESSONS } from "../../content";
import { TERMS } from "../../content/terms";

const duplicates = (values: string[]) => values.filter((v, i) => values.indexOf(v) !== i);

describe("教材", () => {
  it("話の記号と、用語の名前が重ならない", () => {
    expect(duplicates(LESSONS.map(({ id }) => id))).toEqual([]);
    expect(duplicates(Object.values(TERMS).map(({ name }) => name))).toEqual([]);
  });

  describe.each(LESSONS)("$id", ({ frames, summary, terms, field }) => {
    it("4〜6コマで、動かす図がある", () => {
      expect(frames.length).toBeGreaterThanOrEqual(4);
      expect(frames.length).toBeLessThanOrEqual(6);
      expect(frames.some(({ figure }) => figure.kind === "movable")).toBe(true);
    });

    it("1コマの説明は3文までで、強調の【 】が閉じている", () => {
      for (const { text } of frames) {
        expect(text.match(/。/g)?.length ?? 0, text).toBeLessThanOrEqual(3);
        expect(text.replace(/【[^【】]+】/g, ""), text).not.toMatch(/[【】]/);
      }
    });

    it("まとめに、要約、用語、分野名がある", () => {
      expect(summary).not.toBe("");
      expect(terms.length).toBeGreaterThan(0);
      expect(field).not.toBe("");
    });

    it("見る図の数が、計算と合っている", () => {
      for (const { figure } of frames) {
        if (figure.kind !== "switches" || !figure.sum) continue;
        const weights = figure.switches.filter(({ on }) => on).map(({ caption }) => caption);
        expect(figure.sum.formula).toBe(weights.join("＋"));
        expect(figure.sum.total).toBe(weights.reduce((sum, weight) => sum + Number(weight), 0));
      }
    });
  });

  it("bitの文字の例が、実際の文字コードと合っている", () => {
    const steps = LESSONS.flatMap(({ frames }) => frames.map(({ figure }) => figure))
      .filter((figure) => figure.kind === "steps")
      .map(({ steps }) => steps.map(({ title }) => title));
    const code = "A".charCodeAt(0);
    expect(steps).toContainEqual(["A", `${code}`, code.toString(2).padStart(8, "0")]);
  });
});
