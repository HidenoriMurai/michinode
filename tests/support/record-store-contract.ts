import { describe, expect, it } from "vitest";
import type { RecordStore } from "../../src/api/ports";
import type { StudyRecord, SyncRequest } from "../../src/core/records";

const moya = (item: string, value: boolean, at: number): StudyRecord => ({
  kind: "moya",
  item,
  value,
  at,
});
const read = (item: string, at: number): StudyRecord => ({ kind: "read", item, value: null, at });
const last = (lesson: string, frame: number, at: number): StudyRecord => ({
  kind: "last",
  item: "last",
  value: { lesson, frame },
  at,
});

/**
 * 記録の保存先が守る約束。保存先を替えたときも、同じ検査を通す。
 * `create` は、空の保存先と、そこに登録した利用者2人を返す。
 */
export function describeRecordStoreContract(
  name: string,
  create: () => Promise<{ store: RecordStore; alice: string; bob: string }>,
): void {
  describe(`記録の保存先の約束：${name}`, () => {
    async function setUp() {
      const { store, alice, bob } = await create();
      const send = (request: Partial<SyncRequest>, user = alice) =>
        store.sync(user, { since: 0, records: [], resetAt: 0, ...request });
      return { send, bob };
    }

    it("書いた記録を、種類ごとの形のまま返す", async () => {
      const { send } = await setUp();
      const records: StudyRecord[] = [
        read("bit", 10),
        { kind: "position", item: "hex", value: 3, at: 11 },
        last("hex", 3, 11),
        moya("neg", true, 12),
      ];
      await send({ records });
      const { records: saved } = await send({});
      expect(saved).toHaveLength(4);
      expect(saved).toEqual(expect.arrayContaining(records));
    });

    it("日時の新しいほうを残す。同じ日時なら、先にあったほうを残す", async () => {
      const { send } = await setUp();
      await send({ records: [moya("bit", true, 10)] });
      await send({ records: [moya("bit", false, 9)] });
      expect((await send({})).records).toEqual([moya("bit", true, 10)]);
      await send({ records: [moya("bit", false, 10)] });
      expect((await send({})).records).toEqual([moya("bit", true, 10)]);
      await send({ records: [moya("bit", false, 11)] });
      expect((await send({})).records).toEqual([moya("bit", false, 11)]);
    });

    it("使わなかった記録には、今の値を返す", async () => {
      const { send } = await setUp();
      const { seq } = await send({ records: [moya("bit", true, 10)] });
      const { records } = await send({ since: seq, records: [moya("bit", false, 9)] });
      expect(records).toEqual([moya("bit", true, 10)]);
    });

    it("前回の後に変わったものだけを返す", async () => {
      const { send } = await setUp();
      const { seq } = await send({ records: [read("bit", 10)] });
      await send({ records: [read("hex", 11)] });
      expect((await send({ since: seq })).records).toEqual([read("hex", 11)]);
    });

    it("送るものがなければ、同期番号を進めない", async () => {
      const { send } = await setUp();
      const { seq } = await send({ records: [read("bit", 10)] });
      expect((await send({ since: seq })).seq).toBe(seq);
      expect((await send({ since: seq, records: [read("hex", 11)] })).seq).toBe(seq + 1);
    });

    it("消した日時までの記録は、なくなり、後から届いても戻らない", async () => {
      const { send } = await setUp();
      await send({ records: [read("bit", 10), read("hex", 30)] });
      const { records, resetAt } = await send({ resetAt: 20 });
      expect(records).toEqual([read("hex", 30)]);
      expect(resetAt).toBe(20);

      await send({ records: [read("neg", 15), read("logic", 20), read("gate", 21)] });
      const { records: after } = await send({});
      expect(after).toHaveLength(2);
      expect(after).toEqual(expect.arrayContaining([read("hex", 30), read("gate", 21)]));
    });

    it("消した日時は、古いほうに戻らない", async () => {
      const { send } = await setUp();
      await send({ resetAt: 20 });
      expect((await send({ resetAt: 10 })).resetAt).toBe(20);
    });

    it("消すのと同時に送った、後の記録は残す", async () => {
      const { send } = await setUp();
      const { records } = await send({ resetAt: 20, records: [read("bit", 20), read("hex", 21)] });
      expect(records).toEqual([read("hex", 21)]);
    });

    it("1回に同じ項目が2つあれば、新しいほうを残す", async () => {
      const { send } = await setUp();
      const records = [moya("bit", true, 12), moya("bit", false, 11)];
      expect((await send({ records })).records).toEqual([moya("bit", true, 12)]);
    });

    it("同時に送られても、新しいほうが残り、番号が重ならない", async () => {
      const { send } = await setUp();
      const answers = await Promise.all(
        [13, 11, 14, 12].map((at) => send({ records: [moya("bit", at % 2 === 0, at)] })),
      );
      expect(new Set(answers.map(({ seq }) => seq)).size).toBe(4);
      expect((await send({})).records).toEqual([moya("bit", true, 14)]);
    });

    it("ほかの利用者の記録は、見えず、消えない", async () => {
      const { send, bob } = await setUp();
      await send({ records: [read("bit", 10)] });
      expect(await send({}, bob)).toEqual({ seq: 0, resetAt: 0, records: [] });
      await send({ resetAt: 99 }, bob);
      expect((await send({})).records).toEqual([read("bit", 10)]);
    });
  });
}
