import { expect, type Page } from "@playwright/test";
import {
  button,
  collectProblems,
  dot,
  overflow,
  readThrough,
  screenTitle,
  signIn,
  test,
  waitForOfflineReady,
} from "./support";

const heading = (page: Page) => screenTitle(page, "なぜ0と1だけで動くのか");
const overview = (page: Page) => screenTitle(page, "概要");
const bit = (page: Page, weight: number) =>
  page.getByRole("switch", { name: `${weight}のスイッチ`, exact: true });

async function openLesson(page: Page) {
  await signIn(page);
  await page.getByRole("link", { name: "ここから始める" }).click();
  await expect(heading(page)).toBeVisible();
}

async function expectFrame(page: Page, frame: number) {
  await expect(dot(page, frame)).toHaveAttribute("aria-current", "step");
  await expect(page.getByRole("contentinfo").getByRole("status")).toHaveText(
    new RegExp(`のうち${frame}コマ目$`),
  );
}

/** 図の、数と式、結果の文。ほかのコマは裏で用意してあるので、見えているものだけを探す。 */
async function expectFigure(page: Page, sum: string, result: string) {
  const visible = page.getByRole("main").getByText(sum, { exact: true }).filter({ visible: true });
  await expect(visible).toHaveCount(1);
  await expect(page.getByRole("main").getByRole("status")).toHaveText(result);
}

test("5コマを読んで、まとめまで進める", async ({ page }) => {
  const problems = collectProblems(page);
  await openLesson(page);
  const texts = [
    "部屋の明かり",
    "2個なら4通り",
    "右から順に1、2、4、8",
    "1101と書きます",
    "65番はA",
  ];
  for (const [index, text] of texts.entries()) {
    await expectFrame(page, index + 1);
    await expect(page.getByText(text)).toBeVisible();
    await button(page, index < 4 ? "つぎへ" : "まとめを見る").click();
  }

  const summary = page.getByRole("main", { name: "まとめ" });
  await expect(summary).toBeFocused();
  await expect(summary.getByText("右から1・2・4・8の重さを足せば読める。")).toBeVisible();
  for (const term of ["ビット", "バイト", "2進数", "文字コード"]) {
    await expect(summary.getByRole("term").filter({ hasText: term })).toBeVisible();
  }
  await expect(summary.getByText("基本情報・基礎理論", { exact: true })).toBeVisible();
  await expect(dot(page, 5)).toBeHidden();

  await button(page, "最後のコマに戻る").click();
  await expectFrame(page, 5);
  await button(page, "もどる").click();
  await expectFrame(page, 4);
  expect(problems).toEqual([]);
});

test("矢印キーでコマを移れる", async ({ page }) => {
  await openLesson(page);
  await expect(button(page, "もどる")).toBeDisabled();
  await page.keyboard.press("ArrowLeft");
  await expectFrame(page, 1);
  await page.keyboard.press("ArrowRight");
  await expectFrame(page, 2);
  await page.keyboard.press("ArrowLeft");
  await expectFrame(page, 1);

  for (let count = 0; count < 5; count += 1) await page.keyboard.press("ArrowRight");
  const summary = page.getByRole("main", { name: "まとめ" });
  await expect(summary).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowLeft");
  await expect(summary).toBeVisible();
});

test("点を押すと、そのコマへ移る", async ({ page }) => {
  await openLesson(page);
  await expect(page.getByRole("button", { name: "1章 1 / 12話" })).toBeVisible();
  await dot(page, 3).click();
  await expectFrame(page, 3);
  await expect(page.getByText("右から順に1、2、4、8")).toBeVisible();
});

test("スイッチを押すと、数と式と結果が変わる", async ({ page }) => {
  await openLesson(page);
  await dot(page, 4).click();
  await expectFigure(page, "数は0", "全部「切」なので、数は0です。");

  await bit(page, 8).click();
  await expect(bit(page, 8)).toBeChecked();
  await expectFigure(page, "数は8", "8のスイッチを入れたので、数は0から8に増えました。");
  await bit(page, 4).click();
  await bit(page, 1).click();
  await expectFigure(page, "8＋4＋1 ＝13", "1のスイッチを入れたので、数は12から13に増えました。");
  await bit(page, 8).click();
  await expect(bit(page, 8)).not.toBeChecked();
  await expectFigure(page, "4＋1 ＝5", "8のスイッチを切ったので、数は13から5に減りました。");
});

test("キーボードだけで図を動かせる", async ({ page, browserName }) => {
  await openLesson(page);
  for (let count = 0; count < 3; count += 1) await page.keyboard.press("ArrowRight");
  await expect(bit(page, 128)).toBeVisible();
  // WebKitは、Macの設定によって、Tabでボタンを選ばない。
  if (browserName === "chromium") await page.keyboard.press("Tab");
  else await bit(page, 128).focus();
  await expect(bit(page, 128)).toBeFocused();
  await page.keyboard.press("Space");
  await expectFigure(page, "数は128", "128のスイッチを入れたので、数は0から128に増えました。");
  await page.keyboard.press("Enter");
  await expectFigure(
    page,
    "数は0",
    "128のスイッチを切ったので、数は128から0に減りました。全部「切」に戻りました。",
  );
});

test("最初に戻せて、コマを移っても残る", async ({ page }) => {
  await openLesson(page);
  await dot(page, 4).click();
  await bit(page, 2).click();
  await button(page, "最初に戻す").click();
  await expect(bit(page, 2)).not.toBeChecked();
  await expectFigure(page, "数は0", "全部「切」なので、数は0です。");

  await bit(page, 16).click();
  await button(page, "もどる").click();
  await button(page, "つぎへ").click();
  await expect(bit(page, 16)).toBeChecked();
  await button(page, "つぎへ").click();
  await button(page, "まとめを見る").click();
  await button(page, "最後のコマに戻る").click();
  await button(page, "もどる").click();
  await expect(bit(page, 16)).toBeChecked();

  // 閉じて開き直すと、コマは続きから、図は最初の状態から始まる。
  await button(page, "閉じる").click();
  await page.getByRole("link", { name: "続きから" }).click();
  await expectFrame(page, 4);
  await expect(bit(page, 16)).not.toBeChecked();
});

test("はじめから読むと、1コマ目と最初の図に戻る", async ({ page }) => {
  await openLesson(page);
  await dot(page, 4).click();
  await bit(page, 16).click();
  await button(page, "つぎへ").click();
  await button(page, "まとめを見る").click();
  await button(page, "はじめから読む").click();
  await expectFrame(page, 1);
  await dot(page, 4).click();
  await expect(bit(page, 16)).not.toBeChecked();
});

test("×でも戻るでも、概要に戻る", async ({ page }) => {
  await openLesson(page);
  await dot(page, 3).click();
  await button(page, "閉じる").click();
  await expect(overview(page)).toBeVisible();

  await page.getByRole("link", { name: "続きから" }).click();
  await expectFrame(page, 3);
  await page.goBack();
  await expect(overview(page)).toBeVisible();

  await page.goto("/lessons/bit");
  await button(page, "閉じる").click();
  await expect(overview(page)).toBeVisible();

  await page.goto("/lessons/unknown");
  await expect(overview(page)).toBeVisible();
});

test("バーと一覧から、ほかの話へ移れる", async ({ page }) => {
  await openLesson(page);
  await button(page, "3話　マイナスの数は、どう書くのか").click();
  await expect(screenTitle(page, "マイナスの数は、どう書くのか")).toBeVisible();

  await page.getByRole("button", { name: "1章 3 / 12話" }).click();
  const list = page.getByRole("dialog", { name: "話の一覧" });
  await expect(list.getByRole("button")).toHaveCount(12);
  // 一覧を開いている間は、矢印キーでコマを動かさない。
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Escape");
  await expect(list).toBeHidden();
  await expectFrame(page, 1);

  await page.getByRole("button", { name: "1章 3 / 12話" }).click();
  await list.getByRole("button", { name: "16進数は、人間のための略記" }).click();
  await expect(screenTitle(page, "16進数は、人間のための略記")).toBeVisible();
});

test("前の話を見直しても、元のコマへ1回で戻れる", async ({ page }) => {
  await signIn(page);
  await page.goto("/lessons/neg");
  await dot(page, 3).click();
  await button(page, "1話　なぜ0と1だけで動くのか").click();
  await expect(heading(page)).toBeVisible();
  await button(page, "つぎへ").click();

  await page.getByRole("button", { name: /^3話 ?へ戻る$/ }).click();
  await expect(screenTitle(page, "マイナスの数は、どう書くのか")).toBeVisible();
  await expectFrame(page, 3);
  await expect(button(page, "閉じる")).toBeVisible();

  // 見直しの途中で閉じても、「続きから」は元の話のまま。
  await button(page, "1話　なぜ0と1だけで動くのか").click();
  await button(page, "つぎへ").click();
  await page.goto("/");
  await expect(page.getByRole("link", { name: "続きから" })).toContainText(
    "マイナスの数は、どう書くのか",
  );
});

test("まとめから次の話へ進め、モヤモヤを付け外しできる", async ({ page }) => {
  await signIn(page);
  await readThrough(page, "bit");
  const moya = button(page, "まだモヤモヤする");
  await moya.click();
  await expect(moya).toHaveAttribute("aria-pressed", "true");
  await moya.click();
  await expect(moya).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: "次の話へ" }).click();
  await expect(screenTitle(page, "16進数は、人間のための略記")).toBeVisible();
  await expectFrame(page, 1);
});

test("つまみを矢印キーで動かしている間は、コマが動かない", async ({ page }) => {
  await signIn(page);
  await page.goto("/lessons/bep");
  await dot(page, 4).click();
  const slider = page.getByRole("slider", { name: "売れた個数" });
  await slider.focus();
  for (let count = 0; count < 4; count += 1) await page.keyboard.press("ArrowRight");
  await expect(slider).toHaveValue("500");
  await expect(page.getByRole("main").getByRole("status")).toContainText("ちょうどゼロ");
  await expect(dot(page, 4)).toHaveAttribute("aria-current", "step");
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`画面に収まり、つぎへがいつも見える（${colorScheme}）`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await openLesson(page);
    for (let frame = 1; frame <= 5; frame += 1) {
      const next = button(page, frame < 5 ? "つぎへ" : "まとめを見る");
      if (frame === 4) await expect(bit(page, 1)).toBeVisible();
      await expect(next).toBeInViewport({ ratio: 1 });
      expect(await overflow(page)).toBeLessThanOrEqual(0);
      const controls = page.locator("button:visible");
      for (const control of await controls.all()) {
        const box = await control.boundingBox();
        const name = (await control.getAttribute("aria-label")) ?? "";
        // 点と話のバーは細くてよい。同じことを、「つぎへ」と話の一覧でもできる。
        const least = /コマ目$/.test(name) ? 32 : /^\d+話/.test(name) ? 24 : 44;
        expect(Math.min(box?.width ?? 0, box?.height ?? 0), name).toBeGreaterThanOrEqual(least);
      }
      await next.click();
    }
    await expect(page.getByRole("main", { name: "まとめ" })).toBeVisible();
    expect(await overflow(page)).toBeLessThanOrEqual(0);
  });
}

test("動きを減らす設定では、すぐに結果を見せる", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openLesson(page);
  await dot(page, 4).click();
  await bit(page, 8).click();
  await expectFigure(page, "数は8", "8のスイッチを入れたので、数は0から8に増えました。");
  const moving = await page.evaluate(
    () =>
      [...document.querySelectorAll("main *")].filter((element) =>
        [null, "::before"].some(
          (part) => getComputedStyle(element, part).transitionDuration !== "0s",
        ),
      ).length,
  );
  expect(moving).toBe(0);
});

test("通信を切っても、読めて図が動く", async ({ page, context }) => {
  await signIn(page);
  await waitForOfflineReady(page);
  await context.setOffline(true);
  await page.reload();
  await page.getByRole("link", { name: "ここから始める" }).click();
  await dot(page, 4).click();
  await bit(page, 8).click();
  await expectFigure(page, "数は8", "8のスイッチを入れたので、数は0から8に増えました。");

  await page.goto("/lessons/bit");
  await expect(heading(page)).toBeVisible();
});

test.describe("図の失敗", () => {
  // 図のファイルを止めるため、控えを使わずに確かめる。
  test.use({ serviceWorkers: "block" });

  test("図が壊れても、読み進められる", async ({ page }) => {
    await page.route(/\/bit-[\w-]+\.js/, (route) => route.abort());
    await openLesson(page);
    await dot(page, 4).click();
    await expect(page.getByText("この図を動かせませんでした")).toBeVisible();
    await expect(page.getByText("1101と書きます")).toBeVisible();
    await button(page, "つぎへ").click();
    await expectFrame(page, 5);
  });
});
