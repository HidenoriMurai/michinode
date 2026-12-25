import { expect, type Page } from "@playwright/test";

export async function signIn(page: Page) {
  await page.goto("/");
  await page.getByLabel("鍵").fill(process.env.LOGIN_KEY ?? "");
  await page.getByRole("button", { name: "ログイン" }).click();
  await expect(page.getByText("ログイン中")).toBeVisible();
}

/** 端末の控えができるまで待つ。 */
export async function waitForOfflineReady(page: Page) {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
}

/** 横にはみ出した幅 */
export function overflow(page: Page) {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
}

/** 画面で起きたエラー。安全のためのヘッダーに反したときも、ここに入る。 */
export function collectProblems(page: Page): string[] {
  const problems: string[] = [];
  page.on("console", (message) => {
    // ログイン前の401は、ブラウザがいつも記録に出す。
    if (message.type() === "error" && !message.text().includes("401")) {
      problems.push(message.text());
    }
  });
  page.on("pageerror", (error) => problems.push(error.message));
  return problems;
}
