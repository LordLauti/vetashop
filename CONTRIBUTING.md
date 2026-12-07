# Contribuir (VetaShop)

## Regla principal
No romper producción: trabajar en rama, probar local, PR/revisión antes de merge a `master`.

## Flujo seguro
1. `git pull origin master`
2. `git checkout -b feat/nombre-corto`
3. Cambios pequeños y probados.
4. `python3 -m py_compile server.py` (si tocás backend)
5. Probar local: `python3 server.py` y abrir `http://127.0.0.1:8099`
6. Commit claro, push de la rama, PR.
7. Después de merge a `LordLauti/vetashop`: Sync fork `VetashopLautiDev/vetashop` + Redeploy en Cloudflare Pages.

## No hacer
- No commitear `.env`, API keys, tokens, contraseñas.
- No cambiar `ALLOWED_ORIGINS`/CORS para abrirlo a `*` sin necesidad.
- No tocar secretos de Cloudflare desde el frontend.
- No eliminar validaciones de `functions/api/order-notify.js` ni `validate.js`.
- No enviar links/datos sensibles por chats públicos.

## Dónde hacer cambios comunes
- Textos/precios/packs: `script.js` (`GAMES`).
- Banners/promos: `assets/promos.json`.
- Estilos: `styles.css`.
- Formulario/pedido: `index.html` + `script.js` (mantener validaciones).
- API prod: `functions/api/*`. API local: `server.py`. Mantener comportamiento equivalente.

## Antes de deploy
- Verificar `https://www.vetashop.com.ar/api/health` responde OK.
- Probar pedido de prueba y mail.
- Confirmar que no hay secretos en `git diff`.
