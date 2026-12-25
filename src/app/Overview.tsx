import { Link } from "react-router";
import { LESSONS } from "../../content";
import { ComputerIcon } from "./icons";
import styles from "./Overview.module.css";
import { useOnline } from "./online";
import type { SessionState } from "./session";

type Props = {
  session: Exclude<SessionState, "signed-out">;
  onOpenLogin: () => void;
};

function SessionStatus({ session, onOpenLogin }: Props) {
  switch (session) {
    case "checking":
      return null;
    case "signed-in":
      return <p>ログイン中</p>;
    case "expired":
      return (
        <>
          <p>ログインし直すと、記録がそろいます</p>
          <button className={styles.action} type="button" onClick={onOpenLogin}>
            ログインし直す
          </button>
        </>
      );
    case "unreachable":
      return <p>サーバーにつながりませんでした。読むことは続けられます</p>;
  }
}

/** 最初の話への入口。続きの位置を保存するようになったら、「続きから」に替わる。 */
function StartCard() {
  const [{ id, chapter, title }] = LESSONS;
  return (
    <Link className={styles.start} to={`/lessons/${id}`} data-chapter={chapter.number}>
      <span className={styles.chapter}>
        <span className={styles.icon}>
          <ComputerIcon />
        </span>
        {chapter.number}章　{chapter.title}
      </span>
      <span className={styles.title}>{title}</span>
      <span className={styles.go}>ここから始める</span>
    </Link>
  );
}

/** S1 概要。残りのカードは、記録ができてから足す。 */
export function Overview({ session, onOpenLogin }: Props) {
  const online = useOnline();
  // 通信できないことは「オフライン」で伝わるので、同じことを2回書かない。
  const showsSession = session !== "checking" && (online || session !== "unreachable");

  return (
    <main className={styles.page}>
      {!online && <p className={styles.offline}>オフライン</p>}
      <h1 className={styles.heading}>概要</h1>
      <StartCard />
      <div aria-live="polite">
        {showsSession && (
          <section className={styles.card} aria-label="ログイン">
            <SessionStatus session={session} onOpenLogin={onOpenLogin} />
          </section>
        )}
      </div>
    </main>
  );
}
