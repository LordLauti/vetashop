import { CATALOG } from './_catalog.js';
import { corsHeaders, json, clean, isEmail, isPhone, originOk, sendMail } from './_lib.js';

const hits = new Map();
function rateLimit(ip, limit = 10, windowMs = 10 * 60 * 1000) {
  const now = Date.now();
  const arr = (hits.get(ip || 'x') || []).filter(t => now - t < windowMs);
  arr.push(now); hits.set(ip || 'x', arr);
  return arr.length <= limit;
}

function findPack(gameId, regionId, gi, ii) {
  const game = CATALOG.find(g => g.id === gameId);
  if (!game) return null;
  const region = game.regions.find(r => r.id === regionId) || game.regions[0];
  const group = region.groups[Number(gi)];
  const item = group && group.items[Number(ii)];
  if (!item) return null;
  const name = item.qty != null ? `${item.qty} ${group.unit || ''}`.trim() : item.name;
  return { game, region, group, item, name };
}

function fmtPrice(price, currency) {
  const n = Number(price);
  if (currency === 'ARS') return `$${Math.round(n).toLocaleString('es-AR')} ARS`;
  if (currency === 'PYG') return `Gs ${Math.round(n).toLocaleString('es-PY')}`;
  return `US$ ${n.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export async function onRequestOptions({ request }) { return new Response(null, { headers: corsHeaders(request) }); }
export async function onRequestPost({ request, env }) {
  const ch = corsHeaders(request);
  if (!originOk(request)) return json({ ok:false, error:'forbidden_origin' }, 403, ch);
  const ip = request.headers.get('cf-connecting-ip') || '';
  if (!rateLimit(ip)) return json({ ok:false, error:'rate_limited' }, 429, ch);
  let data; try { data = await request.json(); } catch { return json({ ok:false, error:'bad_json' }, 400, ch); }
  if (clean(data.website, 50)) return json({ ok:true, ignored:true }, 200, ch);

  const gameId = clean(data.gameId, 30).toLowerCase();
  const regionId = clean(data.regionId, 20).toLowerCase();
  const found = findPack(gameId, regionId, data.groupIndex, data.itemIndex);
  if (!found) return json({ ok:false, error:'invalid_pack' }, 400, ch);

  const player_id = clean(data.id, 20);
  const server = clean(data.server, 20);
  const nick = clean(data.nick, 60);
  const email = clean(data.email, 120).toLowerCase();
  const phone = clean(data.phone, 30);
  const name = clean(data.name, 80);
  const dni = clean(data.dni, 20);
  const creatorCode = clean(data.creatorCode, 40);
  const country = clean(data.country, 40);
  const payment = clean(data.payment, 60);

  if (!/^\d{3,20}$/.test(player_id)) return json({ ok:false, error:'invalid_id' }, 400, ch);
  if (server && !/^\d{1,10}$/.test(server)) return json({ ok:false, error:'invalid_server' }, 400, ch);
  if (!email || !isEmail(email)) return json({ ok:false, error:'invalid_email' }, 400, ch);
  if (phone && !isPhone(phone)) return json({ ok:false, error:'invalid_phone' }, 400, ch);
  if (dni && !/^[0-9A-Za-z.\- ]{4,20}$/.test(dni)) return json({ ok:false, error:'invalid_dni' }, 400, ch);
  if (creatorCode && !/^[0-9A-Za-z._\- ]{2,40}$/.test(creatorCode)) return json({ ok:false, error:'invalid_creator_code' }, 400, ch);

  const { game, region, item } = found;
  const priceLabel = fmtPrice(item.price, region.currency);
  const orderId = 'VS' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2,6).toUpperCase();
  const order = {
    orderId, status:'pending_payment', createdAt: new Date().toISOString(),
    gameId: game.id, game: game.name, regionId: region.id, region: region.label, currency: region.currency,
    pack: found.name, price: item.price, priceLabel,
    player_id, server, nick, name, dni, email, phone, country, payment, creatorCode, ip,
  };

  let checkoutUrl = '';
  // Preferencia Mercado Pago (monto real por pack) si hay token.
  if (env.MP_ACCESS_TOKEN) {
    try {
      const pref = {
        external_reference: orderId,
        items: [{ id: `${game.id}-${region.id}-${found.name}`, title: `${game.name} - ${found.name}`, quantity: 1, unit_price: Number(item.price), currency_id: region.currency }],
        payer: email ? { email, name } : undefined,
        metadata: { orderId, gameId: game.id, regionId: region.id, player_id, server, nick, creatorCode },
        back_urls: {
          success: (env.PUBLIC_SITE || 'https://www.vetashop.com.ar') + '/?pago=ok&orden=' + encodeURIComponent(orderId),
          failure: (env.PUBLIC_SITE || 'https://www.vetashop.com.ar') + '/?pago=error&orden=' + encodeURIComponent(orderId),
          pending: (env.PUBLIC_SITE || 'https://www.vetashop.com.ar') + '/?pago=pending&orden=' + encodeURIComponent(orderId),
        },
        auto_return: 'approved',
        notification_url: (env.PUBLIC_SITE || 'https://www.vetashop.com.ar') + '/api/webhooks-mercadopago',
      };
      const r = await fetch('https://api.mercadopago.com/checkout/preferences', {
        method:'POST', headers:{ 'Authorization': `Bearer ${env.MP_ACCESS_TOKEN}`, 'Content-Type':'application/json' },
        body: JSON.stringify(pref)
      });
      const j = await r.json().catch(()=>null);
      if (r.ok && j && (j.init_point || j.sandbox_init_point)) checkoutUrl = j.init_point || j.sandbox_init_point;
      else console.log('mp pref error', r.status, JSON.stringify(j).slice(0,300));
    } catch (e) { console.log('mp pref ex', String(e)); }
  }
  // Fallback: link estático configurable.
  if (!checkoutUrl) {
    const payLink = clean(env.MP_PAYMENT_LINK || env.PAYMENT_LINK || '', 500);
    if (payLink) { const u = new URL(payLink); u.searchParams.set('external_reference', orderId); checkoutUrl = u.toString(); }
  }

  // No enviar mail en creación: solo se notifica cuando el pago esté confirmado por webhook.

  // Guardado opcional (si hay KV binding ORDERS). Si no, igual devolvemos checkout.
  try {
    if (env.ORDERS && env.ORDERS.put) await env.ORDERS.put(`order:${orderId}`, JSON.stringify(order), { expirationTtl: 60*60*24*30 });
  } catch {}

  return json({ ok:true, orderId, status:order.status, checkoutUrl, priceLabel, message: checkoutUrl ? 'ok' : 'payment_link_not_configured' }, 200, ch);
}
