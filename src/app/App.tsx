import { useState } from "react";
import { Navigate, Route, Routes } from "react-router";
import { Login } from "./Login";
import { LessonScreen } from "./lesson/LessonScreen";
import { Overview } from "./Overview";
import { useSession } from "./session";

export function App() {
  const { state, signIn } = useSession();
  const [opensLogin, setOpensLogin] = useState(false);

  if (state === "signed-out") return <Login signIn={signIn} />;
  if (opensLogin && state !== "signed-in") {
    return <Login signIn={signIn} onBack={() => setOpensLogin(false)} />;
  }
  return (
    <Routes>
      <Route index element={<Overview session={state} onOpenLogin={() => setOpensLogin(true)} />} />
      <Route path="lessons/:id" element={<LessonScreen />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
