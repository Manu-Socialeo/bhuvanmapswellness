import http.server
import socketserver
import os
import json

PORT = 3000
DIRECTORY = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))

class CustomHTTPHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def do_GET(self):
        for route in ["admin", "blogs", "classes", "gallery", "terms", "privacy"]:
            if self.path == f"/{route}":
                self.send_response(301)
                self.send_header("Location", f"/{route}/")
                self.end_headers()
                return

            if self.path.startswith(f"/{route}/"):
                rel_path = self.path[len(f"/{route}/"):]
                self.path = f"/public/{route}/" + (rel_path if rel_path else "index.html")
                break

        if self.path.startswith("/api/admin/login"):
            auth_header = self.headers.get("Authorization", "")
            if auth_header:
                resp = {
                    "authenticated": True,
                    "user": {
                        "id": "admin_root_01",
                        "email": "admin@bhuvanwellness.com",
                        "full_name": "Bhuvan H L",
                        "role": "superadmin"
                    }
                }
                code = 200
            else:
                resp = {"authenticated": False, "error": "Unauthorized"}
                code = 401
            body = json.dumps(resp).encode("utf-8")
            self.send_response(code)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(body)
            return

        if self.path.startswith("/api/blogs"):
            from urllib.parse import urlparse, parse_qs
            parsed = urlparse(self.path)
            params = parse_qs(parsed.query)
            slug = params.get("slug", [None])[0]
            cat = params.get("category", [None])[0]
            search = params.get("search", [None])[0]

            articles_path = os.path.join(DIRECTORY, "public", "data", "articles.json")
            if not os.path.exists(articles_path):
                articles_path = os.path.join(DIRECTORY, "data", "articles.json")

            with open(articles_path, "r", encoding="utf-8") as f:
                articles = json.load(f)

            if slug:
                article = next((a for a in articles if a["slug"] == slug), None)
                if article:
                    resp = {"success": True, "article": article, "source": "LocalMock"}
                    code = 200
                else:
                    resp = {"success": False, "error": "Article not found", "slug": slug}
                    code = 404
            else:
                filtered = articles
                if cat and cat != "all":
                    filtered = [a for a in filtered if a.get("categorySlug") == cat or a.get("category").lower() == cat.lower()]
                if search:
                    q = search.lower()
                    filtered = [a for a in filtered if q in a["title"].lower() or q in a["summary"].lower()]
                resp = {"success": True, "total": len(filtered), "articles": filtered, "source": "LocalMock"}
                code = 200

            body = json.dumps(resp).encode("utf-8")
            self.send_response(code)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(body)
            return

        # Fallback to standard static file serving
        return super().do_GET()

    def do_POST(self):
        if self.path.startswith("/api/admin/login"):
            content_length = int(self.headers.get("Content-Length", 0))
            post_data = self.rfile.read(content_length)
            resp = {
                "success": True,
                "token": "mock-jwt-token-superadmin-2026",
                "user": {
                    "id": "admin_root_01",
                    "email": "admin@bhuvanwellness.com",
                    "full_name": "Bhuvan H L",
                    "role": "superadmin"
                }
            }
            body = json.dumps(resp).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(body)
            return

        if self.path.startswith("/api/"):
            content_length = int(self.headers.get("Content-Length", 0))
            post_data = self.rfile.read(content_length)
            
            response = {
                "success": True,
                "message": "Registration received successfully",
                "status": "confirmed"
            }
            body = json.dumps(response).encode("utf-8")
            
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(body)
        else:
            self.send_error(404, "Endpoint not found")

    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

if __name__ == "__main__":
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("", PORT), CustomHTTPHandler) as httpd:
        print(f"Serving Bhuvan Maps Wellness on http://localhost:{PORT} from {DIRECTORY}")
        httpd.serve_forever()
