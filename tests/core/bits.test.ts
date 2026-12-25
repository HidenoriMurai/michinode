import { describe, expect, it } from "vitest";
import {
  type BitsState,
  bits,
  formula,
  isOn,
  WEIGHTS,
  type Weight,
} from "../../src/core/figures/bits";

const press = (...weights: Weight[]) =>
  weights.reduce<BitsState>((state, weight) => bits.step(state, weight), bits.initial);

describe("8個のスイッチ", () => {
  it("最初は全部「切」で、数は0", () => {
    expect(bits.initial.total).toBe(0);
    expect(WEIGHTS.some((weight) => isOn(bits.initial, weight))).toBe(false);
    expect(formula(bits.initial)).toBe("");
    expect(bits.result(bits.initial)).toBe("全部「切」なので、数は0です。");
  });

  it("押すと、その重さの分だけ数が増え、もう一度押すと減る", () => {
    const on = press(4, 1, 8);
    expect(on.total).toBe(13);
    expect(formula(on)).toBe("8＋4＋1");
    expect(bits.result(on)).toBe("8のスイッチを入れたので、数は5から13に増えました。");

    const off = bits.step(on, 4);
    expect(off.total).toBe(9);
    expect(bits.result(off)).toBe("4のスイッチを切ったので、数は13から9に減りました。");
  });

  it("1個だけ「入」なら、足し算の式を出さない", () => {
    expect(formula(press(128))).toBe("");
  });

  it("全部「入」で255、全部「切」に戻すと0になる", () => {
    const all = press(...WEIGHTS);
    expect(all.total).toBe(255);
    expect(bits.result(all)).toBe(
      "1のスイッチを入れたので、数は254から255に増えました。全部「入」で、いちばん大きい数です。",
    );
    expect(bits.result(press(2, 2))).toBe(
      "2のスイッチを切ったので、数は2から0に減りました。全部「切」に戻りました。",
    );
  });

  it("256通りのどの組み合わせでも、0と1の並びが2進数の書き方と同じになる", () => {
    for (let number = 0; number < 256; number += 1) {
      const digits = number.toString(2).padStart(8, "0");
      const state = press(...WEIGHTS.filter((_, place) => digits[place] === "1"));
      expect(state.total).toBe(number);
      expect(WEIGHTS.map((weight) => (isOn(state, weight) ? "1" : "0")).join("")).toBe(digits);
    }
  });
});
