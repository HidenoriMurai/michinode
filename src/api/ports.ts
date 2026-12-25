import type { SyncRequest, SyncResponse } from "../core/records";

/**
 * APIが外の仕組みに求める約束。
 * 公開先やデータベースを替えるときは、この形に合う部品を作って渡す。
 */

/** ログインの仕組みが確かめた相手。メールアドレスなどの個人情報は含めない。 */
export type Identity = {
  /** ログイン方法の名前 */
  provider: string;
  /** ログイン方法の中での相手のID */
  subject: string;
};

/**
 * 通信の相手を確かめる。確かめられなければ `null` を返す。
 * 確かめる途中で外部の失敗が起きたときは、例外を投げる。
 */
export type Authenticate = (request: Request) => Promise<Identity | null>;

/** 画面で入れた鍵でログインする仕組み。ブラウザに渡す `Set-Cookie` の値を返す。 */
export type KeyLogin = {
  /** 鍵が違えば `null` を返す。 */
  signIn(key: string): Promise<string | null>;
  /** 使い続けている間は切れないよう、期限を延ばす。 */
  renew(): Promise<string | null>;
};

/** アプリの中の利用者の番号 */
export type UserId = string;

export type NewUser = {
  id: UserId;
  /** 世界標準時のミリ秒 */
  createdAt: number;
};

export type UserStore = {
  /**
   * 相手に結び付いた利用者の番号を返す。なければ `newUser` を登録する。
   * 同じ相手で同時に呼ばれても、利用者は1人しか作らない。
   */
  findOrCreate(identity: Identity, newUser: NewUser): Promise<UserId>;
};

export type RecordStore = {
  /**
   * 利用者の記録を書き、変わったものを返す。
   * - 記録は、日時の新しいものだけを書く。同じ日時なら、今あるほうを残す。
   * - 消した日時より前の記録は、書かず、残さない。
   * - 同期番号を進めるところから読むところまでを、1つのまとまりで確定する。
   */
  sync(userId: UserId, request: SyncRequest): Promise<Omit<SyncResponse, "now">>;
};
