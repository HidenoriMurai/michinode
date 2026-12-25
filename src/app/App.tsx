import { useState } from "react";
import { Login } from "./Login";
import { Overview } from "./Overview";
import { useSession } from "./session";

export function App() {
  const { state, signIn } = useSession();
  const [opensLogin, setOpensLogin] = useState(false);

  if (state === "signed-out") return <Login signIn={signIn} />;
  if (opensLogin && state !== "signed-in") {
    return <Login signIn={signIn} onBack={() => setOpensLogin(false)} />;
  }
  return <Overview session={state} onOpenLogin={() => setOpensLogin(true)} />;
}
