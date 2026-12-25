import { createElement, Fragment, type ReactNode } from "react";

/** 並び順が変わらない一覧を描く。位置がそのまま目印になるので、1つずつの `key` はいらない。 */
export function each<Item>(
  items: readonly Item[],
  draw: (item: Item, index: number) => ReactNode,
): ReactNode {
  return createElement(Fragment, null, ...items.map(draw));
}
