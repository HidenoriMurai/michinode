import { env } from "cloudflare:workers";
import { expect, it } from "vitest";
import { createD1RecordStore } from "../../src/worker/db/record-store";
import { createD1UserStore } from "../../src/worker/db/user-store";
import { describeRecordStoreContract } from "../support/record-store-contract";

const addUser = (subject: string) =>
  createD1UserStore(env.DB).findOrCreate(
    { provider: "test", subject },
    { id: `user-${subject}`, createdAt: 1 },
  );

describeRecordStoreContract("D1", async () => ({
  store: createD1RecordStore(env.DB),
  alice: await addUser("alice"),
  bob: await addUser("bob"),
}));

it("いない利用者の記録は、書かずに失敗する", async () => {
  const store = createD1RecordStore(env.DB);
  const records = [{ kind: "read", item: "bit", value: null, at: 1 } as const];
  await expect(store.sync("nobody", { since: 0, records, resetAt: 0 })).rejects.toThrow();
  const row = await env.DB.prepare("SELECT count(*) AS n FROM records").first<{ n: number }>();
  expect(row?.n).toBe(0);
});
