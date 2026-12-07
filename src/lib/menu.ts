import { defaultLang, languages, type Lang } from '../i18n/ui';

export type MenuCategory = 'food' | 'drink';

export interface MenuItemRow {
  id: string;
  category: MenuCategory;
  price: number;
  image_url: string;
  name: string;
  description: string;
  ingredients: string;
  available: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface LocalizedMenuItem {
  id: string;
  category: MenuCategory;
  price: number;
  imageUrl: string;
  name: string;
  description: string;
  ingredients: string[];
}

export interface MenuItemInput {
  category: MenuCategory;
  price: number;
  image_url: string;
  name: Record<string, string>;
  description: Record<string, string>;
  ingredients: Record<string, string>;
  available: number;
  sort_order: number;
}

export function parseLocalizedMap(raw: string | null | undefined): Record<string, string> {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const out: Record<string, string> = {};
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof v === 'string') out[k] = v;
      }
      return out;
    }
  } catch {
    // Fallback if plain text was inserted manually into SQLite
  }
  return { [defaultLang]: String(raw) };
}

export function pickText(raw: string | null | undefined, lang: Lang): string {
  const map = parseLocalizedMap(raw);
  if (map[lang]?.trim()) return map[lang].trim();
  if (map[defaultLang]?.trim()) return map[defaultLang].trim();
  for (const val of Object.values(map)) {
    if (val?.trim()) return val.trim();
  }
  return '';
}

export function parseIngredientsList(text: string): string[] {
  if (!text.trim()) return [];
  const parts = text.includes('\n') ? text.split('\n') : text.split(',');
  return parts.map((s) => s.trim()).filter(Boolean);
}

export function toLocalizedMenuItem(row: MenuItemRow, lang: Lang): LocalizedMenuItem {
  return {
    id: row.id,
    category: row.category,
    price: row.price,
    imageUrl: row.image_url,
    name: pickText(row.name, lang),
    description: pickText(row.description, lang),
    ingredients: parseIngredientsList(pickText(row.ingredients, lang)),
  };
}

function sanitizeMap(raw: unknown, maxLen: number): Record<string, string> {
  const out: Record<string, string> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const code of Object.keys(languages)) {
    const val = (raw as Record<string, unknown>)[code];
    if (typeof val === 'string') {
      const trimmed = val.trim().slice(0, maxLen);
      if (trimmed) out[code] = trimmed;
    }
  }
  return out;
}

function isValidImageUrl(url: string): boolean {
  if (!url) return true;
  if (url.startsWith('/') && !url.startsWith('//')) return url.length <= 500;
  if (/^https?:\/\//i.test(url)) return url.length <= 1000;
  if (/^data:image\/(jpeg|jpg|png|webp|avif);base64,[A-Za-z0-9+/=]+$/i.test(url)) {
    return url.length <= 250_000;
  }
  return false;
}

type ParseResult = { ok: true; value: MenuItemInput } | { ok: false; error: string };

export function parseMenuInput(raw: any): ParseResult {
  const category = raw?.category === 'drink' ? 'drink' : raw?.category === 'food' ? 'food' : null;
  if (!category) return { ok: false, error: 'Invalid category.' };

  const price = Number.parseInt(String(raw?.price ?? ''), 10);
  if (!Number.isFinite(price) || price < 0 || price > 100_000) {
    return { ok: false, error: 'Price must be a valid non-negative integer.' };
  }

  const sortOrderRaw = Number.parseInt(String(raw?.sort_order ?? '0'), 10);
  const sort_order = Number.isFinite(sortOrderRaw) ? Math.max(-9999, Math.min(9999, sortOrderRaw)) : 0;

  const available = raw?.available === false || raw?.available === 0 || raw?.available === '0' ? 0 : 1;

  const image_url = String(raw?.image_url ?? '').trim();
  if (!isValidImageUrl(image_url)) {
    return { ok: false, error: 'Invalid image URL or image exceeds size limit.' };
  }

  const name = sanitizeMap(raw?.name, 140);
  if (Object.keys(name).length === 0) {
    return { ok: false, error: 'Dish name is required in at least one language.' };
  }

  const description = sanitizeMap(raw?.description, 1500);
  const ingredients = sanitizeMap(raw?.ingredients, 1500);

  return {
    ok: true,
    value: { category, price, image_url, name, description, ingredients, available, sort_order },
  };
}

export async function listMenuItems(db: D1Database, opts: { onlyAvailable?: boolean } = {}): Promise<MenuItemRow[]> {
  const sql = opts.onlyAvailable
    ? 'SELECT * FROM menu_items WHERE available = 1 ORDER BY sort_order ASC, created_at ASC'
    : 'SELECT * FROM menu_items ORDER BY category ASC, sort_order ASC, created_at ASC';
  const { results } = await db.prepare(sql).all<MenuItemRow>();
  return results ?? [];
}

export async function getMenuItem(db: D1Database, id: string): Promise<MenuItemRow | null> {
  if (!id || id.length > 64) return null;
  return db.prepare('SELECT * FROM menu_items WHERE id = ?').bind(id).first<MenuItemRow>();
}

export async function createMenuItem(db: D1Database, input: MenuItemInput): Promise<MenuItemRow> {
  const id = crypto.randomUUID();
  await db
    .prepare(
      `INSERT INTO menu_items (id, category, price, image_url, name, description, ingredients, available, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      id,
      input.category,
      input.price,
      input.image_url,
      JSON.stringify(input.name),
      JSON.stringify(input.description),
      JSON.stringify(input.ingredients),
      input.available,
      input.sort_order,
    )
    .run();
  return (await getMenuItem(db, id))!;
}

export async function updateMenuItem(db: D1Database, id: string, input: MenuItemInput): Promise<MenuItemRow | null> {
  const res = await db
    .prepare(
      `UPDATE menu_items
       SET category = ?, price = ?, image_url = ?, name = ?, description = ?, ingredients = ?, available = ?, sort_order = ?, updated_at = datetime('now')
       WHERE id = ?`,
    )
    .bind(
      input.category,
      input.price,
      input.image_url,
      JSON.stringify(input.name),
      JSON.stringify(input.description),
      JSON.stringify(input.ingredients),
      input.available,
      input.sort_order,
      id,
    )
    .run();
  if (!res.meta.changes) return null;
  return getMenuItem(db, id);
}

export async function deleteMenuItem(db: D1Database, id: string): Promise<boolean> {
  const res = await db.prepare('DELETE FROM menu_items WHERE id = ?').bind(id).run();
  return (res.meta.changes ?? 0) > 0;
}