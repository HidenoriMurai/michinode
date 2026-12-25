-- 利用者。sync_seq は、その利用者の記録を書くたびに1ずつ増える同期番号。
CREATE TABLE users (
  id TEXT NOT NULL PRIMARY KEY,
  created_at BIGINT NOT NULL,
  sync_seq BIGINT NOT NULL DEFAULT 0
);

-- ログイン方法ごとの相手のIDと、利用者の結び付き。
CREATE TABLE identities (
  provider TEXT NOT NULL,
  subject TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  PRIMARY KEY (provider, subject)
);

CREATE INDEX identities_user_id ON identities (user_id);
