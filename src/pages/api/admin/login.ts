import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { createAdminCookie, verifyAdminPassword } from '../../../lib/adminAuth';

export const prerender = false;

const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });

export const POST: APIRoute = async ({ request }) => {
  if (!env.ADMIN_PASSWORD) {
    return json({ error: 'ADMIN_PASSWORD is not configured on the server.' }, 500);
  }

  let raw: any;
  try {
    raw = await request.json();
  } catch {
    return json({ error: 'Invalid request body.' }, 400);
  }

  const password = String(raw?.password ?? '');
  if (!(await verifyAdminPassword(password, env.ADMIN_PASSWORD))) {
    return json({ error: 'Parolă incorectă / Invalid password.' }, 401);
  }

  const cookie = await createAdminCookie(env.ADMIN_PASSWORD, request.url);
  return json({ ok: true }, 200, { 'Set-Cookie': cookie });
};