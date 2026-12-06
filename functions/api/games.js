import { corsHeaders, handleGames, json, originOk } from './_lib.js';
export async function onRequestOptions({ request }) { return new Response(null, { headers: corsHeaders(request) }); }
export async function onRequestGet({ request, env }) {
  const ch = corsHeaders(request);
  if (!originOk(request)) return json({ ok:false, error:'forbidden_origin' }, 403, ch);
  try { const r = await handleGames(env); return new Response(r.body, { status: r.status, headers: { ...Object.fromEntries(r.headers), ...ch } }); }
  catch (e) { return json({ ok: false, error: 'upstream_error' }, 502, ch); }
}
