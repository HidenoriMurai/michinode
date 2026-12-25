import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";

// ログインの鍵を作り、Git管理外のファイルに書く。画面には出さない。
// 使い方：pnpm key:staging

const [environment] = process.argv.slice(2);
if (!environment) throw new Error("環境の名前がありません");

const file = `.env.${environment}.secrets`;
try {
  const key = randomBytes(32).toString("base64url");
  // すでにあるときは上書きしない。自分だけが読めるファイルにする。
  writeFileSync(file, `LOGIN_KEY=${key}\n`, { flag: "wx", mode: 0o600 });
  console.log(`${file} に鍵を書きました`);
} catch (error) {
  if (!(error instanceof Error && "code" in error && error.code === "EEXIST")) throw error;
  console.error(`${file} はもうあります。作り直すときは、先にこのファイルを消してください`);
  process.exitCode = 1;
}
