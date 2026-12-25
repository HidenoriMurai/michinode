import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApi } from "../../src/api/app";
import { createRecordBook } from "../../src/app/records/book";
import { FIRST_STATE, type RecordDatabase, type SavedBook } from "../../src/app/records/database";
import { startFrame, studyOf } from "../../src/core/records";
import { createMemoryRecordStore } from "../support/memory-record-store";
import { createMemoryUserStore } from "../support/memory-user-store";

/* 端末の記録と、本物のAPIをつないで確かめる。データベースと時刻だけを、検査用に替える。 */

const MINUTE = 60 * 1000;
const START = Date.UTC(2027, 0, 1);

function createApp(now = () => Date.now()) {
  return createApi({
    authenticate: async () => ({ provider: "test", subject: "one" }),
    users: createMemoryUserStore(),
    records: createMemoryRecordStore(),
    now,
    createId: () => "user-1",
  });
}

function createMemoryDatabase(): RecordDatabase & { saved: SavedBook; broken: boolean } {
  return {
    saved: { records: new Map(), state: FIRST_STATE },
    broken: false,
    async load() {
      if (this.broken) throw new Error("保存できない端末");
      return this.saved;
    },
    async save(_, after) {
      if (this.broken) throw new Error("保存できない端末");
      this.saved = { records: after.records, state: after.state };
    },
  };
}

let app: ReturnType<typeof createApp>;
let network: { online: boolean; failing: boolean; calls: number };

beforeEach(() => {
  vi.useFakeTimers({ now: START, toFake: ["Date", "setTimeout", "clearTimeout"] });
  app = createApp();
  network = { online: true, failing: false, calls: 0 };
  vi.stubGlobal("navigator", {
    get onLine() {
      return network.online;
    },
  });
  vi.stubGlobal("fetch", async (path: string, init: RequestInit) => {
    network.calls += 1;
    if (network.failing) return new Response(null, { status: 503 });
    return app.request(path, init);
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

async function openDevice(database = createMemoryDatabase()) {
  const book = createRecordBook(database);
  await book.load();
  book.setSignedIn(true);
  await book.sync();
  return {
    book,
    database,
    read: (lesson: string) => book.write([{ kind: "read", item: lesson, value: null }]),
    moya: (lesson: string, value: boolean) => book.write([{ kind: "moya", item: lesson, value }]),
    keys: () => [...book.get().records.keys()].sort(),
    value: (key: string) => book.get().records.get(key)?.value,
  };
}

const wait = (time: number) => vi.setSystemTime(Date.now() + time);

describe("端末への保存", () => {
  it("操作はすぐに残り、送り終えると「保存済み」になる", async () => {
    const device = await openDevice();
    device.read("bit");
    expect(device.keys()).toEqual(["read:bit"]);
    expect(device.book.hasUnsent()).toBe(true);
    await device.book.sync();
    expect(device.book.hasUnsent()).toBe(false);
    expect([...device.database.saved.records.keys()]).toEqual(["read:bit"]);
  });

  it("操作から少し待つと、自動で送る。続けて操作したら、まとめて1回にする", async () => {
    const device = await openDevice();
    const before = network.calls;
    device.read("bit");
    await vi.advanceTimersByTimeAsync(1000);
    device.read("hex");
    await vi.advanceTimersByTimeAsync(4000);
    expect(network.calls).toBe(before + 1);
    expect(device.book.hasUnsent()).toBe(false);
  });

  it("開き直しても残っている", async () => {
    const device = await openDevice();
    network.online = false;
    device.read("bit");
    await vi.advanceTimersByTimeAsync(0);
    const again = await openDevice(device.database);
    expect(again.keys()).toEqual(["read:bit"]);
    expect(again.book.hasUnsent()).toBe(true);
  });

  it("端末に保存できなくても、開いている間は使え、サーバーにも届く", async () => {
    const database = createMemoryDatabase();
    database.broken = true;
    const device = await openDevice(database);
    expect(device.book.get().failed).toBe(true);
    device.read("bit");
    await device.book.sync();
    expect((await openDevice()).keys()).toEqual(["read:bit"]);
  });
});

describe("2台の端末", () => {
  it("片方の記録が、もう片方に届く", async () => {
    const [phone, pc] = [await openDevice(), await openDevice()];
    phone.read("bit");
    phone.moya("bit", true);
    await phone.book.sync();
    await pc.book.sync();
    expect(pc.keys()).toEqual(["moya:bit", "read:bit"]);
  });

  it("同じ項目を変えたら、後から変えたほうが、送る順番に関係なく残る", async () => {
    const [phone, pc] = [await openDevice(), await openDevice()];
    phone.moya("bit", true);
    wait(MINUTE);
    pc.moya("bit", false);
    await pc.book.sync();
    await phone.book.sync();
    await pc.book.sync();
    expect([phone.value("moya:bit"), pc.value("moya:bit")]).toEqual([false, false]);
  });

  it("通信がない間の記録は、つながった後に届く", async () => {
    const [phone, pc] = [await openDevice(), await openDevice()];
    network.online = false;
    phone.read("bit");
    await phone.book.sync();
    expect(phone.book.hasUnsent()).toBe(true);
    network.online = true;
    await phone.book.sync();
    await pc.book.sync();
    expect(pc.keys()).toEqual(["read:bit"]);
  });

  it("記録を消すと、通信がなかった端末の古い記録でも、復活しない", async () => {
    const [phone, pc] = [await openDevice(), await openDevice()];
    network.online = false;
    phone.read("bit");
    network.online = true;
    wait(MINUTE);
    pc.read("hex");
    pc.book.clear();
    await pc.book.sync();
    await phone.book.sync();
    await pc.book.sync();
    expect([phone.keys(), pc.keys()]).toEqual([[], []]);
  });

  it("消した後に読んだ話は、残る", async () => {
    const [phone, pc] = [await openDevice(), await openDevice()];
    pc.read("hex");
    pc.book.clear();
    wait(MINUTE);
    phone.read("bit");
    await pc.book.sync();
    await phone.book.sync();
    await pc.book.sync();
    expect([phone.keys(), pc.keys()]).toEqual([["read:bit"], ["read:bit"]]);
  });

  it("消したことを送れなくても、次に開いたときに伝える", async () => {
    const [phone, pc] = [await openDevice(), await openDevice()];
    phone.read("bit");
    await phone.book.sync();
    await pc.book.sync();
    network.online = false;
    pc.book.clear();
    await vi.advanceTimersByTimeAsync(0);
    network.online = true;
    await openDevice(pc.database);
    await phone.book.sync();
    expect(phone.keys()).toEqual([]);
  });
});

describe("うまくいかないとき", () => {
  it("サーバーが失敗しても記録は残り、次に送れる", async () => {
    const device = await openDevice();
    network.failing = true;
    device.read("bit");
    await device.book.sync();
    expect(device.book.hasUnsent()).toBe(true);
    network.failing = false;
    await device.book.sync();
    expect(device.book.hasUnsent()).toBe(false);
  });

  it("送っている間の操作も、失わない", async () => {
    const device = await openDevice();
    device.moya("bit", true);
    const sending = device.book.sync();
    device.moya("bit", false);
    await sending;
    expect(device.value("moya:bit")).toBe(false);
    expect(device.book.hasUnsent()).toBe(true);
    await device.book.sync();
    expect((await openDevice()).value("moya:bit")).toBe(false);
  });

  it("送っている間に消した記録は、古い返事が届いても戻らない", async () => {
    const other = await openDevice();
    other.read("hex");
    await other.book.sync();
    const device = await openDevice();
    other.read("neg");
    await other.book.sync();

    device.read("bit");
    const syncing = device.book.sync();
    wait(MINUTE);
    device.book.clear();
    await syncing;
    expect(device.keys()).toEqual([]);
    expect([...device.database.saved.records.keys()]).toEqual([]);

    await device.book.sync();
    await other.book.sync();
    expect(other.keys()).toEqual([]);
  });

  describe("時計が1時間進んだ端末で、最初の同期の前に記録を消したとき", () => {
    const openAhead = async () => {
      app = createApp(() => Date.now() - 60 * MINUTE);
      network.online = false;
      const device = await openDevice();
      device.read("bit");
      wait(MINUTE);
      device.book.clear();
      wait(MINUTE);
      return device;
    };

    it("つながった後に読んだ話が残る", async () => {
      const device = await openAhead();
      network.online = true;
      await device.book.sync();
      wait(MINUTE);
      device.read("hex");
      await device.book.sync();
      expect(device.keys()).toEqual(["read:hex"]);
      expect((await openDevice()).keys()).toEqual(["read:hex"]);
    });

    it("つながる前に読んだ話が残る", async () => {
      const device = await openAhead();
      device.read("hex");
      network.online = true;
      await device.book.sync();
      expect(device.keys()).toEqual(["read:hex"]);
      expect(device.book.hasUnsent()).toBe(false);
      expect((await openDevice()).keys()).toEqual(["read:hex"]);
    });
  });

  it("時計が1時間進んだ端末で、読み終えた話を読み返しても、続きのコマが変わらない", async () => {
    app = createApp(() => Date.now() - 60 * MINUTE);
    network.online = false;
    const device = await openDevice();
    device.read("bit");
    wait(MINUTE);
    device.book.write([{ kind: "position", item: "bit", value: 2 }]);
    network.online = true;
    await device.book.sync();
    const study = studyOf(device.book.get().records, () => true);
    expect(startFrame(study, { id: "bit", frames: [1, 2, 3, 4] })).toBe(2);
  });

  it("時計が1時間遅れた端末でも、サーバーの時刻に合わせて日時を付ける", async () => {
    const HOUR = 60 * MINUTE;
    app = createApp(() => Date.now() + HOUR);
    const late = await openDevice();
    late.read("bit");
    expect(late.book.get().records.get("read:bit")?.at).toBe(Date.now() + HOUR);
  });

  it("サーバーの記録が古い状態に戻っていたら、端末の記録を送り直す", async () => {
    const device = await openDevice();
    device.read("bit");
    await device.book.sync();
    device.read("hex");
    await device.book.sync();
    app = createApp();
    await device.book.sync();
    await device.book.sync();
    expect((await openDevice()).keys()).toEqual(["read:bit", "read:hex"]);
  });

  it("サーバーが記録を消す前の状態に戻っても、消した記録は復活しない", async () => {
    const restored = app;
    const other = await openDevice();
    other.read("bit");
    await other.book.sync();

    app = createApp();
    const device = await openDevice();
    device.read("bit");
    await device.book.sync();
    wait(MINUTE);
    device.book.clear();
    await device.book.sync();

    app = restored;
    await device.book.sync();
    await device.book.sync();
    expect(device.keys()).toEqual([]);
    expect((await openDevice()).keys()).toEqual([]);
  });

  it("ログインしていなければ、送らない", async () => {
    const device = await openDevice();
    device.book.setSignedIn(false);
    const before = network.calls;
    device.read("bit");
    await device.book.sync();
    expect(network.calls).toBe(before);
    expect(device.book.hasUnsent()).toBe(true);
  });
});
