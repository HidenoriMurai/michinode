import { useCallback, useEffect, useRef, useState } from "react";
import { type LoginRequest, sessionResponseSchema } from "../core/session";

/** 画面が知るログインの状態。ログインの仕組みの名前や中身は、画面に持ち込まない。 */
export type SessionState = "checking" | "signed-in" | "signed-out" | "expired" | "unreachable";
export type SignInResult = "signed-in" | "rejected" | "unreachable";

const SIGNED_IN_BEFORE = "michinode.signed-in-before";
/** サーバーにつながらないとき、次に確かめるまでの間 */
const RETRY = 60 * 1000;
const OWN_PAGE = { "X-Requested-With": "XMLHttpRequest" };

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

async function requestSession(path: string, init: RequestInit): Promise<SignInResult> {
  try {
    const response = await fetch(path, init);
    if (response.status === 401) return "rejected";
    if (!response.ok) return "unreachable";
    sessionResponseSchema.parse(await response.json());
    rememberSignIn();
    return "signed-in";
  } catch {
    return "unreachable";
  }
}

async function fetchSession(): Promise<SessionState> {
  const result = await requestSession("/api/session", { headers: OWN_PAGE });
  if (result !== "rejected") return result;
  return hasSignedInBefore() ? "expired" : "signed-out";
}

function sendKey(key: string): Promise<SignInResult> {
  return requestSession("/api/login", {
    method: "POST",
    headers: { ...OWN_PAGE, "Content-Type": "application/json" },
    body: JSON.stringify({ key } satisfies LoginRequest),
  });
}

export type Session = {
  state: SessionState;
  signIn: (key: string) => Promise<SignInResult>;
};

/**
 * ログインの状態を確かめる。
 * きっかけは、開いたとき、通信が戻ったとき、前面に戻ったとき。サーバーにつながらない間は、くり返す。
 */
export function useSession(): Session {
  const [state, setState] = useState<SessionState>("checking");
  // 後から始めた確認の結果だけを使う。
  const latest = useRef(0);

  const check = useCallback(async () => {
    latest.current += 1;
    const current = latest.current;
    const next = await fetchSession();
    if (current === latest.current) setState(next);
  }, []);

  const checkAgain = useCallback(() => {
    if (document.visibilityState === "visible" && navigator.onLine) void check();
  }, [check]);

  useEffect(() => {
    void check();
    window.addEventListener("online", check);
    document.addEventListener("visibilitychange", checkAgain);
    return () => {
      latest.current += 1;
      window.removeEventListener("online", check);
      document.removeEventListener("visibilitychange", checkAgain);
    };
  }, [check, checkAgain]);

  useEffect(() => {
    if (state !== "unreachable") return;
    const timer = setInterval(checkAgain, RETRY);
    return () => clearInterval(timer);
  }, [state, checkAgain]);

  const signIn = useCallback(async (key: string) => {
    const result = await sendKey(key);
    if (result === "signed-in") {
      latest.current += 1;
      setState("signed-in");
    }
    return result;
  }, []);

  return { state, signIn };
}
