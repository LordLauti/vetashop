import { corsHeaders, handleValidate, json } from './_lib.js';
export async function onRequestOptions({ request }) { return new Response(null, { headers: corsHeaders(request) }); }
export async function onRequestGet({ request, env }) {
  try {
    const r = await handleValidate(new URL(request.url), env);
    return new Response(r.body, { status: r.status, headers: { ...Object.fromEntries(r.headers), ...corsHeaders(request) } });
  } catch (e) { return json({ ok: false, error: 'upstream_error', message: String(e) }, 502, corsHeaders(request)); }
}
