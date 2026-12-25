import { type SubmitEvent, useEffect, useRef, useState } from "react";
import styles from "./Login.module.css";
import type { Session, SignInResult } from "./session";
import { useStayOnVersion } from "./update";

const MESSAGES: Record<Exclude<SignInResult, "signed-in">, string> = {
  rejected: "鍵が違うようです。もう一度貼り付けてみてください",
  unreachable: "サーバーにつながりませんでした。少し待って、もう一度押してみてください",
};

type Props = {
  signIn: Session["signIn"];
  /** ログインせずに読み続けられるときだけ渡す。 */
  onBack?: () => void;
};

/** S9 ログイン */
export function Login({ signIn, onBack }: Props) {
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [hasKey, setHasKey] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => input.current?.focus(), []);
  useStayOnVersion(hasKey);

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const key = input.current?.value.trim();
    if (!key || sending) return;
    setSending(true);
    setMessage("");
    const result = await signIn(key);
    // ログインできたときは、この画面が閉じる。
    if (result === "signed-in") return;
    setSending(false);
    setMessage(MESSAGES[result]);
  }

  return (
    <main className={styles.page}>
      <h1 className={styles.heading}>ログイン</h1>
      <form onSubmit={submit}>
        {/* パスワード管理アプリが、鍵の持ち主の名前として使う。 */}
        <input type="text" autoComplete="username" value="michinode" readOnly hidden />
        <label className={styles.label} htmlFor="login-key">
          鍵
        </label>
        <input
          ref={input}
          id="login-key"
          className={styles.input}
          type="password"
          autoComplete="current-password"
          aria-describedby="login-message"
          onChange={(event) => setHasKey(event.currentTarget.value !== "")}
          required
        />
        <p id="login-message" className={styles.message} role="alert">
          {message}
        </p>
        <button className={styles.submit} type="submit" aria-disabled={sending}>
          ログイン
        </button>
      </form>
      {onBack && (
        <button className={styles.back} type="button" onClick={onBack}>
          概要に戻る
        </button>
      )}
    </main>
  );
}
