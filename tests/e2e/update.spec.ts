import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { extname } from "node:path";
import { type BrowserContext, expect, type Page } from "@playwright/test";
import {
  test as base,
  button,
  card,
  comeBack,
  dot,
  replaceSync,
  tab,
  waitForOfflineReady,
} from "./support";

/*
 * 公開し直した後に、端末の控えが新しい版に替わることを確かめる。
 * 組み立てたファイルを配るサーバーを検査ごとに立て、途中で新しい版に切り替える。
 */

const FILES = ".cloudflare/output/v1/workers/default/assets";
const TYPES: Record<string, string> = {
  ".css": "text/css",
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json",
};
const OLD = "前の版";
const NEW = "michinode";

/** 前の版は、題と、控えの中の `index.html` の印だけを変えて作る。 */
function makeOld(path: string, text: string): string {
  if (path === "/index.html") return text.replace(/<title>.*?<\/title>/, `<title>${OLD}</title>`);
  if (path === "/sw.js") return text.replace(/(index\.html",revision:")\w+/, "$1old");
  return text;
}

type Site = {
  open: (path?: string) => Promise<Page>;
  /** 新しい版を公開する。 */
  publish: () => void;
};

const test = base.extend<{ site: Site }>({
  site: async ({ context }, use) => {
    let isOld = true;
    const server = createServer(async (request, response) => {
      const send = (type: string, body: string | Buffer) =>
        response.writeHead(200, { "Content-Type": type, "Cache-Control": "no-cache" }).end(body);
      const { pathname } = new URL(request.url ?? "/", "http://localhost");
      if (pathname.startsWith("/api/")) return send("application/json", '{"status":"signed-in"}');
      const path = extname(pathname) ? pathname : "/index.html";
      const body = await readFile(`${FILES}${path}`);
      const isText = path === "/index.html" || path === "/sw.js";
      return send(TYPES[extname(path)] ?? "", isText && isOld ? makeOld(path, `${body}`) : body);
    });
    await new Promise<void>((resolve) => server.listen(0, resolve));
    const { port } = server.address() as AddressInfo;

    const open = async (path = "/") => {
      const page = await context.newPage();
      await replaceSync(page, () => null);
      await page.goto(`http://localhost:${port}${path}`);
      return page;
    };
    await use({
      open,
      publish: () => {
        isOld = false;
      },
    });
    await closeAll(context);
    server.closeAllConnections();
    server.close();
  },
});

/** 初めて開き、前の版の控えを作る。 */
async function openFirst(site: Site) {
  const page = await site.open();
  await waitForOfflineReady(page);
  await expect(page).toHaveTitle(OLD);
  return page;
}

const closeAll = (context: BrowserContext) =>
  Promise.all(context.pages().map((page) => page.close()));

/** 前面に戻り、新しい版を受け取って、替わるのを待つ状態にする。 */
async function receiveNew(page: Page) {
  await comeBack(page);
  await expect
    .poll(() =>
      page.evaluate(async () => !!(await navigator.serviceWorker.getRegistration())?.waiting),
    )
    .toBe(true);
}

test("初めて開いて、そのまま使い続けても、新しい版に替わる", async ({ site }) => {
  const page = await openFirst(site);
  site.publish();
  await comeBack(page);
  await expect(page).toHaveTitle(NEW);
});

test.describe("前の版の控えがあるとき", () => {
  test.beforeEach(async ({ site }) => {
    const page = await openFirst(site);
    await page.close();
  });

  test("公開した後に開くと、閉じなくても新しい版に替わる", async ({ site }) => {
    site.publish();
    const page = await site.open();
    await expect(page).toHaveTitle(NEW);
    await expect(card(page, "章ごとの進み具合")).toBeVisible();
  });

  test("開いたままでも、前面に戻ると新しい版に替わる", async ({ site }) => {
    const page = await site.open("/toc");
    await expect(page).toHaveTitle(OLD);
    site.publish();
    await comeBack(page);
    await expect(page).toHaveTitle(NEW);
    await expect(tab(page, "目次")).toHaveAttribute("aria-current", "page");
  });

  test("話を読んでいる間は替わらず、閉じると替わる", async ({ site }) => {
    const page = await site.open("/lessons/bit");
    await expect(dot(page, 1)).toHaveAttribute("aria-current", "step");
    site.publish();
    await receiveNew(page);
    await button(page, "つぎへ").click();
    await comeBack(page);
    // 替わるときは、受け取ってすぐに替わる。替わらないことを、少し待って確かめる。
    await page.waitForTimeout(1000);
    await expect(page).toHaveTitle(OLD);
    await expect(dot(page, 2)).toHaveAttribute("aria-current", "step");

    await button(page, "閉じる").click();
    await expect(page).toHaveTitle(NEW);
    await page.getByRole("link", { name: "続きから" }).click();
    await expect(dot(page, 2)).toHaveAttribute("aria-current", "step");
  });

  test("別のタブで話を読んでいる間も、替わらない", async ({ site }) => {
    const reading = await site.open("/lessons/bit");
    await expect(dot(reading, 1)).toHaveAttribute("aria-current", "step");
    const other = await site.open();
    site.publish();
    await receiveNew(other);
    await other.waitForTimeout(1000);
    await expect(other).toHaveTitle(OLD);
    await expect(reading).toHaveTitle(OLD);

    await button(reading, "閉じる").click();
    await expect(reading).toHaveTitle(NEW);
    await expect(other).toHaveTitle(NEW);
  });

  test("言葉を探している間は替わらず、入力を消すと替わる", async ({ site }) => {
    const page = await site.open("/words");
    const search = page.getByRole("searchbox");
    await search.fill("ビット");
    site.publish();
    await receiveNew(page);
    await page.waitForTimeout(1000);
    await expect(page).toHaveTitle(OLD);
    await expect(search).toHaveValue("ビット");

    await search.fill("");
    await expect(page).toHaveTitle(NEW);
  });
});
