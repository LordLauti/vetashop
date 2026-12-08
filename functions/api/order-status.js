import { corsHeaders, json, clean, originOk, safeEqual, rateLimit } from './_lib.js';

export async function onRequestOptions({ request }) { return new Response(null, { headers: corsHeaders(request) }); }

export async function onRequestGet({ request, env }) {
  const ch = corsHeaders(request);
  if (!originOk(request)) return json({ ok:false, error:'forbidden_origin' }, 403, ch);
  const ip = request.headers.get('cf-connecting-ip') || 'x';
  if (!rateLimit(`status:${ip}`, 30, 10*60*1000)) return json({ ok:false, error:'rate_limited' }, 429, ch);
  const url = new URL(request.url);
  const token = clean(request.headers.get('x-admin-token') || url.searchParams.get('token'), 200);
  const expected = clean(env.ADMIN_TOKEN, 200);
  if (!expected || !safeEqual(token, expected)) return json({ ok:false, error:'unauthorized' }, 401, ch);
  const orderId = clean(url.searchParams.get('orderId'), 60);
  if (!orderId || !/^[A-Z0-9]{8,40}$/.test(orderId)) return json({ ok:false, error:'invalid_order_id' }, 400, ch);
  const kv = env.ORDERS;
  if (!kv || !kv.get) return json({ ok:false, error:'no_storage' }, 501, ch);
  const raw = await kv.get(`order:${orderId}`);
  if (!raw) return json({ ok:false, error:'not_found' }, 404, ch);
  try { return json({ ok:true, order: JSON.parse(raw) }, 200, ch); }
  catch { return json({ ok:false, error:'bad_order_data' }, 500, ch); }
}
