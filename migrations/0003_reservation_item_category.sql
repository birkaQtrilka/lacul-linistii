ALTER TABLE reservation_items
ADD COLUMN category TEXT NOT NULL DEFAULT 'food' CHECK (category IN ('food', 'drink'));
