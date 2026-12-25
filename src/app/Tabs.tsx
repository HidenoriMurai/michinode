import { useEffect } from "react";
import { Link, Outlet, useLocation, useNavigationType } from "react-router";
import { OverviewIcon, TocIcon, WordsIcon } from "./icons";
import { useOnline } from "./online";
import { useSaving } from "./records";
import type { SessionState } from "./session";
import styles from "./Tabs.module.css";

const TABS = [
  { to: "/", name: "概要", Icon: OverviewIcon },
  { to: "/toc", name: "目次", Icon: TocIcon },
  { to: "/words", name: "言葉", Icon: WordsIcon },
];

type Props = {
  session: Exclude<SessionState, "signed-out">;
  onOpenLogin: () => void;
};

/** うまくいっていないことだけを、画面の一番上に伝える。どれのときも、読むことは続けられる。 */
function Notices({ session, onOpenLogin }: Props) {
  const online = useOnline();
  const saving = useSaving();
  return (
    <div className={styles.notices} role="status">
      {!online && <p>オフライン</p>}
      {saving === "failed" && <p>この端末に保存できませんでした。読むことは続けられます</p>}
      {session === "expired" && (
        <p>
          ログインし直すと、記録がそろいます
          <button type="button" onClick={onOpenLogin}>
            ログインし直す
          </button>
        </p>
      )}
      {/* 通信できないことは「オフライン」で伝わるので、同じことを2回書かない。 */}
      {online && session === "unreachable" && (
        <p>サーバーにつながりませんでした。読むことは続けられます</p>
      )}
    </div>
  );
}

/** 別の画面へ移ったら一番上から、章を指すアドレスなら、その章から見せる。戻ったときは、前の位置のまま。 */
function useScrollOnMove() {
  const { pathname, hash } = useLocation();
  const type = useNavigationType();
  useEffect(() => {
    if (type === "POP" && !hash) return;
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    else if (pathname) window.scrollTo(0, 0);
  }, [pathname, hash, type]);
}

/** タブのある画面の枠。スマートフォンでは下、PCでは左にタブを置く。 */
export function Tabs(props: Props) {
  const { pathname } = useLocation();
  useScrollOnMove();
  // 記録と試験日程は、概要の下の画面なので、概要のタブを選んだままにする。
  const current = TABS.find(({ to }) => to === pathname)?.to ?? "/";

  return (
    <div className={styles.frame} data-screen={pathname === "/" ? "overview" : undefined}>
      <main className={styles.main}>
        <Notices {...props} />
        <Outlet />
      </main>
      <nav className={styles.tabs} aria-label="画面の切り替え">
        {TABS.map(({ to, name, Icon }) => (
          <Link key={to} to={to} aria-current={to === current ? "page" : undefined}>
            <Icon />
            {name}
          </Link>
        ))}
      </nav>
    </div>
  );
}
