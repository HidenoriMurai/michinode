-- 学習の記録。利用者、種類、項目の組で1行。value は JSON。
CREATE TABLE records (
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  item TEXT NOT NULL,
  value TEXT NOT NULL,
  changed_at BIGINT NOT NULL,
  seq BIGINT NOT NULL,
  PRIMARY KEY (user_id, kind, item)
);

CREATE INDEX records_user_id_seq ON records (user_id, seq);

-- 記録を消した印。これより前の記録は、後から届いても受け取らない。
CREATE TABLE resets (
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  scope TEXT NOT NULL,
  reset_at BIGINT NOT NULL,
  seq BIGINT NOT NULL,
  PRIMARY KEY (user_id, scope)
);
