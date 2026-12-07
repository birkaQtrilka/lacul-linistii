import { pricing } from '../config/pricing';
import { calculatePrice, type Tariff } from './price';
import { isLang, defaultLang, type Lang } from '../i18n/ui';
import { pickText, type MenuCategory, type MenuItemRow } from './menu';

export interface MenuSelection { id: string; quantity: number }
export interface ReservationMenuItem {
  menuItemId: string | null;
  category: MenuCategory;
  name: string;
  unitPrice: number;
  quantity: number;
}
export interface ReservationInput {
  date: string; tariff: Tariff; hours: number; people: number;
  menuItems: MenuSelection[]; name: string; email: string; phone: string; notes: string; lang: Lang;
}
export interface ReservationRow extends Omit<ReservationInput, 'menuItems'> {
  id: string; token: string; status: string; total_price: number; created_at: string; updated_at: string;
  menuItems: ReservationMenuItem[];
}

type ErrorCode = 'generic' | 'date' | 'contact' | 'guests' | 'menu';
type Parsed = { ok: true; value: ReservationInput } | { ok: false; error: ErrorCode };
type SaveResult<T> = { ok: true; value: T } | { ok: false; error: 'menu' };

const int = (x: unknown) => Number.parseInt(String(x), 10);
const str = (x: unknown, max: number) => String(x ?? '').trim().slice(0, max);

function parseMenuSelections(raw: unknown): MenuSelection[] | null {
  if (!Array.isArray(raw) || raw.length > 50) return null;
  const seen = new Set<string>();
  const selections: MenuSelection[] = [];
  for (const entry of raw) {
    const id = typeof entry?.id === 'string' ? entry.id.trim() : '';
    const quantity = Number(entry?.quantity);
    if (!id || id.length > 64 || !Number.isInteger(quantity) || quantity < 0 || quantity > 99 || seen.has(id)) return null;
    seen.add(id);
    if (quantity > 0) selections.push({ id, quantity });
  }
  return selections;
}

export function parseInput(raw: any): Parsed {
  const tariff = raw?.tariff === 'day' ? 'day' : raw?.tariff === 'hourly' ? 'hourly' : null;
  if (!tariff) return { ok: false, error: 'generic' };

  const date = str(raw.date, 10);
  const today = new Date().toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < today) return { ok: false, error: 'date' };

  const hours = tariff === 'day' ? 0 : int(raw.hours);
  if (tariff === 'hourly' && !(hours >= pricing.minHours && hours <= pricing.maxHours)) return { ok: false, error: 'generic' };

  const people = int(raw.people);
  if (!(people >= 1) || people > pricing.maxGuests) return { ok: false, error: 'guests' };

  const menuItems = parseMenuSelections(raw.menuItems === undefined ? [] : raw.menuItems);
  if (!menuItems) return { ok: false, error: 'menu' };

  const name = str(raw.name, 100);
  const email = str(raw.email, 200);
  const phone = str(raw.phone, 40);
  if (name.length < 2 || phone.length < 6 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: 'contact' };

  return {
    ok: true,
    value: {
      date, tariff, hours, people, menuItems, name, email, phone, notes: str(raw.notes, 1000),
      lang: isLang(raw.lang) ? raw.lang : defaultLang,
    },
  };
}

interface ReservationItemRow {
  menu_item_id: string | null;
  category: MenuCategory;
  item_name: string;
  unit_price: number;
  quantity: number;
  menu_item_available?: number | null;
}

async function resolveMenuSelections(db: D1Database, selections: MenuSelection[], lang: Lang) {
  if (selections.length === 0) return [];
  const placeholders = selections.map(() => '?').join(', ');
  const { results = [] } = await db
    .prepare(`SELECT id, category, price, name, available FROM menu_items WHERE id IN (${placeholders})`)
    .bind(...selections.map((item) => item.id))
    .all<Pick<MenuItemRow, 'id' | 'category' | 'price' | 'name' | 'available'>>();
  const rows = new Map(results.map((row) => [row.id, row]));
  if (selections.some((item) => !rows.has(item.id) || rows.get(item.id)!.available !== 1)) return null;
  return selections.map((item) => {
    const row = rows.get(item.id)!;
    return {
      menuItemId: row.id,
      category: row.category,
      name: pickText(row.name, lang),
      unitPrice: row.price,
      quantity: item.quantity,
    };
  });
}

function insertReservationItem(db: D1Database, reservationId: string, item: ReservationMenuItem) {
  return db
    .prepare(`INSERT INTO reservation_items (id, reservation_id, menu_item_id, item_name, unit_price, quantity, category)
              VALUES (?, ?, ?, ?, ?, ?, ?)`)
    .bind(crypto.randomUUID(), reservationId, item.menuItemId, item.name, item.unitPrice, item.quantity, item.category);
}

function makeToken() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function createReservation(db: D1Database, v: ReservationInput): Promise<SaveResult<ReservationRow>> {
  const id = crypto.randomUUID();
  const token = makeToken();
  const items = await resolveMenuSelections(db, v.menuItems, v.lang);
  if (!items) return { ok: false, error: 'menu' };
  const total = calculatePrice(v, items);
  const reservationStatement = db
    .prepare(`INSERT INTO reservations (id, token, date, tariff, hours, adults, kids, total_price, name, email, phone, notes, lang)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .bind(id, token, v.date, v.tariff, v.hours, v.people, 0, total, v.name, v.email, v.phone, v.notes, v.lang);
  await db.batch([reservationStatement, ...items.map((item) => insertReservationItem(db, id, item))]);
  return { ok: true, value: (await getReservation(db, token))! };
}

export async function getReservation(db: D1Database, token: string) {
  if (!/^[a-f0-9]{48}$/.test(token)) return null;
  // Keep the existing adult/child columns compatible while exposing one guest count.
  const reservation = await db.prepare('SELECT *, adults + kids AS people FROM reservations WHERE token = ?').bind(token).first<Omit<ReservationRow, 'menuItems'>>();
  if (!reservation) return null;
  const { results = [] } = await db
    .prepare('SELECT menu_item_id, category, item_name, unit_price, quantity FROM reservation_items WHERE reservation_id = ? ORDER BY category, item_name')
    .bind(reservation.id)
    .all<ReservationItemRow>();
  return {
    ...reservation,
    menuItems: results.map((item) => ({
      menuItemId: item.menu_item_id,
      category: item.category,
      name: item.item_name,
      unitPrice: item.unit_price,
      quantity: item.quantity,
    })),
  } satisfies ReservationRow;
}

export async function updateReservation(db: D1Database, token: string, v: ReservationInput): Promise<SaveResult<ReservationRow | null>> {
  const items = await resolveMenuSelections(db, v.menuItems, v.lang);
  if (!items) return { ok: false, error: 'menu' };
  const { results: previousItems = [] } = await db
    .prepare(`SELECT ri.menu_item_id, ri.category, ri.item_name, ri.unit_price, ri.quantity, menu.available AS menu_item_available
              FROM reservation_items ri
              LEFT JOIN menu_items menu ON menu.id = ri.menu_item_id
              WHERE ri.reservation_id = (SELECT id FROM reservations WHERE token = ?)`)
    .bind(token)
    .all<ReservationItemRow>();
  const unavailableItems = previousItems
    .filter((item) => item.menu_item_available !== 1)
    .map((item) => ({
      menuItemId: item.menu_item_id,
      category: item.category,
      name: item.item_name,
      unitPrice: item.unit_price,
      quantity: item.quantity,
    }));
  const total = calculatePrice(v, items.concat(unavailableItems));
  const reservationId = await db.prepare('SELECT id FROM reservations WHERE token = ?').bind(token).first<{ id: string }>();
  if (!reservationId) return { ok: true, value: null };
  const updateStatement = db
    .prepare(`UPDATE reservations SET date=?, tariff=?, hours=?, adults=?, kids=?, total_price=?, name=?, email=?, phone=?, notes=?, lang=?, updated_at=datetime('now')
              WHERE token = ?`)
    .bind(v.date, v.tariff, v.hours, v.people, 0, total, v.name, v.email, v.phone, v.notes, v.lang, token);
  const deleteItemsStatement = db.prepare('DELETE FROM reservation_items WHERE reservation_id = ?').bind(reservationId.id);
  await db.batch([
    updateStatement,
    deleteItemsStatement,
    ...items.concat(unavailableItems).map((item) => insertReservationItem(db, reservationId.id, item)),
  ]);
  return { ok: true, value: await getReservation(db, token) };
}