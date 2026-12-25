/** 動かす図の計算。同じ状態に同じ操作をすれば、必ず同じ結果になる。 */
export type FigureModel<State, Action> = {
  /** 試すこと。どこを見ればよいかを1〜2文で書く。 */
  goal: string;
  initial: State;
  step: (state: State, action: Action) => State;
  /** 何が起きたかを1〜2文で書く。正解や間違いとは書かない。 */
  result: (state: State) => string;
};
