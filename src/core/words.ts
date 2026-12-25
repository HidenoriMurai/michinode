import type { Lesson } from "./lesson";

export type Word = {
  name: string;
  description: string;
  /** 出てくる話 */
  lessons: readonly Lesson[];
};

/** 話のまとめに出てくる用語を、名前の順に集める。 */
export function collectWords(lessons: readonly Lesson[]): Word[] {
  const words = new Map<string, Word & { lessons: Lesson[] }>();
  for (const lesson of lessons) {
    for (const { name, description } of lesson.terms) {
      const word = words.get(name) ?? { name, description, lessons: [] };
      word.lessons.push(lesson);
      words.set(name, word);
    }
  }
  const { compare } = new Intl.Collator("ja");
  return [...words.values()].sort((a, b) => compare(a.name, b.name));
}

/** 大文字と小文字、全角と半角、「・」や空白の違いをなくす。 */
const plain = (text: string) =>
  text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s・･]/g, "");

/** 用語に当てはまるものを先に、説明に当てはまるものを後に並べる。 */
export function searchWords(words: readonly Word[], query: string): Word[] {
  const looking = plain(query);
  if (looking === "") return [...words];
  const inName = words.filter(({ name }) => plain(name).includes(looking));
  const inDescription = words.filter(
    ({ name, description }) =>
      !plain(name).includes(looking) && plain(description).includes(looking),
  );
  return [...inName, ...inDescription];
}
