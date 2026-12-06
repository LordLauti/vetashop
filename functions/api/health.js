import { json, corsHeaders } from './_lib.js';
export async function onRequestOptions({ request }) { return new Response(null, { headers: corsHeaders(request) }); }
export async function onRequestGet({ request, env }) {
  return json({ ok: true, firuConfigured: !!env.FIRUSHOP_API_KEY, mailConfigured: !!(env.RESEND_API_KEY || env.NOTIFY_TO || env.SMTP_USER) }, 200, corsHeaders(request));
}
