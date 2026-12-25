import type { FigureModel } from "../figure";

const LOG = [
  { time: "9:05", what: "在庫", before: 10, after: 7 },
  { time: "9:12", what: "在庫", before: 7, after: 3 },
  { time: "9:20", what: "価格", before: 900, after: 980 },
] as const;

/** 日記の何行目までを書き終えた状態か。`used` は、いま使った行 */
type State = { done: number; used: number | null; way: "back" | "forward" | null };

function valuesAt(done: number) {
  const values = { 在庫: 10, 価格: 900 };
  for (const { what, after } of LOG.slice(0, done)) values[what] = after;
  return values;
}

function resultOf({ used, way, done }: State): string {
  const entry = used === null ? undefined : LOG[used];
  if (!entry || !way) return "日記は3行あります。いまは、3行とも書き終えた状態です。";
  const { time, what, before, after } = entry;
  const end = done === 0 ? "これで朝の状態です。" : done === LOG.length ? "これで最新です。" : "";
  return way === "back"
    ? `${time}の行を取り消し、${what}を、変える前の${before}に戻しました。${end}`
    : `${time}の行をやり直し、${what}を、変えた後の${after}にしました。${end}`;
}

const recov: FigureModel<State> = {
  goal: "日記を1行ずつ、後ろへも前へもたどって、使う値が変わるのを見てください",
  initial: { done: LOG.length, used: null, way: null },
  view: (state) => {
    const { done, used, way } = state;
    const values = valuesAt(done);
    return {
      picture: {
        kind: "stack",
        pictures: [
          {
            kind: "table",
            caption: "日記（ログ）",
            head: ["時刻", "何を", "変える前", "変えた後"],
            rows: LOG.map(({ time, what, before, after }) => [
              time,
              what,
              String(before),
              String(after),
            ]),
            ...(used === null ? {} : { on: [used] }),
          },
          {
            kind: "facts",
            facts: [
              [
                "在庫",
                `${values.在庫}個`,
                used !== null && LOG[used]?.what === "在庫" ? "on" : undefined,
              ],
              [
                "価格",
                `${values.価格}円`,
                used !== null && LOG[used]?.what === "価格" ? "on" : undefined,
              ],
            ],
          },
        ],
      },
      result: resultOf({ done, used, way }),
      controls: [
        {
          kind: "buttons",
          buttons: [
            {
              label: "後ろへ1行（取り消す）",
              disabled: done === 0,
              to: done === 0 ? state : { done: done - 1, used: done - 1, way: "back" },
            },
            {
              label: "前へ1行（やり直す）",
              disabled: done === LOG.length,
              to: done === LOG.length ? state : { done: done + 1, used: done, way: "forward" },
            },
          ],
        },
      ],
    };
  },
};

export default recov;
