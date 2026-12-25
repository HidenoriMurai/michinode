import type { FigureModel } from "../figure";
import type { Picture } from "../picture";

const MEMBERS = [
  ["101", "佐藤", "横浜"],
  ["102", "鈴木", "大阪"],
  ["103", "田中", "福岡"],
] as const;

type State = { word: string; safe: boolean };

/** `'` で区切って読む。奇数番目が文字、偶数番目が命令 */
function readSql(word: string) {
  const [name = "", ...rest] = word.split("'");
  return { name, command: rest.join("'") };
}

/** 差し込まれた「OR 左=右」が、いつも正しいか。作り物のデータベースなので、この形だけを読む */
function alwaysTrue(command: string): boolean {
  const compared = /\bor\b\s*'?([^'=\s]+)'?\s*=\s*'?([^'\s-]+)'?/i.exec(command);
  return compared !== null && compared[1] === compared[2];
}

function search({ word, safe }: State): { found: readonly (readonly string[])[]; result: string } {
  const exact = MEMBERS.filter(([, name]) => name === word);
  const hit = exact.length
    ? `「${word}」さんが1人見つかりました。`
    : `「${word}」という名前の人はいません。`;
  if (safe) {
    return {
      found: exact,
      result: word.includes("'") ? `入力は、丸ごとただの文字です。${hit}` : hit,
    };
  }
  const { name, command } = readSql(word);
  if (!word.includes("'")) return { found: exact, result: hit };
  if (alwaysTrue(command)) {
    return {
      found: MEMBERS,
      result:
        "入力の続きが命令になり、いつも正しい条件が付きました。会員の全員分が出てしまいます。",
    };
  }
  return {
    found: [],
    result: `「'」で文字が終わり、名前は「${name}」と読まれました。その続きは、命令として読まれます。`,
  };
}

function pictureOf(state: State, found: readonly (readonly string[])[]): Picture {
  const lines = state.safe
    ? ["SELECT * FROM 会員", "WHERE 名前 = ?", `? ← 「${state.word}」`]
    : ["SELECT * FROM 会員", `WHERE 名前 = '${state.word}'`];
  return {
    kind: "stack",
    pictures: [
      { kind: "program", lines, now: lines.length - 1 },
      {
        kind: "table",
        caption: "出てきた会員",
        head: ["番号", "名前", "町"],
        rows: found.length ? found : [["なし", "", ""]],
      },
    ],
  };
}

const ATTACK = "' OR '1'='1";

const sqli: FigureModel<State> = {
  goal: "検索の文字を「' OR '1'='1」に書き換えて、対策の前と後で、出てくる会員を見比べてください",
  note: "作り物のデータベースです。命令は、説明に使う形だけを読みます。",
  initial: { word: "佐藤", safe: false },
  view: (state) => {
    const { found, result } = search(state);
    return {
      picture: pictureOf(state, found),
      result,
      controls: [
        {
          kind: "text",
          label: "検索する名前",
          value: state.word,
          maxLength: 30,
          to: (word) => ({ ...state, word }),
        },
        {
          kind: "buttons",
          buttons: [
            {
              label: "危ない文字を入れる",
              disabled: state.word === ATTACK,
              to: { ...state, word: ATTACK },
            },
          ],
        },
        {
          kind: "choices",
          label: "注文書の作り方",
          choices: [
            { label: "そのままはめ込む", chosen: !state.safe, to: { ...state, safe: false } },
            { label: "プレースホルダ", chosen: state.safe, to: { ...state, safe: true } },
          ],
        },
      ],
    };
  },
};

export default sqli;
