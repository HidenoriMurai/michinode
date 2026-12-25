import styles from "./Overview.module.css";
import { useOnline } from "./online";
import { type SessionState, useSession } from "./session";

const LOGIN_URL = "/api/login";

function SessionStatus({ state }: { state: Exclude<SessionState, "checking"> }) {
  switch (state) {
    case "signed-in":
      return <p>ログイン中</p>;
    case "signed-out":
      return (
        <>
          <p>ログインしていません</p>
          <a className={styles.action} href={LOGIN_URL}>
            ログインする
          </a>
        </>
      );
    case "expired":
      return (
        <>
          <p>ログインし直すと、記録がそろいます</p>
          <a className={styles.action} href={LOGIN_URL}>
            ログインし直す
          </a>
        </>
      );
    case "unreachable":
      return <p>サーバーにつながりませんでした。読むことは続けられます</p>;
  }
}

/** S1 概要。カードは、教材と記録ができてから足す。 */
export function Overview() {
  const session = useSession();
  const online = useOnline();
  // 通信できないことは「オフライン」で伝わるので、同じことを2回書かない。
  const showsSession = session !== "checking" && (online || session !== "unreachable");

  return (
    <main className={styles.page}>
      {!online && <p className={styles.offline}>オフライン</p>}
      <h1 className={styles.heading}>概要</h1>
      <div aria-live="polite">
        {showsSession && (
          <section className={styles.card} aria-label="ログイン">
            <SessionStatus state={session} />
          </section>
        )}
      </div>
    </main>
  );
}
