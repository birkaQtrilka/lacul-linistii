import { pricing } from '../config/pricing';
import { calculatePrice, type Tariff } from './price';
import { isLang, defaultLang, type Lang } from '../i18n/ui';

export interface ReservationInput {
  date: string; tariff: Tariff; hours: number; people: number;
  name: string; email: string; phone: string; notes: string; lang: Lang;
}
export interface ReservationRow extends ReservationInput {
  id: string; token: string; status: string; total_price: number; created_at: string; updated_at: string;
}

type Parsed = { ok: true; value: ReservationInput } | { ok: false; error: 'generic' | 'date' | 'contact' | 'guests' };

const int = (x: unknown) => Number.parseInt(String(x), 10);
const str = (x: unknown, max: number) => String(x ?? '').trim().slice(0, max);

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

  const name = str(raw.name, 100);
  const email = str(raw.email, 200);
  const phone = str(raw.phone, 40);
  if (name.length < 2 || phone.length < 6 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: 'contact' };

  return {
    ok: true,
    value: { date, tariff, hours, people, name, email, phone, notes: str(raw.notes, 1000), lang: isLang(raw.lang) ? raw.lang : defaultLang },
  };
}

function makeToken() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function createReservation(db: D1Database, v: ReservationInput): Promise<ReservationRow> {
  const id = crypto.randomUUID();
  const token = makeToken();
  const total = calculatePrice(v);
  await db
    .prepare(`INSERT INTO reservations (id, token, date, tariff, hours, adults, kids, total_price, name, email, phone, notes, lang)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .bind(id, token, v.date, v.tariff, v.hours, v.people, 0, total, v.name, v.email, v.phone, v.notes, v.lang)
    .run();
  return (await getReservation(db, token))!;
}

export async function getReservation(db: D1Database, token: string) {
  if (!/^[a-f0-9]{48}$/.test(token)) return null;
  // Keep the existing adult/child columns compatible while exposing one guest count.
  return db.prepare('SELECT *, adults + kids AS people FROM reservations WHERE token = ?').bind(token).first<ReservationRow>();
}

export async function updateReservation(db: D1Database, token: string, v: ReservationInput) {
  const total = calculatePrice(v);
  await db
    .prepare(`UPDATE reservations SET date=?, tariff=?, hours=?, adults=?, kids=?, total_price=?, name=?, email=?, phone=?, notes=?, lang=?, updated_at=datetime('now')
              WHERE token = ?`)
    .bind(v.date, v.tariff, v.hours, v.people, 0, total, v.name, v.email, v.phone, v.notes, v.lang, token)
    .run();
  return getReservation(db, token);
}