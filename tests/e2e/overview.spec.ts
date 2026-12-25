import { expect, type Page, test } from "@playwright/test";

async function signIn(page: Page) {
  await page.goto("/");
  await page.getByLabel("鍵").fill(process.env.LOGIN_KEY ?? "");
  await page.getByRole("button", { name: "ログイン" }).click();
  await expect(page.getByText("ログイン中")).toBeVisible();
}

/** 端末の控えができるまで待つ。 */
async function waitForOfflineReady(page: Page) {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
}

test("鍵でログインすると概要が出て、開き直しても続く", async ({ page }) => {
  await signIn(page);
  await expect(page.getByRole("heading", { level: 1, name: "概要" })).toBeVisible();
  await page.reload();
  await expect(page.getByText("ログイン中")).toBeVisible();
});

test("違う鍵では入れず、入れ直せる", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByLabel("鍵")).toBeFocused();
  await page.keyboard.type("A".repeat(43));
  await page.keyboard.press("Enter");
  await expect(page.getByRole("alert")).toContainText("鍵が違うようです");
  await page.getByLabel("鍵").fill(` ${process.env.LOGIN_KEY} `);
  await page.keyboard.press("Enter");
  await expect(page.getByText("ログイン中")).toBeVisible();
});

test("ログイン画面も概要も、横にはみ出さない", async ({ page }) => {
  const overflow = () =>
    page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
  await page.goto("/");
  await expect(page.getByLabel("鍵")).toBeVisible();
  expect(await overflow()).toBeLessThanOrEqual(0);
  await signIn(page);
  expect(await overflow()).toBeLessThanOrEqual(0);
});

test("安全のためのヘッダーが付き、画面がそれに反しない", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (message) => {
    // ログイン前の401は、ブラウザがいつも記録に出す。
    if (message.type() === "error" && !message.text().includes("401")) {
      problems.push(message.text());
    }
  });
  page.on("pageerror", (error) => problems.push(error.message));
  const response = await page.goto("/");
  expect(response?.headers()["content-security-policy"]).toContain("default-src 'none'");
  await signIn(page);
  await waitForOfflineReady(page);
  expect(problems).toEqual([]);
});

test.describe("オフライン", () => {
  test("一度開けば、通信を切っても画面が開く", async ({ page, context }) => {
    await signIn(page);
    await waitForOfflineReady(page);
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: "概要" })).toBeVisible();
    await expect(page.getByText("オフライン")).toBeVisible();
  });

  test("APIには、端末の控えから答えない", async ({ page, context }) => {
    await signIn(page);
    await waitForOfflineReady(page);
    // 控えが画面を受け持つ状態にする。
    await page.reload();
    await expect(page.getByText("ログイン中")).toBeVisible();
    await context.setOffline(true);
    const failed = await page.evaluate(() =>
      fetch("/api/session", { headers: { "X-Requested-With": "XMLHttpRequest" } }).then(
        () => false,
        () => true,
      ),
    );
    expect(failed).toBe(true);
    await expect(page.goto("/api/session")).rejects.toThrow();
  });
});

test.describe("ログインの状態", () => {
  // 返事を差し替えるため、控えを使わずに確かめる。
  test.use({ serviceWorkers: "block" });

  test("期限が切れても読み続けられ、鍵を入れ直すと概要に戻る", async ({ page, context }) => {
    await signIn(page);
    await context.clearCookies();
    await page.reload();
    await expect(page.getByText("ログインし直すと、記録がそろいます")).toBeVisible();

    const again = page.getByRole("button", { name: "ログインし直す" });
    await again.click();
    await page.getByRole("button", { name: "概要に戻る" }).click();
    await again.click();
    await page.getByLabel("鍵").fill(process.env.LOGIN_KEY ?? "");
    await page.getByRole("button", { name: "ログイン", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: "概要" })).toBeVisible();
    await expect(page.getByText("ログイン中")).toBeVisible();
  });

  test("サーバーが失敗したら、読むことは続けられると伝える", async ({ page }) => {
    await page.route("/api/session", (route) => route.fulfill({ status: 503, json: {} }));
    await page.goto("/");
    await expect(page.getByText("サーバーにつながりませんでした")).toBeVisible();
  });

  test("ログインの途中で失敗したら、もう一度押せる", async ({ page }) => {
    await page.goto("/");
    await page.route("/api/login", (route) => route.abort(), { times: 1 });
    await page.getByLabel("鍵").fill(process.env.LOGIN_KEY ?? "");
    await page.getByRole("button", { name: "ログイン" }).click();
    await expect(page.getByRole("alert")).toContainText("サーバーにつながりませんでした");
    await page.getByRole("button", { name: "ログイン" }).click();
    await expect(page.getByText("ログイン中")).toBeVisible();
  });
});
