import { expect } from "@playwright/test";
import { CHAPTERS } from "../../content";
import {
  button,
  collectProblems,
  examTags,
  overflow,
  signIn,
  test,
  waitForOfflineReady,
} from "./support";

/*
 * 全部の話を、通信を切ったまま開く。
 * 全部のコマで、図が出ること、はみ出さないこと、エラーがないこと、図が動くことを確かめる。
 * 読んでいる間もまとめでも、題の上にその話の試験のタグが出ることも確かめる。
 */
for (const { number, title, lessons } of CHAPTERS) {
  test(`${number}章「${title}」の全部の話を、通信なしで読める`, async ({ page, context }) => {
    test.setTimeout(90_000);
    // 通信を切っているので、つながらないことを伝える記録は出てよい。
    const problems = collectProblems(page, /401|Failed to load|network|Internet|offline/i);
    await signIn(page);
    await waitForOfflineReady(page);
    await context.setOffline(true);

    for (const lesson of lessons) {
      const { id, frames } = lesson;
      await page.goto(`/lessons/${id}`);
      const tags = page.getByRole("banner").getByRole("paragraph");
      await expect(tags, id).toHaveText(examTags(lesson));
      for (const [index, { figure }] of frames.entries()) {
        await button(page, `${frames.length}コマのうち${index + 1}コマ目`).click();
        const where = `${id}の${index + 1}コマ目`;
        const main = page.getByRole("main");
        if (figure === "movable") {
          await expect(main.getByText("試すこと"), where).toBeVisible();
          const result = main.getByRole("status");
          await expect(result, where).toHaveText(/。$/);
          await expect(main.getByText("この図を動かせませんでした"), where).toBeHidden();
          const controls = main.locator("button:visible:not([disabled]):not([aria-disabled=true])");
          const small = await controls.evaluateAll((elements) =>
            elements
              .filter((element) => {
                const { width, height } = element.getBoundingClientRect();
                return Math.min(width, height) < 43.5;
              })
              .map((element) => element.textContent),
          );
          expect(small, where).toEqual([]);
          await controls.first().click();
          await expect(result, where).toHaveText(/。$/);
        }
        expect(await overflow(page), where).toBeLessThanOrEqual(0);
      }
      await button(page, "まとめを見る").click();
      const summary = page.getByRole("main", { name: "まとめ" });
      // 分野名と同じ名前の用語があるので、分野のカードの中だけを見る。
      const field = summary.locator("section", { hasText: "過去問道場で解くときの分野" });
      await expect(field.getByRole("paragraph"), id).toHaveText(lesson.field);
      await expect(tags, `${id}のまとめ`).toHaveText(examTags(lesson));
      expect(await overflow(page), `${id}のまとめ`).toBeLessThanOrEqual(0);
    }
    expect(problems).toEqual([]);
  });
}
