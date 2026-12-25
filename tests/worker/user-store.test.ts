import { env } from "cloudflare:workers";
import { expect, it } from "vitest";
import { createD1UserStore } from "../../src/worker/db/user-store";
import { describeUserStoreContract } from "../support/user-store-contract";

describeUserStoreContract("D1", () => createD1UserStore(env.DB));

it("同時に登録しても、使わない利用者の行を残さない", async () => {
  const store = createD1UserStore(env.DB);
  const alice = { provider: "test", subject: "alice" };
  await Promise.all(
    ["user-1", "user-2", "user-3"].map((id) => store.findOrCreate(alice, { id, createdAt: 1 })),
  );
  const row = await env.DB.prepare("SELECT count(*) AS n FROM users").first<{ n: number }>();
  expect(row?.n).toBe(1);
});

it("利用者のデータを持つ表は、利用者を消すと一緒に消える", async () => {
  const { results: tables } = await env.DB.prepare(
    `SELECT name FROM sqlite_schema
     WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%'
       AND name NOT IN ('users', 'd1_migrations')`,
  ).all<{ name: string }>();
  expect(tables.length).toBeGreaterThan(0);

  for (const { name } of tables) {
    const { results: keys } = await env.DB.prepare(
      `SELECT "table", "from", "to", on_delete FROM pragma_foreign_key_list(?)`,
    )
      .bind(name)
      .all();
    expect(keys, name).toContainEqual({
      table: "users",
      from: "user_id",
      to: "id",
      on_delete: "CASCADE",
    });
  }
});
