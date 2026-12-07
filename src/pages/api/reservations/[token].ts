import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { parseInput, getReservation, updateReservation } from '../../../lib/reservations';
import { notifyOwner, notifyCustomer } from '../../../lib/email';

export const prerender = false;

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });

export const POST: APIRoute = async ({ request, params }) => {
  const token = params.token ?? '';
  if (!(await getReservation(env.DB, token))) return json({ error: 'generic' }, 404);

  let raw: any;
  try { raw = await request.json(); } catch { return json({ error: 'generic' }, 400); }

  const parsed = parseInput(raw);
  if (!parsed.ok) return json({ error: parsed.error }, 400);

  const result = await updateReservation(env.DB, token, parsed.value);
  if (!result.ok) return json({ error: result.error }, 400);
  const updated = result.value;
  if (!updated) return json({ error: 'generic' }, 500);

  await Promise.allSettled([notifyOwner(updated, 'updated'), notifyCustomer(updated, 'updated')]);
  return json({ token });
};