import { test as base, expect, type Page } from "@playwright/test";

type Options = {
  /** 記録をサーバーと同期する。検査どうしの記録が混ざらないよう、ふだんは止める。 */
  syncs: boolean;
};

export const test = base.extend<Options>({
  syncs: [false, { option: true }],
  page: async ({ page, syncs }, use) => {
    if (!syncs) {
      await page.addInitScript(() => {
        const { fetch } = window;
        window.fetch = (...args) =>
          args[0] === "/api/sync" ? Promise.reject(new TypeError("stopped")) : fetch(...args);
      });
    }
    await use(page);
  },
});

export const screenTitle = (page: Page, name: string) =>
  page.getByRole("heading", { level: 1, name, exact: true });
export const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
export const tab = (page: Page, name: string) =>
  page.getByRole("navigation", { name: "画面の切り替え" }).getByRole("link", { name });
/** コマを示す点。話によって、全部のコマの数は違う。 */
export const dot = (page: Page, frame: number) =>
  page.getByRole("button", { name: new RegExp(`^\\d+コマのうち${frame}コマ目$`) });
/** 見出しの付いたカード */
export const card = (page: Page, name: string) =>
  page.getByRole("main").locator("section", { has: page.getByRole("heading", { level: 2, name }) });

export async function signIn(page: Page) {
  await page.goto("/");
  await page.getByLabel("鍵").fill(process.env.LOGIN_KEY ?? "");
  await page.getByRole("button", { name: "ログイン" }).click();
  await expect(screenTitle(page, "概要")).toBeVisible();
}

/** 端末の控えができるまで待つ。 */
export async function waitForOfflineReady(page: Page) {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
}

/** 話のまとめまで進む。 */
export async function readThrough(page: Page, lesson: string) {
  await page.goto(`/lessons/${lesson}`);
  await page.getByRole("navigation", { name: "この話のコマ" }).getByRole("button").last().click();
  await button(page, "まとめを見る").click();
  await expect(page.getByRole("main", { name: "まとめ" })).toBeVisible();
}

/** 横にはみ出した幅 */
export function overflow(page: Page) {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
}

/** 画面で起きたエラー。安全のためのヘッダーに反したときも、ここに入る。 */
export function collectProblems(page: Page, expected = /401/): string[] {
  const problems: string[] = [];
  page.on("console", (message) => {
    // ログイン前の401は、ブラウザがいつも記録に出す。
    if (message.type() === "error" && !expected.test(message.text())) problems.push(message.text());
  });
  page.on("pageerror", (error) => problems.push(error.message));
  return problems;
}
