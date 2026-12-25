import { expect, type Page, test } from "@playwright/test";

/** 端末の控えができるまで待つ。 */
async function waitForOfflineReady(page: Page) {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
}

test("開くと概要とログイン中が出て、開き直しても同じ", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "概要" })).toBeVisible();
  await expect(page.getByText("ログイン中")).toBeVisible();
  await page.reload();
  await expect(page.getByText("ログイン中")).toBeVisible();
});

test("横にはみ出さない", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("ログイン中")).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("安全のためのヘッダーが付き、画面がそれに反しない", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(message.text());
  });
  page.on("pageerror", (error) => problems.push(error.message));
  const response = await page.goto("/");
  expect(response?.headers()["content-security-policy"]).toContain("default-src 'none'");
  await expect(page.getByText("ログイン中")).toBeVisible();
  await waitForOfflineReady(page);
  expect(problems).toEqual([]);
});

test.describe("オフライン", () => {
  test("一度開けば、通信を切っても画面が開く", async ({ page, context }) => {
    await page.goto("/");
    await waitForOfflineReady(page);
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: "概要" })).toBeVisible();
    await expect(page.getByText("オフライン")).toBeVisible();
  });

  test("APIには、端末の控えから答えない", async ({ page, context }) => {
    await page.goto("/");
    await expect(page.getByText("ログイン中")).toBeVisible();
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
    await expect(page.goto("/api/login")).rejects.toThrow();
  });
});

test("ログインの画面移動は、控えではなくサーバーが答えて概要に戻る", async ({ page }) => {
  await page.goto("/");
  await waitForOfflineReady(page);
  await page.reload();
  const login = page.waitForResponse((response) => response.url().endsWith("/api/login"));
  await page.goto("/api/login");
  expect((await login).status()).toBe(302);
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("heading", { level: 1, name: "概要" })).toBeVisible();
});

test.describe("ログインの状態", () => {
  // 返事を差し替えるため、控えを使わずに確かめる。
  test.use({ serviceWorkers: "block" });

  test("初めての端末で断られたら、ログインを案内する", async ({ page }) => {
    await page.route("/api/session", (route) => route.fulfill({ status: 401, json: {} }));
    await page.goto("/");
    await expect(page.getByRole("link", { name: "ログインする" })).toHaveAttribute(
      "href",
      "/api/login",
    );
  });

  test("期限が切れたら、ログインし直す案内を出す", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("ログイン中")).toBeVisible();
    await page.route("/api/session", (route) => route.fulfill({ status: 401, json: {} }));
    await page.reload();
    await expect(page.getByText("ログインし直すと、記録がそろいます")).toBeVisible();
    await expect(page.getByRole("link", { name: "ログインし直す" })).toBeVisible();
  });

  test("サーバーが失敗したら、読むことは続けられると伝える", async ({ page }) => {
    await page.route("/api/session", (route) => route.fulfill({ status: 503, json: {} }));
    await page.goto("/");
    await expect(page.getByText("サーバーにつながりませんでした")).toBeVisible();
  });
});
