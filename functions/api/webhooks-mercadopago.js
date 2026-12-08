import { corsHeaders, json, clean, sendMail } from './_lib.js';

async function hmacHex(secret, message) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name:'HMAC', hash:'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return [...new Uint8Array(sig)].map(b=>b.toString(16).padStart(2,'0')).join('');
}

async function verifySignature(request, env, dataId) {
  const secret = env.MP_WEBHOOK_SECRET;
  if (!secret) return { ok:false, reason:'missing_secret' };
  const xSig = request.headers.get('x-signature') || '';
  const xReq = request.headers.get('x-request-id') || '';
  const parts = Object.fromEntries(xSig.split(',').map(s=>s.trim().split('=')));
  const ts = parts.ts, v1 = parts.v1;
  if (!ts || !v1) return { ok:false, reason:'missing_signature' };
  const manifest = `id:${dataId};request-id:${xReq};ts:${ts};`;
  const expected = await hmacHex(secret, manifest);
  return { ok: expected === v1, reason: expected === v1 ? 'ok' : 'bad_signature' };
}

export async function onRequestOptions({ request }) { return new Response(null, { headers: corsHeaders(request) }); }
export async function onRequestPost({ request, env }) {
  const ch = corsHeaders(request);
  let payload; try { payload = await request.json(); } catch { payload = {}; }
  const url = new URL(request.url);
  const type = clean(payload.type || payload.topic || url.searchParams.get('type') || url.searchParams.get('topic'), 40);
  const dataId = clean((payload.data && payload.data.id) || url.searchParams.get('data.id') || url.searchParams.get('id'), 80);
  if (type !== 'payment') return json({ ok:true, ignored:true }, 200, ch);
  if (!dataId) return json({ ok:false, error:'missing_payment_id' }, 400, ch);

  const sig = await verifySignature(request, env, dataId);
  if (!sig.ok) return json({ ok:false, error:'invalid_signature', reason:sig.reason }, 401, ch);

  const token = env.MP_ACCESS_TOKEN;
  if (!token) return json({ ok:false, error:'missing_mp_access_token' }, 500, ch);
  const pr = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(dataId)}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const payment = await pr.json().catch(()=>null);
  if (!pr.ok || !payment) return json({ ok:false, error:'mp_fetch_failed' }, 502, ch);

  const status = clean(payment.status, 30);
  const orderId = clean(payment.external_reference, 60);
  if (status !== 'approved') return json({ ok:true, ignored:true, status }, 200, ch);
  if (!orderId) return json({ ok:false, error:'missing_external_reference' }, 400, ch);

  // idempotencia + carga de orden
  const kv = env.ORDERS;
  let order = null;
  if (kv && kv.get) {
    const raw = await kv.get(`order:${orderId}`);
    if (raw) { try { order = JSON.parse(raw); } catch {} }
    const done = await kv.get(`paid:${dataId}`);
    if (done) return json({ ok:true, duplicate:true, orderId }, 200, ch);
  }

  // validar monto si tenemos orden guardada
  if (order) {
    const expected = Number(order.price);
    const paid = Number(payment.transaction_amount);
    const curr = clean(payment.currency_id, 10);
    if ((order.currency && curr && curr !== order.currency) || (Number.isFinite(expected) && Number.isFinite(paid) && Math.abs(expected - paid) > 0.01)) {
      return json({ ok:false, error:'amount_mismatch' }, 409, ch);
    }
  }

  if (kv && kv.put) {
    await kv.put(`paid:${dataId}`, JSON.stringify({ orderId, at:new Date().toISOString() }), { expirationTtl: 60*60*24*90 });
    if (order) {
      order.status = 'paid';
      order.paidAt = new Date().toISOString();
      order.mpPaymentId = String(dataId);
      await kv.put(`order:${orderId}`, JSON.stringify(order), { expirationTtl: 60*60*24*30 });
    }
  }

  // Notificar solo pago confirmado
  const amount = payment.transaction_amount != null ? `${payment.transaction_amount} ${payment.currency_id||''}` : '';
  const payer = clean(payment.payer && payment.payer.email, 120);
  const body = `Pago confirmado (Mercado Pago)\n\nOrden: ${orderId}\nPayment ID: ${dataId}\nMonto: ${amount}\nPagador: ${payer}\n\n${order ? `Juego: ${order.game}\nPack: ${order.pack}\nID jugador: ${order.player_id}\nServer: ${order.server}\nNick: ${order.nick}\nCliente: ${order.name}\nEmail: ${order.email}\nTel: ${order.phone}\nCódigo creador/caster: ${order.creatorCode}\n` : '(sin orden en KV; verificar manualmente)'}\n`;
  try { await sendMail(env, { to: env.NOTIFY_TO, subject: `Pago confirmado ${orderId}`, text: body }); } catch {}

  // TODO: entrega automática vía FiruShop /orders (requiere mapear product_id/package_id y saldo).
  return json({ ok:true, orderId, status:'paid' }, 200, ch);
}
