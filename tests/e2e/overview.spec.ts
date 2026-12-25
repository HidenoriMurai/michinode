import { expect, type Page } from "@playwright/test";
import {
  button,
  card,
  collectProblems,
  comeBack,
  dot,
  overflow,
  readThrough,
  replaceSync,
  screenTitle,
  signIn,
  test,
  waitForOfflineReady,
} from "./support";

test("鍵でログインすると概要が出て、開き直しても続く", async ({ page }) => {
  await signIn(page);
  await page.reload();
  await expect(screenTitle(page, "概要")).toBeVisible();
});

test("違う鍵では入れず、入れ直せる", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByLabel("鍵")).toBeFocused();
  await page.keyboard.type("A".repeat(43));
  await page.keyboard.press("Enter");
  await expect(page.getByRole("alert")).toContainText("鍵が違うようです");
  await page.getByLabel("鍵").fill(` ${process.env.LOGIN_KEY} `);
  await page.keyboard.press("Enter");
  await expect(screenTitle(page, "概要")).toBeVisible();
});

test("ログイン画面も概要も、横にはみ出さない", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByLabel("鍵")).toBeVisible();
  expect(await overflow(page)).toBeLessThanOrEqual(0);
  await signIn(page);
  expect(await overflow(page)).toBeLessThanOrEqual(0);
});

test("安全のためのヘッダーが付き、画面がそれに反しない", async ({ page }) => {
  const problems = collectProblems(page);
  const response = await page.goto("/");
  expect(response?.headers()["content-security-policy"]).toContain("default-src 'none'");
  await signIn(page);
  await waitForOfflineReady(page);
  expect(problems).toEqual([]);
});

test("初めは、該当する話がないカードを出さず、最初の話から始められる", async ({ page }) => {
  await signIn(page);
  await expect(card(page, "章ごとの進み具合")).toBeVisible();
  await expect(card(page, "試験日程")).toBeVisible();
  await expect(card(page, "モヤモヤする話")).toBeHidden();
  await expect(card(page, "最近読んだ話")).toBeHidden();
  await page.getByRole("link", { name: "ここから始める" }).click();
  await expect(page).toHaveURL("/lessons/bit");
});

test("読むと、続きから、モヤモヤ、最近読んだ話、進み具合に表れる", async ({ page }) => {
  await signIn(page);
  await readThrough(page, "bit");
  await button(page, "まだモヤモヤする").click();
  await page.goto("/lessons/ip");
  await button(page, "つぎへ").click();
  await button(page, "つぎへ").click();

  await page.goto("/");
  await expect(page.getByRole("link", { name: "続きから" })).toContainText("住所と、名前の案内所");
  await expect(card(page, "モヤモヤする話")).toContainText("なぜ0と1だけで動くのか");
  await expect(card(page, "最近読んだ話")).toContainText("なぜ0と1だけで動くのか");
  await expect(card(page, "章ごとの進み具合")).toContainText("1 / 12話");

  // 端末に残した記録なので、開き直しても続きのコマから読める。
  await page.reload();
  await page.getByRole("link", { name: "続きから" }).click();
  await expect(dot(page, 3)).toHaveAttribute("aria-current", "step");
});

test("読み終えると、続きからは次の話になる", async ({ page }) => {
  await signIn(page);
  await readThrough(page, "bit");
  await page.goto("/");
  await expect(page.getByRole("link", { name: "続きから" })).toContainText(
    "16進数は、人間のための略記",
  );
  await readThrough(page, "std");
  await expect(page.getByRole("link", { name: "目次へ" })).toBeVisible();
  await page.goto("/");
  await page.getByRole("link", { name: "目次から選ぶ" }).click();
  await expect(screenTitle(page, "目次")).toBeVisible();
});

test.describe("オフライン", () => {
  test("一度開けば、通信を切っても画面が開く", async ({ page, context }) => {
    await signIn(page);
    await waitForOfflineReady(page);
    await context.setOffline(true);
    await page.reload();
    await expect(screenTitle(page, "概要")).toBeVisible();
    await expect(page.getByText("オフライン")).toBeVisible();
  });

  test("APIには、端末の控えから答えない", async ({ page, context }) => {
    await signIn(page);
    await waitForOfflineReady(page);
    // 控えが画面を受け持つ状態にする。
    await page.reload();
    await expect(screenTitle(page, "概要")).toBeVisible();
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
    await expect(screenTitle(page, "概要")).toBeVisible();
    await expect(again).toBeHidden();
  });

  test("サーバーが失敗したら、読むことは続けられると伝える", async ({ page }) => {
    await page.route("/api/session", (route) => route.fulfill({ status: 503, json: {} }));
    await page.goto("/");
    await expect(page.getByText("サーバーにつながりませんでした")).toBeVisible();
  });

  test.describe("サーバーが戻ったら、開き直さなくても同期を始める", () => {
    test.use({ syncs: true });
    for (const [when, recover] of [
      ["前面に戻ったとき", (page: Page) => comeBack(page)],
      ["開いたままでも、しばらくしたとき", (page: Page) => page.clock.runFor("01:01")],
    ] as const) {
      test(when, async ({ page }) => {
        let syncs = 0;
        await replaceSync(page, () => {
          syncs += 1;
          return null;
        });
        await page.clock.install();
        await signIn(page);
        await page.route("/api/session", (route) => route.fulfill({ status: 503, json: {} }));
        await page.reload();
        const notice = page.getByText("サーバーにつながりませんでした");
        await expect(notice).toBeVisible();

        syncs = 0;
        await page.unroute("/api/session");
        await recover(page);
        await expect(notice).toBeHidden();
        await expect.poll(() => syncs).toBeGreaterThan(0);
      });
    }
  });

  test("ログインの途中で失敗したら、もう一度押せる", async ({ page }) => {
    await page.goto("/");
    await page.route("/api/login", (route) => route.abort(), { times: 1 });
    await page.getByLabel("鍵").fill(process.env.LOGIN_KEY ?? "");
    await page.getByRole("button", { name: "ログイン" }).click();
    await expect(page.getByRole("alert")).toContainText("サーバーにつながりませんでした");
    await page.getByRole("button", { name: "ログイン" }).click();
    await expect(screenTitle(page, "概要")).toBeVisible();
  });
});
