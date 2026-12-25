import { type BrowserContext, expect, type Page } from "@playwright/test";
import { button, card, dot, readThrough, signIn, test } from "./support";

/*
 * 2つの画面を、2台の端末に見立てる。
 * どちらも同じ利用者で、サーバーの記録も1つなので、1つの組み合わせだけで、順番に確かめる。
 */
test.use({ syncs: true });

const saved = (page: Page) => page.getByText("保存済み", { exact: true });

/** 記録の画面を開き、サーバーとそろうまで待つ。 */
async function openRecords(page: Page) {
  const synced = page.waitForResponse("**/api/sync");
  await page.goto("/records");
  expect((await synced).status()).toBe(200);
  await expect(saved(page)).toBeVisible();
}

async function openDevice(context: BrowserContext) {
  const page = await context.newPage();
  await signIn(page);
  return page;
}

test("読んだ話が別の端末に届き、消すと、つながっていなかった端末でも復活しない", async ({
  browser,
}, { project }) => {
  test.skip(!project.name.startsWith("PC"), "同じ利用者の記録を使うので、1つの組み合わせで足りる");
  const contexts = await Promise.all([browser.newContext(), browser.newContext()]);
  const [phone, pc] = await Promise.all(contexts.map(openDevice));
  if (!phone || !pc) throw new Error("画面を開けませんでした");

  // 前の検査の記録が残っていたら、消してから始める。
  await openRecords(pc);
  if (await button(pc, "記録を消す").isVisible()) {
    await button(pc, "記録を消す").click();
    await button(pc, "消す").click();
    await openRecords(pc);
  }

  await test.step("読んだ話とモヤモヤが届く", async () => {
    await readThrough(phone, "bit");
    await button(phone, "まだモヤモヤする").click();
    await openRecords(phone);
    await openRecords(pc);
    await expect(card(pc, "最近読んだ話")).toContainText("なぜ0と1だけで動くのか");
    await pc.goto("/");
    await expect(card(pc, "モヤモヤする話")).toContainText("なぜ0と1だけで動くのか");
  });

  await test.step("通信がない間の記録は、つながると届く", async () => {
    await phone.goto("/lessons/hex");
    await phone.context().setOffline(true);
    await phone
      .getByRole("navigation", { name: "この話のコマ" })
      .getByRole("button")
      .last()
      .click();
    await button(phone, "まとめを見る").click();
    const sent = phone.waitForResponse("**/api/sync");
    await phone.context().setOffline(false);
    expect((await sent).status()).toBe(200);
    await openRecords(pc);
    await expect(card(pc, "最近読んだ話")).toContainText("16進数は、人間のための略記");
  });

  await test.step("読んでいる途中に届いても、コマは動かない", async () => {
    await pc.goto("/lessons/logic");
    await expect(dot(pc, 1)).toHaveAttribute("aria-current", "step");
    await phone.goto("/lessons/logic");
    await dot(phone, 4).click();
    await openRecords(phone);

    const received = pc.waitForResponse("**/api/sync");
    await pc.evaluate(() => window.dispatchEvent(new Event("online")));
    expect(await (await received).text()).toContain("logic");
    await expect(dot(pc, 1)).toHaveAttribute("aria-current", "step");
    await button(pc, "閉じる").click();
    await expect(pc.getByRole("link", { name: "続きから" })).toContainText(
      "スイッチを組み合わせると、判断ができる",
    );
  });

  await test.step("消した記録は、復活しない", async () => {
    await openRecords(pc);
    await phone.goto("/lessons/neg");
    await phone.context().setOffline(true);
    await button(phone, "つぎへ").click();
    await button(pc, "記録を消す").click();
    const cleared = pc.waitForResponse("**/api/sync");
    await button(pc, "消す").click();
    expect((await cleared).status()).toBe(200);

    const sent = phone.waitForResponse("**/api/sync");
    await phone.context().setOffline(false);
    expect((await sent).status()).toBe(200);
    await openRecords(phone);
    await expect(card(phone, "最近読んだ話")).toBeHidden();
    await expect(button(phone, "記録を消す")).toBeHidden();
    await openRecords(pc);
    await expect(button(pc, "記録を消す")).toBeHidden();
  });

  await Promise.all(contexts.map((context) => context.close()));
});
