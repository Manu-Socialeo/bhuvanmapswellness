import asyncio
import http.server
import socketserver
import threading
import os
import json
from urllib.parse import urlparse
from playwright.async_api import async_playwright

PORT = 8098
ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
PUBLIC_DIR = os.path.join(ROOT_DIR, "public")

# Parse _headers
def load_headers_map():
    with open(os.path.join(ROOT_DIR, "_headers"), "r", encoding="utf-8") as f:
        lines = f.readlines()
    rules = {}
    curr = None
    for line in lines:
        s = line.rstrip()
        if not s or s.startswith("#"):
            continue
        if not line.startswith(" ") and not line.startswith("\t"):
            curr = s
            rules[curr] = {}
        elif curr:
            k, v = s.strip().split(":", 1)
            rules[curr][k.strip()] = v.strip()
    return rules

RULES = load_headers_map()

class HardenedHTTPHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT_DIR, **kwargs)

    def end_headers(self):
        # Match rules and let specific rules overwrite general rules
        path = getattr(self, '_orig_path', self.path).split("?")[0]
        merged = dict(RULES.get("/*", {}))
        
        if path.startswith("/images/"):
            merged.update(RULES.get("/images/*", {}))
        elif path.startswith("/api/"):
            merged.update(RULES.get("/api/*", {}))
        elif path in RULES:
            merged.update(RULES[path])
            
        for k, v in merged.items():
            self.send_header(k, v)
                
        super().end_headers()

    def do_GET(self):
        self._orig_path = self.path
        # Clean route rewrites to match Cloudflare Pages routing
        if self.path == "/" or self.path == "/index.html":
            self.path = "/public/index.html"
        elif self.path.startswith("/admin"):
            if self.path == "/admin":
                self.send_response(301)
                self.send_header("Location", "/admin/")
                self.end_headers()
                return
            rel = self.path[len("/admin/"):]
            self.path = "/public/admin/" + (rel if rel else "index.html")
        elif self.path.startswith("/blogs"):
            if self.path == "/blogs":
                self.send_response(301)
                self.send_header("Location", "/blogs/")
                self.end_headers()
                return
            rel = self.path[len("/blogs/"):]
            self.path = "/public/blogs/" + (rel if rel else "index.html")
        elif self.path.startswith("/classes"):
            if self.path == "/classes":
                self.send_response(301)
                self.send_header("Location", "/classes/")
                self.end_headers()
                return
            rel = self.path[len("/classes/"):]
            self.path = "/public/classes/" + (rel if rel else "index.html")
        elif self.path.startswith("/gallery"):
            if self.path == "/gallery":
                self.send_response(301)
                self.send_header("Location", "/gallery/")
                self.end_headers()
                return
            rel = self.path[len("/gallery/"):]
            self.path = "/public/gallery/" + (rel if rel else "index.html")
        elif self.path.startswith("/privacy"):
            if self.path == "/privacy":
                self.send_response(301)
                self.send_header("Location", "/privacy/")
                self.end_headers()
                return
            rel = self.path[len("/privacy/"):]
            self.path = "/public/privacy/" + (rel if rel else "index.html")
        elif self.path.startswith("/terms"):
            if self.path == "/terms":
                self.send_response(301)
                self.send_header("Location", "/terms/")
                self.end_headers()
                return
            rel = self.path[len("/terms/"):]
            self.path = "/public/terms/" + (rel if rel else "index.html")
        elif self.path.startswith("/images/"):
            self.path = "/public" + self.path
        elif self.path.startswith("/js/"):
            self.path = "/public" + self.path
        elif self.path.startswith("/data/"):
            self.path = "/public" + self.path
            
        super().do_GET()

def start_server():
    server = socketserver.TCPServer(("127.0.0.1", PORT), HardenedHTTPHandler)
    server.serve_forever()

async def run_browser_tests():
    print(f"Launching Playwright to test security headers on http://127.0.0.1:{PORT} ...")
    pages_to_test = [
        "/",
        "/classes/",
        "/blogs/",
        "/gallery/",
        "/privacy/",
        "/terms/",
        "/admin/"
    ]
    
    csp_violations = []
    page_errors = []

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context()
        page = await context.new_page()

        # Listen for CSP violations
        await page.add_init_script("""
            window.addEventListener('securitypolicyviolation', (e) => {
                console.error('CSP_VIOLATION: Directive ' + e.effectiveDirective + ' blocked ' + e.blockedURI);
            });
        """)

        page.on("pageerror", lambda err: page_errors.append(str(err)))
        page.on("console", lambda msg: csp_violations.append(msg.text) if "CSP_VIOLATION" in msg.text else None)

        for route in pages_to_test:
            url = f"http://127.0.0.1:{PORT}{route}"
            print(f"Testing route: {route} ...")
            resp = await page.goto(url, wait_until="domcontentloaded", timeout=15000)
            headers = resp.headers
            print(f"  Status: {resp.status}")
            print(f"  HSTS: {headers.get('strict-transport-security')}")
            print(f"  X-Frame-Options: {headers.get('x-frame-options')}")
            print(f"  X-Content-Type-Options: {headers.get('x-content-type-options')}")
            print(f"  Referrer-Policy: {headers.get('referrer-policy')}")
            print(f"  COOP: {headers.get('cross-origin-opener-policy')}")
            print(f"  CORP: {headers.get('cross-origin-resource-policy')}")
            print(f"  CSP: {headers.get('content-security-policy')[:60]}...")
            
            # Brief wait for any delayed scripts
            await page.wait_for_timeout(1000)

        # Also test static image headers
        img_resp = await page.goto(f"http://127.0.0.1:{PORT}/images/favicon.png")
        print(f"Testing image /images/favicon.png ...")
        print(f"  CORP: {img_resp.headers.get('cross-origin-resource-policy')}")
        assert img_resp.headers.get('cross-origin-resource-policy') == 'cross-origin'

        await browser.close()

    print("\n--- TEST SUMMARY ---")
    print(f"CSP Violations: {len(csp_violations)}")
    for v in csp_violations:
        print(f"  [CSP VIOLATION]: {v}")
    print(f"Page Errors: {len(page_errors)}")
    for e in page_errors:
        print(f"  [ERROR]: {e}")

    if len(csp_violations) > 0:
        raise RuntimeError("CSP violations detected during test!")
    print("ALL RUNTIME SECURITY TESTS PASSED PERFECTLY WITH ZERO CSP VIOLATIONS!")

def main():
    t = threading.Thread(target=start_server, daemon=True)
    t.start()
    print(f"Started hardened local server on port {PORT}")
    asyncio.run(run_browser_tests())

if __name__ == "__main__":
    main()
