"""Run Dino Team with: python3 server.py

Python handles requests and tasks. JavaScript draws the 3D dinosaurs.
"""

import argparse
import json
import os
import secrets
import urllib.parse
import urllib.request
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

from team import Team

HERE = Path(__file__).resolve().parent

# Load .env file
env_file = HERE / ".env"
if env_file.exists():
    for line in env_file.read_text().splitlines():
        if "=" in line and not line.startswith("#"):
            key, value = line.split("=", 1)
            os.environ[key.strip()] = value.strip()


def make_server(port=4832, team=None):
    team = team or Team(HERE)
    token = secrets.token_hex(24)

    class Handler(BaseHTTPRequestHandler):
        def reply(self, status, value, content_type="application/json"):
            data = json.dumps(value).encode() if content_type == "application/json" else value
            self.send_response(status)
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("X-Frame-Options", "DENY")
            self.send_header("Content-Security-Policy", "default-src 'self'; script-src 'self' 'unsafe-inline'; "
                             "style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; "
                             "object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'")
            self.end_headers()
            self.wfile.write(data)

        def do_GET(self):
            self.handle_request(False)

        def do_POST(self):
            self.handle_request(True)

        def handle_request(self, writing):
            port = self.server.server_port
            hosts = {f"127.0.0.1:{port}", f"localhost:{port}"}
            if self.headers.get("Host") not in hosts:
                return self.reply(403, {"error": "Local access only."})
            route = urlsplit(self.path).path
            try:
                if writing:
                    size = int(self.headers.get("Content-Length", "0"))
                    if not 0 <= size <= 20000:
                        return self.reply(413, {"error": "Task is too long."})
                    data = json.loads(self.rfile.read(size) or b"{}")
                    if not isinstance(data, dict):
                        raise ValueError("Send a JSON object.")
                    # Task viewing and git sharing don't need a token; only task creation and stopping do.
                    if route not in ("/api/tasks/files", "/api/tasks/file", "/api/tasks/open", "/api/tasks/git"):
                        if not secrets.compare_digest(self.headers.get("X-Dino-Token", ""), token):
                            return self.reply(403, {"error": "Refresh the app before starting a task."})
                        origin = self.headers.get("Origin")
                        if origin and origin not in {"http://" + host for host in hosts}:
                            return self.reply(403, {"error": "Local access only."})
                    return self.reply(201 if route in ("/api/tasks", "/api/practice", "/api/tasks/git") else 200, team.request(route, data))
                if route == "/api/state":
                    return self.reply(200, dict(team.state(), token=token))
                if route == "/api/health":
                    return self.reply(200, team.health())
                if route == "/api/tasks/export":
                    data = team.export_tasks()
                    self.send_response(200)
                    self.send_header("Content-Type", "application/zip")
                    self.send_header("Content-Disposition", "attachment; filename=dino-tasks.zip")
                    self.send_header("Content-Length", str(len(data)))
                    self.end_headers()
                    self.wfile.write(data)
                    return
                name = "index.html" if route == "/" else route.lstrip("/")
                allowed = {"index.html", "app.js", "office.js", "dinos.js", "style.css",
                           "office-standalone.html",
                           "vendor/three.js", "vendor/three.core.js",
                           "office-v2/index.html", "office-v2/kawaii-dino.js",
                           "office-v3/index.html", "office-v3/kawaii-dino.js",
                           "vendor/addons/controls/OrbitControls.js",
                           "vendor/addons/geometries/RoundedBoxGeometry.js",
                           "vendor/addons/effects/OutlineEffect.js"}
                if name not in allowed:
                    return self.reply(404, {"error": "Not found."})
                file = HERE / "public" / name
                kind = "text/javascript" if file.suffix == ".js" else "text/css" if file.suffix == ".css" else "text/html"
                return self.reply(200, file.read_bytes(), kind)
            except (ValueError, OSError, KeyError) as error:
                return self.reply(400, {"error": str(error)})

    server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    server.team = team
    return server


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Run the Dino Team Python app")
    parser.add_argument("--port", type=int, default=int(os.environ.get("PORT", "4832")))
    parser.add_argument("--open", action="store_true")
    args = parser.parse_args()
    server = make_server(args.port)
    url = f"http://127.0.0.1:{server.server_port}"
    print(f"Dino Team Python server: {url}", flush=True)
    if args.open:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.team.close()
        server.server_close()
