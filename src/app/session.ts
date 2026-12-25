import { useEffect, useState } from "react";
import { sessionResponseSchema } from "../core/session";

/** 画面が知るログインの状態。ログインの仕組みの名前や中身は、画面に持ち込まない。 */
export type SessionState = "checking" | "signed-in" | "signed-out" | "expired" | "unreachable";

const SIGNED_IN_BEFORE = "michinode.signed-in-before";

function rememberSignIn(): void {
  try {
    localStorage.setItem(SIGNED_IN_BEFORE, "1");
  } catch {
    // 端末に保存できなくても、読むことは続けられる。
  }
}

function hasSignedInBefore(): boolean {
  try {
    return localStorage.getItem(SIGNED_IN_BEFORE) === "1";
  } catch {
    return false;
  }
}

export async function fetchSession(): Promise<SessionState> {
  try {
    const response = await fetch("/api/session", {
      headers: { "X-Requested-With": "XMLHttpRequest" },
    });
    if (response.status === 401) return hasSignedInBefore() ? "expired" : "signed-out";
    if (!response.ok) return "unreachable";
    sessionResponseSchema.parse(await response.json());
    rememberSignIn();
    return "signed-in";
  } catch {
    return "unreachable";
  }
}

/** 開いたときと、通信が戻ったときに、ログインの状態を確かめる。 */
export function useSession(): SessionState {
  const [state, setState] = useState<SessionState>("checking");

  useEffect(() => {
    let latest = 0;
    const check = async () => {
      latest += 1;
      const current = latest;
      const next = await fetchSession();
      // 後から始めた確認の結果だけを使う。
      if (current === latest) setState(next);
    };
    void check();
    const onOnline = () => void check();
    window.addEventListener("online", onOnline);
    return () => {
      latest = -1;
      window.removeEventListener("online", onOnline);
    };
  }, []);

  return state;
}
