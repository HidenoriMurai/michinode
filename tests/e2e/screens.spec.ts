import { expect } from "@playwright/test";
import { LESSONS } from "../../content";
import type { Lesson } from "../../src/core/lesson";
import type { SyncRequest } from "../../src/core/records";
import {
  button,
  card,
  comeBack,
  dot,
  examTags,
  overflow,
  readThrough,
  replaceSync,
  screenTitle,
  signIn,
  tab,
  test,
  waitForOfflineReady,
} from "./support";

test("タブで、概要、目次、言葉を行き来できる", async ({ page }) => {
  await signIn(page);
  for (const name of ["目次", "言葉", "概要"]) {
    await tab(page, name).click();
    await expect(screenTitle(page, name)).toBeVisible();
    await expect(tab(page, name)).toHaveAttribute("aria-current", "page");
  }
});

test("目次に全部の話があり、読んだ話と途中の話が分かる", async ({ page }) => {
  await signIn(page);
  await readThrough(page, "bit");
  await button(page, "まだモヤモヤする").click();
  await page.goto("/lessons/hex");
  await button(page, "つぎへ").click();

  await page.goto("/toc");
  const first = card(page, "コンピュータの正体");
  await expect(first).toContainText("1 / 12話");
  await expect(first.getByRole("link", { name: /なぜ0と1/ })).toContainText("読んだ");
  await expect(first.getByRole("link", { name: /16進数/ })).toContainText("2コマ目まで");
  await expect(card(page, "モヤモヤする話").getByRole("link")).toHaveCount(1);
  // モヤモヤの1行と、全部の話
  await expect(page.getByRole("main").getByRole("link")).toHaveCount(LESSONS.length + 1);

  await first.getByRole("link", { name: /16進数/ }).click();
  await expect(dot(page, 2)).toHaveAttribute("aria-current", "step");
  await button(page, "閉じる").click();
  await expect(screenTitle(page, "目次")).toBeVisible();
});

/** 目次の行に出るはずの文字 */
const tocRow = (lesson: Lesson, progress = `${lesson.frames.length}コマ`) =>
  `${lesson.title}${progress} ${examTags(lesson)}`;

test("目次のどの話にも、試験のタグが出る", async ({ page }) => {
  await signIn(page);
  await readThrough(page, "sqli");
  await page.goto("/toc");
  await expect(page.getByRole("main").getByRole("link")).toHaveText(
    LESSONS.map((lesson) => tocRow(lesson, lesson.id === "sqli" ? "読んだ" : undefined)),
  );
});

test("支援士の話だけに絞り込め、話から戻っても残る", async ({ page }) => {
  const rows = page.getByRole("main").getByRole("link");
  const isPort = ({ id }: Lesson) => id === "port";
  const forSc = LESSONS.filter(({ exams }) => exams.includes("sc"));
  // モヤモヤの1行と、支援士に当てはまる74話
  const expected = [...LESSONS.filter(isPort), ...forSc].map((lesson) =>
    tocRow(lesson, isPort(lesson) ? "読んだ" : undefined),
  );
  expect(expected).toHaveLength(75);

  await signIn(page);
  for (const id of ["bit", "port"]) {
    await readThrough(page, id);
    await button(page, "まだモヤモヤする").click();
  }
  await button(page, "閉じる").click();
  await tab(page, "目次").click();
  await expect(button(page, "すべて")).toHaveAttribute("aria-pressed", "true");
  await expect(rows).toHaveCount(LESSONS.length + 2);

  await button(page, "支援士").click();
  await expect(button(page, "支援士")).toHaveAttribute("aria-pressed", "true");
  await expect(rows).toHaveText(expected);
  await expect(page.getByRole("main").getByRole("heading", { level: 2 })).toHaveText([
    "モヤモヤする話",
    /^3章.*1 \/ 11話$/,
    /^4章.*0 \/ 7話$/,
    /^5章.*0 \/ 7話$/,
    /^6章.*0 \/ 12話$/,
    /^7章.*0 \/ 12話$/,
    /^8章.*0 \/ 12話$/,
    /^9章.*0 \/ 6話$/,
    /^10章.*0 \/ 1話$/,
    /^11章.*0 \/ 6話$/,
  ]);

  await rows.last().click();
  await button(page, "閉じる").click();
  await expect(rows).toHaveText(expected);
  await page.reload();
  await expect(rows).toHaveText(expected);

  await button(page, "すべて").click();
  await expect(rows).toHaveCount(LESSONS.length + 2);
  await page.goto("/toc?exam=unknown");
  await expect(button(page, "すべて")).toHaveAttribute("aria-pressed", "true");
  await expect(rows).toHaveCount(LESSONS.length + 2);
});

test("基本情報の話だけに絞り込め、話から戻っても残る", async ({ page }) => {
  const rows = page.getByRole("main").getByRole("link");
  const depth = page.getByText("支援士ではもっと深く問われます");
  const isBit = ({ id }: Lesson) => id === "bit";
  // モヤモヤの1行と、支援士だけの話（read）を除いた121話
  const expected = [...LESSONS.filter(isBit), ...LESSONS.filter(({ id }) => id !== "read")].map(
    (lesson) => tocRow(lesson, isBit(lesson) ? "読んだ" : undefined),
  );
  expect(expected).toHaveLength(122);

  await signIn(page);
  for (const id of ["bit", "read"]) {
    await readThrough(page, id);
    await button(page, "まだモヤモヤする").click();
  }
  await page.goto("/toc");
  await expect(rows).toHaveCount(LESSONS.length + 2);
  await expect(depth).toBeHidden();

  await button(page, "基本情報").click();
  await expect(button(page, "基本情報")).toHaveAttribute("aria-pressed", "true");
  await expect(button(page, "すべて")).toHaveAttribute("aria-pressed", "false");
  await expect(rows).toHaveText(expected);
  await expect(depth).toBeHidden();
  const headings = page.getByRole("main").getByRole("heading", { level: 2 });
  await expect(headings).toHaveCount(12);
  await expect(headings.filter({ hasText: /^8章/ })).toHaveText(/0 \/ 11話$/);

  await rows.last().click();
  await button(page, "閉じる").click();
  await expect(rows).toHaveText(expected);
  await page.reload();
  await expect(rows).toHaveText(expected);

  await button(page, "支援士").click();
  await expect(rows).toHaveCount(75);
  await expect(depth).toBeVisible();
  await button(page, "すべて").click();
  await expect(rows).toHaveCount(LESSONS.length + 2);
  await expect(depth).toBeHidden();
});

test("概要の進み具合から、目次のその章へ移れる", async ({ page }) => {
  await signIn(page);
  await card(page, "章ごとの進み具合")
    .getByRole("link", { name: /決まりを守る/ })
    .click();
  await expect(card(page, "決まりを守る")).toBeInViewport();
});

test("言葉を検索して、説明と出てくる話を開ける", async ({ page }) => {
  await signIn(page);
  await tab(page, "言葉").click();
  await page.getByRole("searchbox", { name: "言葉を検索" }).fill("ｄｎｓ");
  const word = page.getByRole("main").locator("details").first();
  await word.locator("summary").click();
  await expect(word).toContainText("名前と住所を結び付ける仕組み");
  await word.getByRole("link").first().click();
  await expect(screenTitle(page, "住所と、名前の案内所")).toBeVisible();
  await button(page, "閉じる").click();
  await page.getByRole("searchbox", { name: "言葉を検索" }).fill("存在しない言葉");
  await expect(page.getByText("この言葉の説明は、まだ入っていません")).toBeVisible();
});

test("記録を見て、確かめてから消せる", async ({ page }) => {
  await signIn(page);
  await readThrough(page, "bit");
  await page.goto("/records");
  await expect(card(page, "最近読んだ話")).toContainText("右から1・2・4・8の重さを足せば読める。");

  await button(page, "記録を消す").click();
  await expect(page.getByRole("dialog")).toContainText("読んだ話　1話");
  await button(page, "やめる").click();
  await expect(card(page, "最近読んだ話")).toBeVisible();

  await button(page, "記録を消す").click();
  await button(page, "消す").click();
  await expect(card(page, "最近読んだ話")).toBeHidden();
  await expect(button(page, "記録を消す")).toBeHidden();
  await page.reload();
  await expect(card(page, "章ごとの進み具合")).toContainText("0 / 12話");
});

test.describe("サーバーが、端末の先の日時を直したとき", () => {
  test.use({ syncs: true });

  test("直した日時が端末に残り、開き直しても送り直さない", async ({ page }) => {
    // 時計が1時間進んだ端末。最初の同期の前に記録を消し、その後に読む。
    const requests: SyncRequest[] = [];
    let isOnline = false;
    let resetAt = 0;
    await replaceSync(page, (request) => {
      if (!isOnline) return null;
      requests.push(request);
      const now = Date.now() - 60 * 60 * 1000;
      if (request.resetAt > 0) resetAt = now - 1;
      const records = request.records.map((record) => ({ ...record, at: now }));
      return { seq: 1, now, resetAt, records };
    });
    await signIn(page);
    await readThrough(page, "bit");
    await page.goto("/records");
    await button(page, "記録を消す").click();
    await button(page, "消す").click();
    await expect(button(page, "記録を消す")).toBeHidden();
    await readThrough(page, "hex");
    await page.goto("/records");
    await expect(page.getByText("つながったら反映します")).toBeVisible();

    isOnline = true;
    await comeBack(page);
    await expect(page.getByText("保存済み", { exact: true })).toBeVisible();
    expect(requests.at(-1)?.records.length).toBeGreaterThan(0);

    requests.length = 0;
    await page.reload();
    await expect(card(page, "最近読んだ話")).toContainText("16進数は、人間のための略記");
    await expect.poll(() => requests.length).toBeGreaterThan(0);
    expect(requests[0]).toMatchObject({ records: [], resetAt: 0 });
  });
});

test.describe("試験日程", () => {
  test("概要に2つ、専用の画面に全部を出す", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2027-02-26T12:00:00+09:00"));
    await signIn(page);
    await expect(card(page, "試験日程")).toContainText("申込は あと1日");
    await card(page, "試験日程").getByRole("link", { name: "すべて見る" }).click();
    await expect(screenTitle(page, "試験日程")).toBeVisible();
    await expect(page.getByRole("link", { name: "IPAの公式ページ" })).toHaveCount(3);
    await page.getByRole("main").getByRole("link", { name: "概要" }).click();
    await expect(screenTitle(page, "概要")).toBeVisible();
  });

  test("開いたまま日付が変わっても、残りの日数が合う", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2027-02-26T23:00:00+09:00"));
    await signIn(page);
    await expect(card(page, "試験日程")).toContainText("申込は あと1日");
    await page.clock.setFixedTime(new Date("2027-02-27T00:00:00+09:00"));
    await comeBack(page);
    await expect(card(page, "試験日程")).toContainText("申込は 今日まで");
  });

  test("通信がなくても、控えの日程を出す", async ({ page, context }) => {
    await signIn(page);
    await waitForOfflineReady(page);
    await context.setOffline(true);
    await page.goto("/exams");
    await expect(page.getByRole("heading", { level: 2 })).toHaveCount(3);
  });
});

test.describe("控えもないとき", () => {
  test.use({ serviceWorkers: "block" });

  test("日程を読み込めなくても、ほかのカードは使える", async ({ page }) => {
    await page.route("**/exams.json*", (route) => route.abort());
    await signIn(page);
    await expect(card(page, "章ごとの進み具合")).toBeVisible();
    await expect(card(page, "試験日程")).toBeHidden();
    await page.goto("/exams");
    await expect(page.getByText("日程を読み込めませんでした")).toBeVisible();
  });

  test("端末に保存できなくても、読むことは続けられる", async ({ page }) => {
    await page.addInitScript(() => {
      IDBFactory.prototype.open = () => {
        throw new DOMException("blocked", "InvalidStateError");
      };
    });
    await signIn(page);
    await expect(page.getByText("この端末に保存できませんでした")).toBeVisible();
    await page.getByRole("link", { name: "ここから始める" }).click();
    await button(page, "つぎへ").click();
    await expect(dot(page, 2)).toHaveAttribute("aria-current", "step");
  });
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`どの画面も、横にはみ出さず、押せる大きさがある（${colorScheme}）`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await signIn(page);
    await readThrough(page, "bit");
    await button(page, "まだモヤモヤする").click();
    for (const path of [
      "/",
      "/toc",
      "/toc?exam=fe",
      "/toc?exam=sc",
      "/words",
      "/records",
      "/exams",
    ]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(
        page
          .getByRole("main")
          .getByRole("heading", { level: 2 })
          .or(page.locator("details"))
          .first(),
      ).toBeVisible();
      expect(await overflow(page), path).toBeLessThanOrEqual(0);
      const small = await page.evaluate(() =>
        [...document.querySelectorAll("button, a, summary, input")]
          .filter((element) => element.checkVisibility())
          .filter((element) => element.getBoundingClientRect().height < 43.5)
          .map((element) => element.textContent),
      );
      expect(small, path).toEqual([]);
    }
  });
}
