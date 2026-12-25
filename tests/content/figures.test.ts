import { describe, expect, it } from "vitest";
import type { Control, FigureModel } from "../../src/core/figure";
import type { Picture } from "../../src/core/picture";

const files = import.meta.glob<FigureModel>("../../src/core/figures/*.ts", {
  eager: true,
  import: "default",
});
const figures = Object.entries(files).map(
  ([path, model]) => [path.replace(/^.*\/(\w+)\.ts$/, "$1"), model] as const,
);

/** 1つの図で確かめる状態の数の上限。スイッチが8個の図でも、全部の組み合わせまで届く。 */
const LIMIT = 3000;

/** その部品でできる操作の、行き先を全部。つまみと入力欄は、端と真ん中を試す。 */
function nextStates(control: Control<unknown>): unknown[] {
  switch (control.kind) {
    case "press":
      return [control.to];
    case "buttons":
      return control.buttons.filter(({ disabled }) => !disabled).map(({ to }) => to);
    case "choices":
      return control.choices.map(({ to }) => to);
    case "switches":
      return control.switches.map(({ to }) => to);
    case "slider": {
      const { min, max, by, to } = control;
      const values = [];
      for (let value = min; value <= max; value += by) values.push(value);
      return values.map((value) => to(value));
    }
    case "text":
      return ["", "a", "'", "あ".repeat(control.maxLength)].map((value) => control.to(value));
    case "walk":
      return [control.at - 1, control.at + 1]
        .filter((at) => at >= 0 && at <= control.last)
        .map((at) => control.to(at));
  }
}

/** 最初の状態から、できる操作を順に試して、行ける状態を集める。 */
function reachable(model: FigureModel): unknown[] {
  const found = new Map([[JSON.stringify(model.initial), model.initial]]);
  for (const state of found.values()) {
    if (found.size >= LIMIT) break;
    for (const next of model.view(state).controls.flatMap(nextStates)) {
      found.set(JSON.stringify(next), next);
    }
  }
  return [...found.values()];
}

function textsOf(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (typeof value !== "object" || value === null) return [];
  return Object.values(value).flatMap(textsOf);
}

/** 絵として成り立たないところ */
function flawsOf(picture: Picture): string[] {
  switch (picture.kind) {
    case "bars": {
      const values = picture.bars.map(([, value]) => value);
      return values.every((value) => Number.isFinite(value) && value >= 0) ? [] : ["棒の値"];
    }
    case "table":
      return picture.rows.every((row) => row.length === picture.head.length) ? [] : ["表の列の数"];
    case "talk": {
      const { who, says } = picture;
      const exists = (person: number) => person >= 0 && person < who.length;
      return says.every(([from, to]) => exists(from) && exists(to)) ? [] : ["やり取りの相手"];
    }
    case "graph": {
      const ids = picture.nodes.map(({ id }) => id);
      const ends = picture.links.flatMap(({ from, to }) => [from, to]);
      return [
        ...(new Set(ids).size === ids.length ? [] : ["点の重なり"]),
        ...(ends.every((id) => ids.includes(id)) ? [] : ["線の端"]),
      ];
    }
    case "timeline":
      return picture.rows.every(({ bars }) =>
        bars.every(([start, size]) => start >= 0 && size >= 0 && start + size <= picture.length),
      )
        ? []
        : ["帯の長さ"];
    case "chart": {
      const { x, y, lines, dots = [] } = picture;
      const points = [...lines.flatMap((line) => [...line.points]), ...dots];
      return points.every(([px, py]) => px >= x.min && px <= x.max && py >= y.min && py <= y.max)
        ? []
        : ["グラフの範囲"];
    }
    case "tiles":
      return picture.tiles.every(([, count]) => Number.isInteger(count) && count >= 0)
        ? []
        : ["四角の数"];
    case "side":
      return picture.sides.flatMap((side) => flawsOf(side.picture));
    case "stack":
      return picture.pictures.flatMap(flawsOf);
    default:
      return [];
  }
}

describe.each(figures)("図 %s", (_, model) => {
  const states = reachable(model);
  const views = states.map((state) => model.view(state));

  it("試すことが、どこを見ればよいかを伝える", () => {
    expect(model.goal).toMatch(/ください$/);
    expect(model.goal.match(/。/g)?.length ?? 0).toBeLessThanOrEqual(1);
  });

  it("どの操作をしても、結果が1〜2文で出て、絵が成り立つ", () => {
    for (const { result, picture } of views) {
      const sentences = result.match(/。/g)?.length ?? 0;
      expect(sentences, result).toBeGreaterThanOrEqual(1);
      expect(sentences, result).toBeLessThanOrEqual(2);
      expect(result, result).toMatch(/。$/);
      expect(flawsOf(picture), result).toEqual([]);
    }
  });

  it("採点せず、まぎらわしい言葉や、計算の失敗を出さない", () => {
    for (const { result, picture, controls } of views) {
      const shown = [result, ...textsOf(picture), ...textsOf(controls)].join("\n");
      expect(shown).not.toMatch(/正解|不正解|間違いです|つぎへ|進める|undefined|NaN|Infinity/);
    }
  });

  it("操作すると、図か結果が変わる", () => {
    const seen = new Set(views.map(({ picture, result }) => JSON.stringify([picture, result])));
    expect(seen.size).toBeGreaterThan(1);
  });
});
