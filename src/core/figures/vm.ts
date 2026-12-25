import type { FigureModel } from "../figure";

const BOOKS = [1, 2, 3, 4, 5] as const;
const ROOM = 3;

/** `shelf` は本棚の本。最近読んだ順に並べる。 */
type State = { shelf: readonly number[]; read?: number; moved?: number | undefined };

function readBook({ shelf }: State, book: number): State {
  if (shelf.includes(book)) {
    return { shelf: [book, ...shelf.filter((other) => other !== book)], read: book };
  }
  const moved = shelf[ROOM - 1];
  return {
    shelf: [book, ...shelf.slice(0, ROOM - 1)],
    read: book,
    moved,
  };
}

function resultOf({ read, moved }: State): string {
  if (read === undefined) return "本棚には3冊あります。いちばん長く読んでいないのは1です。";
  if (moved === undefined) return `${read}は本棚にあったので、すぐに読めました。`;
  return `${read}は本棚になく、倉庫から運びました（ページフォールト）。いちばん長く読んでいない${moved}を、倉庫へ移しました。`;
}

const vm: FigureModel<State> = {
  goal: "読みたい本を選んで、本棚にないとき、どの本が倉庫へ移されるかを見てください",
  initial: { shelf: [3, 2, 1] },
  view: (state) => {
    const { shelf, read } = state;
    return {
      picture: {
        kind: "cells",
        rows: [
          {
            label: "本棚（左ほど、最近読んだ）",
            cells: shelf.map((book) => [`${book}`, book === read ? "on" : undefined]),
          },
          {
            label: "倉庫",
            cells: BOOKS.filter((book) => !shelf.includes(book)).map((book) => [`${book}`, "off"]),
          },
        ],
      },
      result: resultOf(state),
      controls: [
        {
          kind: "buttons",
          buttons: BOOKS.map((book) => ({ label: `${book}を読む`, to: readBook(state, book) })),
        },
      ],
    };
  },
};

export default vm;
