CREATE TABLE reservations (
  id TEXT PRIMARY KEY,
  token TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'new',
  date TEXT NOT NULL,
  tariff TEXT NOT NULL CHECK (tariff IN ('hourly', 'day')),
  hours INTEGER NOT NULL DEFAULT 0,
  adults INTEGER NOT NULL,
  kids INTEGER NOT NULL DEFAULT 0,
  total_price INTEGER NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  lang TEXT NOT NULL DEFAULT 'ro',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_reservations_date ON reservations(date);