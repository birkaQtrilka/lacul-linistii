import { env } from 'cloudflare:workers';
import { htmlLocale, useTranslations, type Lang } from '../i18n/ui';
import { pricing } from '../config/pricing';
import type { ReservationRow } from './reservations';

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

// Emails cannot use CSS variables, so brand colors are repeated here.
const C = { forest: '#254C35', lake: '#387C94', wood: '#D6C29A', cream: '#F5F0E4' };

async function send(to: string, subject: string, html: string, replyTo?: string) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env.FROM_EMAIL, to, subject, html, reply_to: replyTo }),
  });
  if (!res.ok) console.error('Email failed', res.status, await res.text());
  return res.ok;
}

function wrap(inner: string) {
  return `<div style="background:${C.cream};padding:24px;font-family:Arial,sans-serif">
  <div style="max-width:520px;margin:auto;background:#fff;border-radius:12px;padding:28px;color:${C.forest}">
  <h2 style="margin:0 0 16px;font-family:Georgia,serif">Lacul Liniștii</h2>${inner}</div></div>`;
}

function detailsTable(r: ReservationRow, lang: Lang) {
  const t = useTranslations(lang);
  const date = new Date(r.date + 'T00:00:00').toLocaleDateString(htmlLocale[lang], { dateStyle: 'long' });
  const rows: [string, string][] = [
    [t('form.date'), date],
    [t('form.tariff'), r.tariff === 'day' ? t('form.day') : `${t('form.hourly')}, ${r.hours} h`],
    [t('form.adults'), String(r.adults)],
    [t('form.kids'), String(r.kids)],
    [t('form.total'), `${r.total_price} ${pricing.currencyLabel}`],
    [t('form.name'), r.name],
    [t('form.phone'), r.phone],
    [t('form.email'), r.email],
  ];
  if (r.notes) rows.push([t('form.notes'), r.notes]);
  return `<table style="width:100%;border-collapse:collapse;margin:16px 0">${rows
    .map(([k, v]) => `<tr><td style="padding:6px 0;color:#666;width:40%">${esc(k)}</td><td style="padding:6px 0"><strong>${esc(v)}</strong></td></tr>`)
    .join('')}</table>`;
}

export function reservationUrl(r: ReservationRow) {
  return `${env.SITE_URL}/${r.lang}/reservation/${r.token}`;
}

export async function notifyCustomer(r: ReservationRow, kind: 'created' | 'updated') {
  const t = useTranslations(r.lang);
  const url = reservationUrl(r);
  const html = wrap(`
    <p>${esc(t('email.hello', { name: r.name }))}</p>
    <p>${esc(t(kind === 'created' ? 'email.created' : 'email.updated'))}</p>
    ${detailsTable(r, r.lang)}
    <p style="margin:24px 0"><a href="${url}" style="background:${C.forest};color:${C.cream};padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:bold">${esc(t('email.button'))}</a></p>
    <p style="font-size:12px;color:#666">${esc(t('email.fallback'))}<br>${url}</p>`);
  return send(r.email, t(kind === 'created' ? 'email.subject.created' : 'email.subject.updated'), html);
}

// The owner email is always in Romanian
export async function notifyOwner(r: ReservationRow, kind: 'created' | 'updated') {
  const subject = `${kind === 'created' ? 'Rezervare nouă' : 'Rezervare modificată'}: ${r.date} · ${r.name} (${r.adults}+${r.kids})`;
  const html = wrap(`
    <p>${kind === 'created' ? 'A intrat o rezervare nouă.' : 'Clientul a modificat rezervarea.'}</p>
    ${detailsTable(r, 'ro')}
    <p style="font-size:12px;color:#666">Răspunde la acest email pentru a scrie direct clientului.</p>`);
  return send(env.OWNER_EMAIL, subject, html, r.email);
}