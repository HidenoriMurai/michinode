import { describe, expect, it } from "vitest";
import { LESSONS } from "../../content";
import { visitFrom } from "../../src/app/lesson/visit";

const [first, second, third, fourth] = LESSONS.slice(0, 4).map(({ id }) => id) as [
  string,
  string,
  string,
  string,
];

describe("学習画面の中での移り方", () => {
  it("前の話へ移ると、元の話を覚える", () => {
    expect(visitFrom(third, first, { entered: true })).toEqual({ entered: true, origin: third });
  });

  it("見直しの間に、ほかの前の話へ移っても、元の話は変わらない", () => {
    expect(visitFrom(first, second, { origin: third })).toEqual({ origin: third });
  });

  it("元の話へ戻ると、読んでいたコマを開き、見直しを終える", () => {
    expect(visitFrom(first, third, { entered: true, origin: third })).toEqual({
      entered: true,
      returned: true,
    });
  });

  it("元の話より先へ移ると、見直しを終える", () => {
    expect(visitFrom(first, fourth, { origin: third })).toEqual({});
  });

  it("次の話へ移るときは、見直しにしない", () => {
    expect(visitFrom(first, second, { entered: true })).toEqual({ entered: true });
  });
});
