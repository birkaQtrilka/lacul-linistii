CREATE TABLE menu_items (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN ('food', 'drink')),
  price INTEGER NOT NULL CHECK (price >= 0),
  image_url TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '{}',
  ingredients TEXT NOT NULL DEFAULT '{}',
  available INTEGER NOT NULL DEFAULT 1 CHECK (available IN (0, 1)),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_menu_items_category ON menu_items(category, available, sort_order);

CREATE TABLE reservation_items (
  id TEXT PRIMARY KEY,
  reservation_id TEXT NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
  menu_item_id TEXT REFERENCES menu_items(id) ON DELETE SET NULL,
  item_name TEXT NOT NULL,
  unit_price INTEGER NOT NULL CHECK (unit_price >= 0),
  quantity INTEGER NOT NULL CHECK (quantity > 0)
);

CREATE INDEX idx_reservation_items_reservation ON reservation_items(reservation_id);