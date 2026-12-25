import { useCallback, useEffect, useRef, useState } from "react";
import { type LoginRequest, sessionResponseSchema } from "../core/session";

/** 画面が知るログインの状態。ログインの仕組みの名前や中身は、画面に持ち込まない。 */
export type SessionState = "checking" | "signed-in" | "signed-out" | "expired" | "unreachable";
export type SignInResult = "signed-in" | "rejected" | "unreachable";

const SIGNED_IN_BEFORE = "michinode.signed-in-before";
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

/** 開いたときと、通信が戻ったときに、ログインの状態を確かめる。 */
export function useSession(): Session {
  const [state, setState] = useState<SessionState>("checking");
  // 後から始めた確認の結果だけを使う。
  const latest = useRef(0);

  useEffect(() => {
    const check = async () => {
      latest.current += 1;
      const current = latest.current;
      const next = await fetchSession();
      if (current === latest.current) setState(next);
    };
    void check();
    const onOnline = () => void check();
    window.addEventListener("online", onOnline);
    return () => {
      latest.current += 1;
      window.removeEventListener("online", onOnline);
    };
  }, []);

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
