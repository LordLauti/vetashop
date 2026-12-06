#!/usr/bin/env python3
import json
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

ROOT = os.path.dirname(os.path.abspath(__file__))
PORT = int(os.environ.get("PORT", "8099"))
FIRU_BASE = os.environ.get("FIRUSHOP_BASE_URL", "https://firushop.com.ar/api/v1").rstrip("/")
FIRU_KEY = os.environ.get("FIRUSHOP_API_KEY", "")


def json_bytes(obj, status=200):
    body = json.dumps(obj, ensure_ascii=False).encode()
    return status, body


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def _send_json(self, status, obj):
        body = json.dumps(obj, ensure_ascii=False).encode()
        origin = self.headers.get("Origin", "*")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Access-Control-Allow-Origin", origin)
        self.send_header("Vary", "Origin")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        origin = self.headers.get("Origin", "*")
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", origin)
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Accept")
        self.send_header("Access-Control-Max-Age", "86400")
        self.send_header("Vary", "Origin")
        self.end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/health":
            return self._send_json(200, {"ok": True, "firuConfigured": bool(FIRU_KEY)})
        if parsed.path == "/api/validate":
            return self.handle_validate(parsed)
        if parsed.path == "/api/games":
            return self.handle_games()
        return super().do_GET()

    def log_message(self, fmt, *args):
        # keep concise logs
        print(fmt % args)

    def _firu_headers(self):
        return {
            "Authorization": f"Bearer {FIRU_KEY}",
            "Accept": "application/json",
            "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
            "Accept-Language": "es-AR,es;q=0.9",
        }

    def handle_games(self):
        if not FIRU_KEY:
            return self._send_json(500, {"ok": False, "error": "FIRUSHOP_API_KEY no configurada"})
        try:
            req = Request(FIRU_BASE + "/games", headers=self._firu_headers())
            with urlopen(req, timeout=20) as res:
                data = json.loads(res.read().decode() or "{}")
            return self._send_json(200, {"ok": True, "data": data})
        except HTTPError as e:
            raw = e.read().decode(errors="ignore")
            try:
                data = json.loads(raw)
            except Exception:
                data = {"raw": raw[:500]}
            return self._send_json(e.code, {"ok": False, "error": "firushop_error", "detail": data})
        except Exception as e:
            return self._send_json(502, {"ok": False, "error": "upstream_error", "message": str(e)})

    GAME_MAP = {
        "mlbb": "mobilelegends",
        "mobilelegends": "mobilelegends",
        "freefire": "freefire3",
        "freefire3": "freefire3",
        "cod": "codmobile",
        "codmobile": "codmobile",
        "bloodstrike": "bloodestrike1",
        "bloodestrike1": "bloodestrike1",
    }

    def handle_validate(self, parsed):
        qs = parse_qs(parsed.query)
        game = (qs.get("game") or [""])[0].strip().lower()
        user_id = (qs.get("id") or qs.get("user_id") or [""])[0].strip()
        server_id = (qs.get("server") or qs.get("server_id") or [""])[0].strip()

        if not FIRU_KEY:
            return self._send_json(500, {"ok": False, "error": "missing_api_key", "message": "Falta FIRUSHOP_API_KEY en el servidor."})
        if not game or not user_id:
            return self._send_json(400, {"ok": False, "error": "missing_params", "message": "Faltan game o id."})

        firu_game = self.GAME_MAP.get(game, game)
        from urllib.parse import urlencode
        params = {"user_id": user_id}
        if server_id:
            params["server_id"] = server_id
        url = f"{FIRU_BASE}/games/{firu_game}/validate?{urlencode(params)}"
        try:
            req = Request(url, headers=self._firu_headers())
            with urlopen(req, timeout=20) as res:
                data = json.loads(res.read().decode() or "{}")
        except HTTPError as e:
            raw = e.read().decode(errors="ignore")
            try:
                data = json.loads(raw)
            except Exception:
                data = {"raw": raw[:500]}
            return self._send_json(e.code, {"ok": False, "error": "firushop_error", "detail": data})
        except (URLError, TimeoutError) as e:
            return self._send_json(502, {"ok": False, "error": "upstream_error", "message": str(e)})

        valid = bool(data.get("valid"))
        username = (data.get("username") or data.get("nick") or data.get("nickname") or "").strip()
        return self._send_json(200, {
            "ok": True,
            "valid": valid,
            "nick": username,
            "username": username,
            "game": game,
            "id": user_id,
            "server": server_id,
        })


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    print(f"VetaShop dev server on http://127.0.0.1:{PORT} (firu={'set' if FIRU_KEY else 'missing'})")
    server.serve_forever()
