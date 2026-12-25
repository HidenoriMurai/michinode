import { useState } from "react";
import { Navigate, Route, Routes } from "react-router";
import { ExamsScreen } from "./ExamsScreen";
import { Login } from "./Login";
import { LessonScreen } from "./lesson/LessonScreen";
import { Overview } from "./Overview";
import { RecordsScreen } from "./RecordsScreen";
import { useRecordSync, useSaving } from "./records";
import { useSession } from "./session";
import { Tabs } from "./Tabs";
import { Toc } from "./Toc";
import { useStayOnVersion } from "./update";
import { Words } from "./Words";

export function App() {
  const { state, signIn } = useSession();
  const [opensLogin, setOpensLogin] = useState(false);
  useRecordSync(state === "signed-in");
  // 端末に保存できていない記録は、読み込み直すと消える。
  useStayOnVersion(useSaving() === "failed");

  if (state === "signed-out") return <Login signIn={signIn} />;
  if (opensLogin && state !== "signed-in") {
    return <Login signIn={signIn} onBack={() => setOpensLogin(false)} />;
  }
  return (
    <Routes>
      <Route element={<Tabs session={state} onOpenLogin={() => setOpensLogin(true)} />}>
        <Route index element={<Overview />} />
        <Route path="toc" element={<Toc />} />
        <Route path="words" element={<Words />} />
        <Route path="records" element={<RecordsScreen />} />
        <Route path="exams" element={<ExamsScreen />} />
      </Route>
      <Route path="lessons/:id" element={<LessonScreen />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
