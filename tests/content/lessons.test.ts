import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CHAPTERS, LESSONS } from "../../content";
import { TERMS } from "../../content/terms";
import { EXAMS, type Exam, type Lesson } from "../../src/core/lesson";
import type { Picture } from "../../src/core/picture";

const figures = Object.keys(import.meta.glob("../../src/core/figures/*.ts")).map((path) =>
  path.replace(/^.*\/(\w+)\.ts$/, "$1"),
);
const coverage = readFileSync("docs/design/content-coverage.md", "utf8");
const design = readFileSync("docs/design/content-design.md", "utf8");

const duplicates = (values: readonly string[]) => values.filter((v, i) => values.indexOf(v) !== i);
const sentences = (text: string) => text.match(/。/g)?.length ?? 0;
/** 書き方の違い（空白、大文字、全角）をそろえる。 */
const plain = (text: string) => text.normalize("NFKC").toLowerCase().replace(/\s/g, "");

/** `## 番号.` で始まる章の、表の行 */
function rowsOf(document: string, chapter: number): string[][] {
  const [, rest = ""] = document.split(new RegExp(`^## ${chapter}\\. .*$`, "m"));
  const [section = ""] = rest.split(/^## /m);
  return section
    .split("\n")
    .filter((line) => line.startsWith("|") && !line.startsWith("| ---"))
    .map((line) =>
      line
        .split("|")
        .slice(1, -1)
        .map((cell) => cell.trim()),
    );
}

const idsIn = (text: string) => [...text.matchAll(/`(\w+)`/g)].map(([, id = ""]) => id);
const lessonOf = (id: string): Lesson => {
  const lesson = LESSONS.find((other) => other.id === id);
  if (!lesson) throw new Error(`話 ${id} がない`);
  return lesson;
};

function textsOf(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (typeof value !== "object" || value === null) return [];
  return Object.values(value).flatMap(textsOf);
}

/** 教材設計の「全122話の一覧」の行 */
const listedRows = rowsOf(design, 4).filter(
  ([id = "", , , , , figure]) => /^`\w+`$/.test(id) && figure,
);

describe("教材の全体", () => {
  it("11章122話が、教材設計の一覧と同じ順、題、コマ数、対象、動かし方で並ぶ", () => {
    const listed = listedRows.map(([id = "", title = "", frames = "", audience, moves]) => ({
      id: id.slice(1, -1),
      title,
      frames: frames.split("＋").reduce((sum, count) => sum + Number(count), 0),
      exams: audience,
      moves,
    }));
    expect(listed).toHaveLength(122);
    expect(CHAPTERS).toHaveLength(11);
    expect(
      LESSONS.map(({ id, title, frames, exams, moves }) => ({
        id,
        title,
        frames: frames.length,
        exams: exams.map((exam) => EXAMS[exam]).join("・"),
        moves,
      })),
    ).toEqual(listed);
  });

  it("1つの章は12話まで", () => {
    for (const { lessons } of CHAPTERS) expect(lessons.length).toBeLessThanOrEqual(12);
  });

  it("話の記号と、コマの文が重ならない", () => {
    expect(duplicates(LESSONS.map(({ id }) => id))).toEqual([]);
    for (const { frames } of LESSONS) {
      expect(duplicates(frames.map(({ text }) => text))).toEqual([]);
    }
  });

  it("どの用語も、どれかの話のまとめに出てくる", () => {
    const used = new Set(LESSONS.flatMap(({ terms }) => terms.map(({ name }) => name)));
    expect(Object.keys(TERMS).filter((name) => !used.has(name))).toEqual([]);
  });

  it("動かす図と話が、1つずつ対応する", () => {
    expect([...figures].sort()).toEqual(LESSONS.map(({ id }) => id).sort());
  });
});

/** 対応表の、見出しの下の表。分野の番号を渡すと、その分野の行だけにする。 */
function rowsUnder(heading: string, fields?: readonly number[]): string {
  const [, rest] = coverage.split(`\n${heading}\n`);
  if (rest === undefined) throw new Error(`対応表に「${heading}」がない`);
  const rows = (rest.split(/^##/m)[0] ?? "").split("\n");
  return rows
    .filter((row) => !fields || fields.some((field) => row.startsWith(`| ${field} `)))
    .join("\n");
}

/** 表にある話。「6章と7章の全部」は、その章の全部の話にする。 */
function lessonsIn(...tables: string[]): string[] {
  const text = tables.join("\n");
  const chapters = [...text.matchAll(/((?:\d+章と?)+)の全部/g)].flatMap(([, list = ""]) =>
    [...list.matchAll(/\d+/g)].map(Number),
  );
  const ids = idsIn(text);
  return LESSONS.filter(({ id, chapter }) => chapters.includes(chapter) || ids.includes(id)).map(
    ({ id }) => id,
  );
}

/**
 * 支援士の科目A-2にもある分野。データベース、ネットワーク、システム開発技術、
 * ソフトウェア開発管理技術、サービスマネジメント、システム監査。セキュリティは3章にある。
 */
const SC_FIELDS = [9, 10, 12, 13, 15, 16];

describe("試験のタグ", () => {
  const tagged = (exam: Exam) =>
    LESSONS.filter(({ exams }) => exams.includes(exam)).map(({ id }) => id);

  it("基本情報のタグが、対応表の基本情報の範囲と合う", () => {
    expect(tagged("fe")).toEqual(
      lessonsIn(rowsUnder("## 2. 基本情報の全分野"), rowsUnder("### 基本情報の科目B")),
    );
  });

  it("支援士のタグが、対応表の支援士の範囲と合う", () => {
    expect(tagged("sc")).toEqual(
      lessonsIn(
        rowsUnder("## 2. 基本情報の全分野", SC_FIELDS),
        rowsUnder("## 3. 支援士のセキュリティ"),
        rowsUnder("### 支援士の科目B"),
      ),
    );
  });

  it("基本情報だけが48話、両方が73話、支援士だけが1話", () => {
    const count = (exams: string) =>
      LESSONS.filter((lesson) => lesson.exams.join() === exams).length;
    expect([count("fe"), count("fe,sc"), count("sc")]).toEqual([48, 73, 1]);
  });
});

describe("シラバスとの対応", () => {
  it.each([2, 3, 4])("対応表の%d章の全部の項目に、話がある", (chapter) => {
    const rows = rowsOf(coverage, chapter).filter(([, ...cells]) => idsIn(cells.join()).length);
    expect(rows.length).toBeGreaterThan(10);
    for (const row of rows) for (const id of idsIn(row.join())) expect(lessonOf(id)).toBeDefined();
  });

  it("新しい話に、決めた主な用語が入っている", () => {
    const rows = rowsOf(coverage, 5).filter(([, id = ""]) => idsIn(id).length);
    expect(rows).toHaveLength(59);
    const missing = rows.flatMap(([, id = "", , , words = ""]) => {
      const lesson = lessonOf(id.slice(1, -1));
      const written = plain(textsOf([lesson.terms, lesson.frames, lesson.summary]).join());
      return words
        .split("、")
        .filter((word) => !written.includes(plain(word)))
        .map((word) => `${lesson.id}：${word}`);
    });
    expect(missing).toEqual([]);
  });

  it("1コマ足す話に、決めた内容が入っている", () => {
    const rows = rowsOf(coverage, 6).filter(([id = ""]) => idsIn(id).length);
    expect(rows).toHaveLength(23);
    const missing = rows.flatMap(([id = "", added = ""]) => {
      const lesson = lessonOf(id.slice(1, -1));
      const written = plain(textsOf([lesson.terms, lesson.frames]).join());
      const words = /（(.+)）$/.exec(added)?.[1]?.split("、") ?? [];
      return words
        .filter((word) => !written.includes(plain(word)))
        .map((word) => `${lesson.id}：${word}`);
    });
    expect(missing).toEqual([]);
  });
});

/** 見る図の数が合っていないところ */
function flawsOf(picture: Picture): string[] {
  switch (picture.kind) {
    case "switches": {
      if (!picture.sum) return [];
      const weights = picture.switches.filter(([, on]) => on).map(([caption]) => caption);
      const total = weights.reduce((sum, weight) => sum + Number(weight), 0);
      return picture.sum.formula === weights.join("＋") && picture.sum.total === total
        ? []
        : ["重さの合計"];
    }
    case "table":
      return picture.rows.every((row) => row.length === picture.head.length) ? [] : ["表の列の数"];
    case "talk":
      return picture.says.every(([from, to]) => Math.max(from, to) < picture.who.length)
        ? []
        : ["やり取りの相手"];
    case "side":
      return picture.sides.flatMap((side) => flawsOf(side.picture));
    case "stack":
      return picture.pictures.flatMap(flawsOf);
    default:
      return [];
  }
}

describe.each(LESSONS)("$id", ({ frames, summary, terms, field }) => {
  it("4〜6コマで、動かす図がある", () => {
    expect(frames.length).toBeGreaterThanOrEqual(4);
    expect(frames.length).toBeLessThanOrEqual(6);
    expect(frames.some(({ figure }) => figure === "movable")).toBe(true);
  });

  it("1コマの説明は3文、130字までで、大事な言葉に印がある", () => {
    for (const { text } of frames) {
      expect(sentences(text), text).toBeLessThanOrEqual(3);
      expect([...text.replace(/[【】]/g, "")].length, text).toBeLessThanOrEqual(130);
      expect(text).toMatch(/【[^【】]+】/);
      expect(text.replace(/【[^【】]+】/g, ""), text).not.toMatch(/[【】]/);
    }
  });

  it("見る図の数が合っている", () => {
    for (const { text, figure } of frames) {
      if (figure !== "movable") expect(flawsOf(figure), text).toEqual([]);
    }
  });

  it("まとめに、要約、用語、分野名がある", () => {
    expect(summary).not.toBe("");
    expect(terms.length).toBeGreaterThan(0);
    expect(field).not.toBe("");
  });

  it("採点する言葉を使わない", () => {
    expect(textsOf([frames, summary]).join()).not.toMatch(/正解|不正解/);
  });
});

it("bitの文字の例が、実際の文字コードと合っている", () => {
  const code = "A".charCodeAt(0);
  const titles = lessonOf("bit")
    .frames.map(({ figure }) => figure)
    .flatMap((figure) =>
      figure !== "movable" && figure.kind === "steps" ? [figure.steps.map(([title]) => title)] : [],
    );
  expect(titles).toContainEqual(["A", `${code}`, code.toString(2).padStart(8, "0")]);
});
