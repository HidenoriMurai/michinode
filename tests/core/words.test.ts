import { describe, expect, it } from "vitest";
import type { Lesson } from "../../src/core/lesson";
import { collectWords, searchWords } from "../../src/core/words";

const lesson = (id: string, terms: Lesson["terms"]) => ({ id, terms }) as Lesson;
const WORDS = collectWords([
  lesson("ip", [
    { name: "DNS", description: "名前と住所を結び付ける仕組み。" },
    { name: "IPアドレス", description: "ネットワークの中での住所。" },
  ]),
  lesson("dnsp", [
    { name: "DNS", description: "名前と住所を結び付ける仕組み。" },
    { name: "DNSキャッシュポイズニング", description: "偽の答えを覚えさせる攻撃。" },
  ]),
  lesson("cost", [{ name: "CAD、CAM", description: "設計と、製造。" }]),
]);
const names = (query: string) => searchWords(WORDS, query).map(({ name }) => name);

describe("言葉", () => {
  it("同じ用語は1つにまとめ、出てくる話を並べる", () => {
    const dns = WORDS.filter(({ name }) => name === "DNS");
    expect(dns.map(({ lessons }) => lessons.map(({ id }) => id))).toEqual([["ip", "dnsp"]]);
  });

  it("何も入れなければ、全部を出す", () => {
    expect(names(" ")).toHaveLength(WORDS.length);
  });

  it.each(["dns", "DNS", "ＤＮＳ", "d n s", "D・N・S"])("「%s」でも見つかる", (query) => {
    expect(names(query)).toEqual(["DNS", "DNSキャッシュポイズニング"]);
  });

  it("用語に当てはまるものを、説明に当てはまるものより先に出す", () => {
    expect(names("アドレス")).toEqual(["IPアドレス"]);
    expect(names("住所")).toEqual(["DNS", "IPアドレス"]);
    expect(names("攻撃")).toEqual(["DNSキャッシュポイズニング"]);
  });

  it("半角のカタカナでも見つかり、ないものは空になる", () => {
    expect(names("ｱﾄﾞﾚｽ")).toEqual(["IPアドレス"]);
    expect(names("存在しない言葉")).toEqual([]);
  });
});
