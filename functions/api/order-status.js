import { corsHeaders, json, clean } from './_lib.js';

export async function onRequestOptions({ request }) { return new Response(null, { headers: corsHeaders(request) }); }

export async function onRequestGet({ request, env }) {
  const ch = corsHeaders(request);
  const url = new URL(request.url);
  const token = clean(url.searchParams.get('token') || request.headers.get('x-admin-token'), 200);
  const expected = clean(env.ADMIN_TOKEN, 200);
  if (!expected || token !== expected) return json({ ok:false, error:'unauthorized' }, 401, ch);
  const orderId = clean(url.searchParams.get('orderId'), 60);
  if (!orderId) return json({ ok:false, error:'missing_order_id' }, 400, ch);
  const kv = env.ORDERS;
  if (!kv || !kv.get) return json({ ok:false, error:'no_storage' }, 501, ch);
  const raw = await kv.get(`order:${orderId}`);
  if (!raw) return json({ ok:false, error:'not_found' }, 404, ch);
  try { return json({ ok:true, order: JSON.parse(raw) }, 200, ch); }
  catch { return json({ ok:true, raw }, 200, ch); }
}
