import { choose } from "../figure";

const WEAK = [
  "プログラムの中に書かれたパスワード",
  "設定の間違いで開いている管理画面",
  "長すぎる入力で、止まってしまう所",
  "小さな弱点をつないで、奥まで入れる道",
] as const;

const choiceOf = (name: string, found: readonly number[], result: string) => ({
  name,
  picture: {
    kind: "table" as const,
    head: ["店のサイトにある弱点", "見つかったか"],
    rows: WEAK.map((weak, index) => [weak, found.includes(index) ? "見つけた" : "気づかない"]),
    on: found,
  },
  result,
});

export default choose({
  goal: "検査の種類を切り替えて、4つの弱点のうち、どれが見つかるかを見てください",
  note: "それぞれの得意な所が分かるように、分かりやすくした例です。",
  label: "検査の種類",
  choices: [
    choiceOf(
      "SAST",
      [0],
      "中身を読むので、書かれたパスワードに気づきました。動かしたときの設定は、分かりません。",
    ),
    choiceOf(
      "DAST",
      [1],
      "外から試して、開いている管理画面を見つけました。中に何が書いてあるかは、見えません。",
    ),
    choiceOf(
      "ファジング",
      [2],
      "でたらめな入力を大量に送り、止まる所を見つけました。人が思いつかない入力も試せます。",
    ),
    choiceOf(
      "ペネトレーションテスト",
      [1, 3],
      "人が考えながら、開いている管理画面から奥へ進みました。手間がかかるので、大事な所に絞って行います。",
    ),
  ],
});
