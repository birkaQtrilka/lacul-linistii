import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { parseInput, createReservation } from '../../../lib/reservations';
import { notifyOwner, notifyCustomer } from '../../../lib/email';

export const prerender = false;

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });

export const POST: APIRoute = async ({ request }) => {
  let raw: any;
  try { raw = await request.json(); } catch { return json({ error: 'generic' }, 400); }

  if (raw.website) return json({ token: 'ok' }); // honeypot: bots filled the hidden field

  const parsed = parseInput(raw);
  if (!parsed.ok) return json({ error: parsed.error }, 400);

  const result = await createReservation(env.DB, parsed.value);
  if (!result.ok) return json({ error: result.error }, 400);
  const reservation = result.value;

  // A failed email must never lose the reservation (it is already saved)
  await Promise.allSettled([notifyOwner(reservation, 'created'), notifyCustomer(reservation, 'created')]);

  return json({ token: reservation.token });
};