import { env } from 'cloudflare:workers';
import { htmlLocale, useTranslations, type Lang } from '../i18n/ui';
import { pricing } from '../config/pricing';
import { ownerPhone } from '../config/contact';
import type { ReservationRow } from './reservations';

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

// Emails cannot use CSS variables, so brand colors are repeated here.
const C = { forest: '#254C35', lake: '#387C94', wood: '#D6C29A', cream: '#F5F0E4' };

// Lets long words, emails and links wrap instead of overflowing the container.
const WRAP = 'word-break:break-word;overflow-wrap:anywhere;';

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
  return `<div style="background:${C.cream};padding:12px;font-family:Arial,sans-serif">
  <div style="max-width:520px;margin:0 auto;background:#fff;border-radius:12px;padding:20px;color:${C.forest};box-sizing:border-box;${WRAP}">
  <h2 style="margin:0 0 16px;font-family:Georgia,serif">Lacul Liniștii</h2>${inner}</div></div>`;
}

function detailsTable(r: ReservationRow, lang: Lang) {
  const t = useTranslations(lang);
  const date = new Date(r.date + 'T00:00:00').toLocaleDateString(htmlLocale[lang], { dateStyle: 'long' });
  const rows: [string, string][] = [
    [t('form.date'), date],
    [t('form.tariff'), r.tariff === 'day' ? t('form.day') : `${t('form.hourly')}, ${r.hours} h`],
    [t('form.people'), String(r.people)],
    [t('form.total'), `${r.total_price} ${pricing.currencyLabel}`],
    [t('form.name'), r.name],
    [t('form.phone'), r.phone],
    [t('form.email'), r.email],
  ];
  if (r.notes) rows.push([t('form.notes'), r.notes]);
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;table-layout:fixed;border-collapse:collapse;margin:16px 0">${rows
    .map(
      ([k, v]) =>
        `<tr><td valign="top" style="padding:6px 8px 6px 0;color:#666;width:38%;font-size:14px;${WRAP}">${esc(k)}</td><td valign="top" style="padding:6px 0;font-size:14px;${WRAP}"><strong>${esc(v)}</strong></td></tr>`,
    )
    .join('')}</table>`;
}

function reservationMenuTable(r: ReservationRow, lang: Lang) {
  if (r.menuItems.length === 0) return '';
  const t = useTranslations(lang);
  const rows = r.menuItems.map((item) => {
    const category = t(item.category === 'food' ? 'form.food' : 'form.drinks');
    const lineTotal = item.unitPrice * item.quantity;
    return `<tr>
      <td valign="top" style="padding:6px 8px 6px 0;color:#666;width:55%;font-size:14px;${WRAP}">${esc(category)}<br><strong style="color:${C.forest}">${esc(item.name)}</strong></td>
      <td valign="top" style="padding:6px 0;font-size:14px;text-align:right;${WRAP}">${item.quantity} × ${item.unitPrice} = <strong>${lineTotal} ${esc(pricing.currencyLabel)}</strong></td>
    </tr>`;
  }).join('');
  return `<p style="margin:20px 0 0;font-size:16px"><strong>${esc(t('form.menu'))}</strong></p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;table-layout:fixed;border-collapse:collapse;margin:8px 0 16px">${rows}</table>`;
}

export function reservationUrl(r: ReservationRow) {
  return `${env.SITE_URL}/${r.lang}/reservation/${r.token}`;
}

function button(url: string, label: string) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;margin:24px 0">
    <tr><td align="center" bgcolor="${C.forest}" style="background:${C.forest};border-radius:999px">
      <a href="${url}" style="display:block;padding:14px 20px;font-size:16px;line-height:22px;font-weight:bold;color:${C.cream};text-decoration:none;text-align:center;border-radius:999px">${esc(label)}</a>
    </td></tr></table>`;
}

export async function notifyCustomer(r: ReservationRow, kind: 'created' | 'updated') {
  const t = useTranslations(r.lang);
  const url = reservationUrl(r);
  const html = wrap(`
    <p style="margin:0 0 12px">${esc(t('email.hello', { name: r.name }))}</p>
    <p style="margin:0 0 12px">${esc(t(kind === 'created' ? 'email.created' : 'email.updated'))}</p>
    ${detailsTable(r, r.lang)}
    ${reservationMenuTable(r, r.lang)}
    <p style="margin:12px 0 0">${esc(t('email.thanks'))}</p>
    ${button(url, t('email.button'))}
    <p style="font-size:12px;line-height:18px;color:#666;margin:0;${WRAP}">${esc(t('email.fallback'))}<br><a href="${url}" style="color:${C.lake};word-break:break-all">${url}</a></p>
    <p style="font-size:12px;line-height:18px;color:#666;margin:12px 0 0">${esc(t('email.contact'))} <a href="tel:${esc(ownerPhone)}" style="color:${C.lake}">${esc(ownerPhone)}</a>.</p>
    `);
  return send(r.email, t(kind === 'created' ? 'email.subject.created' : 'email.subject.updated'), html);
}

// The owner email is always in Romanian
export async function notifyOwner(r: ReservationRow, kind: 'created' | 'updated') {
  const subject = `${kind === 'created' ? 'Rezervare nouă' : 'Rezervare modificată'}: ${r.date} · ${r.name} (${r.people})`;
  const html = wrap(`
    <p style="margin:0 0 12px">${kind === 'created' ? 'A intrat o rezervare nouă.' : 'Clientul a modificat rezervarea.'}</p>
    ${detailsTable(r, 'ro')}
    ${reservationMenuTable(r, 'ro')}
    <p style="font-size:12px;color:#666;margin:0">Răspunde la acest email pentru a scrie direct clientului. Telefon proprietar: <a href="tel:${esc(ownerPhone)}" style="color:${C.lake}">${esc(ownerPhone)}</a>.</p>`);
  return send(env.OWNER_EMAIL, subject, html, r.email);
}