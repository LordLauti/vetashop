import { corsHeaders, json, sendMail } from './_lib.js';
export async function onRequestOptions({ request }) { return new Response(null, { headers: corsHeaders(request) }); }
export async function onRequestPost({ request, env }) {
  let data; try { data = await request.json(); } catch { return json({ ok: false, error: 'bad_json' }, 400, corsHeaders(request)); }
  const name = String(data.name||'').trim();
  const email = String(data.email||'').trim();
  const phone = String(data.phone||'').trim();
  const dni = String(data.dni||'').trim();
  const game = String(data.game||'').trim();
  const region = String(data.region||'').trim();
  const pack = String(data.pack||'').trim();
  const price = String(data.price||'').trim();
  const player_id = String(data.id||'').trim();
  const server = String(data.server||'').trim();
  const nick = String(data.nick||'').trim();
  const payment = String(data.payment||'').trim();
  const country = String(data.country||'').trim();
  if (!game || !pack || !player_id) return json({ ok: false, error: 'missing_fields' }, 400, corsHeaders(request));

  const site = env.PUBLIC_SITE || 'https://lordlauti.github.io/vetashop/';
  const body = `Nuevo pedido (VetaShop)\n\nJuego: ${game}\nPaís/región: ${region}\nPack: ${pack}\nPrecio: ${price}\nID jugador: ${player_id}\nServer: ${server}\nNick verificado: ${nick}\n\nCliente\nNombre: ${name}\nDNI: ${dni}\nEmail: ${email}\nTeléfono: ${phone}\nPaís: ${country}\nPago: ${payment}\n\nOrigen: ${site}\n`;
  let ok=false, mail='not_sent', customerMail=false;
  try {
    const r = await sendMail(env, { to: env.NOTIFY_TO, subject: `Nuevo pedido VetaShop - ${game} - ${pack}`, text: body });
    ok = !!r.ok; mail = r.provider || (ok ? 'sent' : (r.error || 'error'));
  } catch(e) { return json({ ok:false, error:'mail_error', message:String(e) }, 500, corsHeaders(request)); }

  if (ok && email.includes('@')) {
    try {
      const cbody = `Hola ${name||''}!\n\nRecibimos tu pedido en VetaShop.\n\nJuego: ${game}\nPack: ${pack}\nPrecio: ${price}\nID: ${player_id} ${server? '('+server+')':''}\nNick: ${nick}\n\nEn breve te atendemos por WhatsApp para coordinar el pago y la entrega.\nGracias por tu compra.\n\nVetaShop\n${site}\n`;
      const r2 = await sendMail(env, { to: email, subject: 'Recibimos tu pedido - VetaShop', text: cbody });
      customerMail = !!r2.ok;
    } catch {}
  }
  return json({ ok, mail, customerMail }, ok?200:500, corsHeaders(request));
}
