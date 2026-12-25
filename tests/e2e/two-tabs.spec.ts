import { type BrowserContext, expect } from "@playwright/test";
import type { SyncRequest, SyncResponse } from "../../src/core/records";
import {
  button,
  card,
  dot,
  readThrough,
  replaceSync,
  type SyncReply,
  signIn,
  test,
} from "./support";

/*
 * 同じブラウザで2つのタブを開くと、端末の保存先は1つになる。
 * 片方の保存が、もう片方の保存を消さないことを確かめる。
 */

const offline: SyncReply = () => null;
const answer = (records: SyncResponse["records"]): SyncResponse => ({
  seq: 1,
  resetAt: 0,
  now: Date.now(),
  records,
});

async function openTab(context: BrowserContext, reply: SyncReply) {
  const tab = await context.newPage();
  await replaceSync(tab, reply);
  await tab.goto("/");
  await expect(card(tab, "章ごとの進み具合")).toBeVisible();
  return tab;
}

test("片方のタブで記録を消した後に、もう片方で読んでも、消したことが伝わる", async ({
  page,
  context,
}) => {
  await signIn(page);
  await readThrough(page, "bit");
  // もう片方は、消す前から話を開いたままにしておく。
  const other = await openTab(context, offline);
  await other.goto("/lessons/hex");
  await expect(dot(other, 1)).toHaveAttribute("aria-current", "step");

  await page.goto("/records");
  await button(page, "記録を消す").click();
  await button(page, "消す").click();
  await expect(button(page, "記録を消す")).toBeHidden();
  await button(other, "つぎへ").click();
  await Promise.all([page.close(), other.close()]);

  const requests: SyncRequest[] = [];
  const reopened = await openTab(context, (request) => {
    requests.push(request);
    return answer([]);
  });
  await expect.poll(() => requests.length).toBeGreaterThan(0);
  expect(requests[0]?.resetAt).toBeGreaterThan(0);
  expect(requests[0]?.records.map(({ item }) => item).sort()).toEqual(["hex", "last"]);
  await expect(card(reopened, "最近読んだ話")).toBeHidden();
});

test("片方のタブに届いた古い記録で、もう片方のまだ送っていない記録を消さない", async ({
  page,
  context,
}) => {
  await signIn(page);
  let reply = offline;
  const other = await openTab(context, (request) => reply(request));
  await page.goto("/lessons/logic");
  await dot(page, 3).click();
  await expect(dot(page, 3)).toHaveAttribute("aria-current", "step");

  const old: SyncResponse["records"] = [
    { kind: "position", item: "logic", value: 0, at: 1 },
    { kind: "last", item: "last", value: { lesson: "logic", frame: 0 }, at: 1 },
  ];
  // サーバーは、送られた記録のほうが新しければ、それを返す。
  reply = ({ records }) => answer(records.length > 0 ? records : old);
  await other.evaluate(() => window.dispatchEvent(new Event("online")));
  await expect(other.getByRole("link", { name: "続きから" })).toBeVisible();
  await other.goto("/toc");
  await expect(other.getByRole("heading", { level: 1 })).toBeVisible();
  await Promise.all([page.close(), other.close()]);

  const reopened = await openTab(context, offline);
  await reopened.goto("/lessons/logic");
  await expect(dot(reopened, 3)).toHaveAttribute("aria-current", "step");
});
