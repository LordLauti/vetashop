const GAME_MAP = {
  mlbb: "mobilelegends",
  mobilelegends: "mobilelegends",
  freefire: "freefire3",
  freefire3: "freefire3",
  cod: "codmobile",
  codmobile: "codmobile",
  bloodstrike: "bloodestrike1",
  bloodestrike1: "bloodestrike1",
};

export function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra },
  });
}

export function corsHeaders(request) {
  const origin = request.headers.get("Origin") || "*";
  return { "access-control-allow-origin": origin, "vary": "Origin", "access-control-allow-methods": "GET,POST,OPTIONS", "access-control-allow-headers": "Content-Type,Accept" };
}

export async function firuFetch(env, path) {
  const base = (env.FIRUSHOP_BASE_URL || "https://firushop.com.ar/api/v1").replace(/\/$/, "");
  const key = env.FIRUSHOP_API_KEY;
  if (!key) return { ok: false, status: 500, data: { ok: false, error: "missing_api_key" } };
  const res = await fetch(base + path, {
    headers: {
      "Authorization": `Bearer ${key}`,
      "Accept": "application/json",
      "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
      "Accept-Language": "es-AR,es;q=0.9",
    },
  });
  const text = await res.text();
  let data; try { data = JSON.parse(text); } catch { data = { raw: text.slice(0, 500) }; }
  return { ok: res.ok, status: res.status, data };
}

export async function handleValidate(url, env) {
  const game = (url.searchParams.get("game") || "").trim().toLowerCase();
  const user_id = (url.searchParams.get("id") || url.searchParams.get("user_id") || "").trim();
  const server_id = (url.searchParams.get("server") || url.searchParams.get("server_id") || "").trim();
  if (!game || !user_id) return json({ ok: false, error: "missing_params" }, 400);
  const firuGame = GAME_MAP[game] || game;
  const params = new URLSearchParams({ user_id });
  if (server_id) params.set("server_id", server_id);
  const r = await firuFetch(env, `/games/${encodeURIComponent(firuGame)}/validate?${params}`);
  if (!r.ok) return json({ ok: false, error: "firushop_error", detail: r.data }, r.status);
  const d = r.data || {};
  const username = String(d.username || d.nick || d.nickname || "").trim();
  return json({ ok: true, valid: !!d.valid, nick: username, username, game, id: user_id, server: server_id });
}

export async function handleGames(env) {
  const r = await firuFetch(env, "/games");
  if (!r.ok) return json({ ok: false, error: "firushop_error", detail: r.data }, r.status);
  return json({ ok: true, data: r.data });
}

export async function sendMail(env, { to, subject, text }) {
  const host = env.SMTP_HOST;
  const port = Number(env.SMTP_PORT || 587);
  const user = env.SMTP_USER;
  const pass = env.SMTP_PASS;
  const from = env.NOTIFY_FROM || user;
  to = to || env.NOTIFY_TO || user;
  if (!host || !user || !pass || !to) return { ok: false, error: "smtp_not_configured" };
  // Cloudflare Workers don't support raw SMTP sockets. Use Resend/SMTP HTTP bridge if configured,
  // else use MailChannels (free from CF Workers) as fallback.
  if (env.RESEND_API_KEY) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Authorization": `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: env.NOTIFY_FROM || `VetaShop <onboarding@resend.dev>`, to: [to], subject, text }),
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, data };
  }
  // MailChannels send API (works from Cloudflare Workers)
  const mc = await fetch("https://api.mailchannels.net/tx/v1/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: to }] }],
      from: { email: from, name: "VetaShop" },
      subject,
      content: [{ type: "text/plain", value: text }],
    }),
  });
  if (mc.ok || mc.status === 202) return { ok: true, provider: "mailchannels" };
  const t = await mc.text().catch(() => "");
  return { ok: false, error: "mail_failed", status: mc.status, detail: t.slice(0, 300) };
}
