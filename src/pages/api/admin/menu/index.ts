import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { isAdminAuthenticated } from '../../../../lib/adminAuth';
import { createMenuItem, listMenuItems, parseMenuInput } from '../../../../lib/menu';

export const prerender = false;

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });

export const GET: APIRoute = async ({ request }) => {
  if (!(await isAdminAuthenticated(request, env.ADMIN_PASSWORD))) {
    return json({ error: 'Unauthorized' }, 401);
  }
  const items = await listMenuItems(env.DB);
  return json({ items });
};

export const POST: APIRoute = async ({ request }) => {
  if (!(await isAdminAuthenticated(request, env.ADMIN_PASSWORD))) {
    return json({ error: 'Unauthorized' }, 401);
  }

  let raw: any;
  try {
    raw = await request.json();
  } catch {
    return json({ error: 'Invalid request body.' }, 400);
  }

  const parsed = parseMenuInput(raw);
  if (!parsed.ok) return json({ error: parsed.error }, 400);

  const item = await createMenuItem(env.DB, parsed.value);
  return json({ item }, 201);
};