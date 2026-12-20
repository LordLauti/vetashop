# Contexto VetaShop (handoff)

Leer este archivo cuando pidan contexto/retomar VetaShop. No usar AGENTS.md para esto.

## Proyecto
- Repo local: `/home/lauti/proyectos/diamantes-mlbb` (git, `origin https://github.com/LordLauti/vetashop.git`, rama `master`).
- Stack: estático `index.html` + `assets/` (CSS maqueta + JS modular en `assets/js/app/`) + `styles.css`/`script.js` legacy + Cloudflare Pages Functions `functions/api/*` + `server.py` local.
- Local: `python3 server.py` → `http://127.0.0.1:8099`. Checks: `node --check script.js`, `node --check assets/js/app/pages/shop.js assets/js/app/pages/account.js`, `node --check functions/api/admin.js functions/api/create-order.js`, `python3 -m py_compile server.py`.
- Restricciones: no exponer secrets/.env; no datos/pedidos falsos; no precios de imágenes referencia; no mandar links a Maxi salvo pedido.

## Producción (externo)
- Prod deploya desde fork `VetashopLautiDev/vetashop` (no desde `LordLauti` directo). Flujo: push a `LordLauti/vetashop master` -> sync fork en GitHub -> redeploy Cloudflare Pages.
- URLs: `https://vetashop.pages.dev`, `https://www.vetashop.com.ar` (`/api/health`). Cache-bust en `index.html` (`?v=...`).
- Estado externo pendiente: sync fork + redeploy CF para publicar commits actuales. Revisar secrets/env en Cloudflare/Supabase (MP/Firu/Turnstile/Supabase service role/mail-Resend/webhooks/Auth signup por mail). Sin credenciales/acceso aquí.

## Estado actual (2026-12-19, sesión cerrable)
- Base 3Eplay aplicada (commit `d7f0a11`, fuente `/tmp/opencode/3eplay-vetashop` `fbed4fd`, zip/grupo Programación). Luego ajustes pedidos por Maxi.
- Decisión de Maxi: dejar todo como estaba en funcionalidad/estructura actual, pero **colores negro/verde originales** (solo colores). Hecho en `b690431`.
- Commits recientes (HEAD): `b690431` colores negro/verde originales; `1798d57` guardar datos de pack en carrito; `c7135a9` quitar producto del carrito (checkout + Mis compras); `fca7b39` saltar verificación Firu en juegos sin soporte; `31f9007` agregar juegos/paquetes de listas Maxi; `21d09c1` quitar badge "Tipo Discord" en admin; `9650ac9` precios AR con % Maxi (Firu/Coda); `d7f0a11` frontend 3Eplay.
- Carrito: botones `Quitar producto` (`#clearCartBtn`, `assets/js/app/pages/shop.js`) y `Quitar del carrito` (`assets/js/app/pages/account.js`); `choosePack` guarda `name/priceLabel/gameId/gameName/regionId`.
- Catálogo: 23 juegos en `assets/catalog.json` y espejo `functions/api/_catalog.js`; UI/juego en `assets/js/app/services/games.js`. Nuevos 19: `fcmobile, discord, minecraft, marvelrivals, loveanddeepspace, zenless, pubg, stumbleguys, hsr, arenabreakout, wutheringwaves, deltaforce, genshin, magicchess, wildrift, lol, valorant, hok, roblox`.
- Precios: AR actualizados según listas Maxi (público). MLBB también en `functions/api/_pricing-rules.js` y `_pricing-tiers.js`.
- Firu: auto-verificación/fulfill mapeado solo para `mlbb,freefire,cod,bloodstrike` (`functions/api/_lib.js` GAME_MAP). Para otros juegos la UI salta verificación Firu y permite seguir (manual/WhatsApp/pago). Revisar si se quieren mapeos Firu reales.
- Admin/seguridad ya presentes en base: `/api/admin` server-side auth+rol+rate limit; CSP en `_headers`; checkout MP/webhook firmado/idempotente.

## Pendientes concretos
- Publicar: sync fork `VetashopLautiDev/vetashop` + redeploy Cloudflare Pages.
- Confirmar en prod tras redeploy: home/tienda/admin mobile, carrito quitar producto, compra guest/logueado, precios nuevos, webhook/mail MP.
- Revisar con Maxi si faltan SKUs/combos específicos de las listas (se agregaron paquetes principales; se mantuvieron SKUs existentes para no romper índices/product-map).
- Completar credenciales/config externa si falta (Supabase signup mail, Firu mapeos/keys, AstroPay/Binance, email owner Maxi). No inventar datos.

## Notas rápidas
- Server local puede quedar corriendo: PID visto `1510812`, log `/tmp/vetashop-local.log` (`setsid -f python3 server.py ...`).
- Si hay que volver a estética 3Eplay completa: revertir/rehacer desde `d7f0a11` o reaplicar diff de colores; snapshot anterior pre-3Eplay: tag `estetica-actual-2026-12-16` / branch `snapshot/estetica-actual-2026-12-16` (commit `55de000`).
