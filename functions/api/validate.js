import { corsHeaders, handleValidate, json, originOk } from './_lib.js';
const hits = new Map();
function rl(ip, limit=30, windowMs=10*60*1000){
  const now=Date.now(), k=ip||'x';
  const arr=(hits.get(k)||[]).filter(t=>now-t<windowMs); arr.push(now); hits.set(k,arr);
  return arr.length<=limit;
}
export async function onRequestOptions({ request }) { return new Response(null, { headers: corsHeaders(request) }); }
export async function onRequestGet({ request, env }) {
  const ch = corsHeaders(request);
  if (!originOk(request)) return json({ ok:false, error:'forbidden_origin' }, 403, ch);
  const ip = request.headers.get('cf-connecting-ip') || '';
  if (!rl(ip)) return json({ ok:false, error:'rate_limited' }, 429, ch);
  try {
    const r = await handleValidate(new URL(request.url), env);
    return new Response(r.body, { status: r.status, headers: { ...Object.fromEntries(r.headers), ...ch } });
  } catch (e) { return json({ ok: false, error: 'upstream_error' }, 502, ch); }
}
