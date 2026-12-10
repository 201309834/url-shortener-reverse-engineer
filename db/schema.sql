CREATE TABLE IF NOT EXISTS urls (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  short_code TEXT UNIQUE NOT NULL,
  original_url TEXT NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT
);

CREATE TABLE IF NOT EXISTS clicks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  short_code TEXT NOT NULL,
  clicked_at TEXT NOT NULL,
  user_agent TEXT,
  ip_hash TEXT
);

-- Indexes make lookups fast. Without them, SQLite reads every row
-- to find clicks for one link, which gets slow as clicks grow.
CREATE INDEX IF NOT EXISTS idx_clicks_short_code ON clicks (short_code);
CREATE INDEX IF NOT EXISTS idx_clicks_clicked_at ON clicks (clicked_at);
