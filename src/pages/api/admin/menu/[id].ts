import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { isAdminAuthenticated } from '../../../../lib/adminAuth';
import { deleteMenuItem, parseMenuInput, updateMenuItem } from '../../../../lib/menu';

export const prerender = false;

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });

const handleUpdate: APIRoute = async ({ request, params }) => {
  if (!(await isAdminAuthenticated(request, env.ADMIN_PASSWORD))) {
    return json({ error: 'Unauthorized' }, 401);
  }

  const id = params.id ?? '';
  if (!id) return json({ error: 'Missing item id.' }, 400);

  let raw: any;
  try {
    raw = await request.json();
  } catch {
    return json({ error: 'Invalid request body.' }, 400);
  }

  const parsed = parseMenuInput(raw);
  if (!parsed.ok) return json({ error: parsed.error }, 400);

  const item = await updateMenuItem(env.DB, id, parsed.value);
  if (!item) return json({ error: 'Item not found.' }, 404);

  return json({ item });
};

export const PUT = handleUpdate;
export const POST = handleUpdate;

export const DELETE: APIRoute = async ({ request, params }) => {
  if (!(await isAdminAuthenticated(request, env.ADMIN_PASSWORD))) {
    return json({ error: 'Unauthorized' }, 401);
  }

  const id = params.id ?? '';
  if (!id) return json({ error: 'Missing item id.' }, 400);

  const deleted = await deleteMenuItem(env.DB, id);
  if (!deleted) return json({ error: 'Item not found.' }, 404);

  return json({ ok: true });
};