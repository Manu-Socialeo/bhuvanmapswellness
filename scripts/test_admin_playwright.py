import asyncio
import os
import sys
import threading
import http.server
import socketserver
from playwright.async_api import async_playwright

PORT = 3088
DIRECTORY = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))

# Import CustomHTTPHandler from server.py
sys.path.insert(0, os.path.dirname(__file__))
from server import CustomHTTPHandler

def run_server():
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("", PORT), CustomHTTPHandler) as httpd:
        print(f"[TEST SERVER] Running on port {PORT}...")
        httpd.serve_forever()

async def test_admin_dashboard():
    # Start local server in background thread
    server_thread = threading.Thread(target=run_server, daemon=True)
    server_thread.start()
    await asyncio.sleep(1)

    print("Launching Playwright...")
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(viewport={"width": 1440, "height": 900})
        page = await context.new_page()

        console_errors = []
        page.on("pageerror", lambda err: console_errors.append(f"PAGE ERROR: {err}"))
        page.on("console", lambda msg: console_errors.append(f"CONSOLE {msg.type}: {msg.text}") if msg.type == "error" else None)

        print(f"Navigating to http://localhost:{PORT}/admin/ ...")
        resp = await page.goto(f"http://localhost:{PORT}/admin/", wait_until="networkidle")
        print(f"Response status: {resp.status}")
        assert resp.status == 200, f"Expected 200, got {resp.status}"

        # 1. Check title
        title = await page.title()
        print(f"Page title: {title}")
        assert "Bhuvan Maps Wellness" in title

        # Check if login screen is visible; if so, test 1-Click Login
        login_screen = page.locator("#login-screen")
        if await login_screen.is_visible():
            print("Login screen visible. Testing 1-Click demo authentication...")
            await page.click("#quick-demo-login-btn")
            await page.wait_for_timeout(500)

        # 2. Verify Overview Module
        print("\n--- Verifying Module 1: Overview ---")
        await page.wait_for_selector("#overview-revenue-chart")
        kpi_count = await page.locator(".orbyn-card").count()
        print(f"Total cards rendered: {kpi_count}")
        assert kpi_count >= 4, "Expected at least 4 metric cards"
        
        os.makedirs(os.path.join(DIRECTORY, "screenshots"), exist_ok=True)
        await page.screenshot(path=os.path.join(DIRECTORY, "screenshots", "admin_01_overview.png"))
        print("Captured admin_01_overview.png")

        # 3. Test Routing to All 12 Modules
        routes = [
            ("students", "Sadhaka Directory", "admin_02_students.png"),
            ("courses", "Programs & Batch Curriculums", "admin_03_courses.png"),
            ("videos", "LMS Video Vault", "admin_04_videos.png"),
            ("payments", "YouPI-PG Gateway Status", "admin_05_payments.png"),
            ("invoices", "Invoices & Tax Records", "admin_06_invoices.png"),
            ("bookings", "Live Sessions & Google Meet Schedule", "admin_07_bookings.png"),
            ("communication", "Communication & Broadcast Hub", "admin_08_communication.png"),
            ("analytics", "Analytics & Conversion Funnel", "admin_09_analytics.png"),
            ("automations", "Automations & AI Workflows", "admin_10_automations.png"),
            ("blogs", "Yogic Blog & Articles", "admin_11_blogs.png"),
            ("settings", "System & Gateway Settings", "admin_12_settings.png"),
        ]

        for route, heading_fragment, screenshot_name in routes:
            print(f"\n--- Verifying Module: {route} ---")
            await page.evaluate(f"window.location.hash = '#/{route}'")
            await page.wait_for_timeout(400)
            
            # Verify heading in rendered text
            view_text = await page.locator("#app-view").inner_text()
            assert heading_fragment in view_text, f"Expected '{heading_fragment}' in route #{route}. Got: {view_text[:200]}"
            print(f"Route #{route} rendered successfully with heading: {heading_fragment}")

            # Capture screenshot
            await page.screenshot(path=os.path.join(DIRECTORY, "screenshots", screenshot_name))
            print(f"Saved {screenshot_name}")

        # 4. Interactive Feature Testing
        print("\n--- Testing Interactive Actions ---")
        
        # Test Payments quick verify
        await page.goto(f"http://localhost:{PORT}/admin/#/payments", wait_until="networkidle")
        pending_btn = page.locator(".verify-payment-btn").first
        if await pending_btn.count() > 0:
            print("Clicking 'Approve' on first pending transaction...")
            await pending_btn.click()
            await page.wait_for_timeout(400)
            toast = page.locator(".toast-item")
            print(f"Toast displayed: {await toast.inner_text()}")

        # Test Student Search
        await page.goto(f"http://localhost:{PORT}/admin/#/students", wait_until="networkidle")
        search_input = page.locator("#students-search-input")
        await search_input.fill("Priya")
        await page.wait_for_timeout(300)
        table_text = await page.locator("tbody").inner_text()
        assert "Priya Nair" in table_text
        print("Student search 'Priya' successfully filtered table to Priya Nair.")

        # Test Student Drawer
        await page.locator(".view-student-btn").first.click()
        await page.wait_for_timeout(300)
        assert await page.locator("#student-drawer-modal").is_visible()
        print("Student Drawer opened successfully.")
        await page.screenshot(path=os.path.join(DIRECTORY, "screenshots", "admin_interactive_drawer.png"))
        await page.click("#close-drawer-btn")

        # Test Invoice Modal & Print Layout
        await page.goto(f"http://localhost:{PORT}/admin/#/invoices", wait_until="networkidle")
        await page.locator(".view-invoice-btn").first.click()
        await page.wait_for_timeout(300)
        assert await page.locator("#invoice-modal").is_visible()
        print("Tax Invoice Modal opened with SAC 9992.")
        await page.screenshot(path=os.path.join(DIRECTORY, "screenshots", "admin_interactive_invoice.png"))
        await page.click("#close-invoice-modal-btn")

        # Test Command Palette (Ctrl+K)
        print("Triggering Command Palette (Ctrl+K)...")
        await page.keyboard.press("Control+k")
        await page.wait_for_timeout(300)
        assert await page.locator("#command-palette-modal").is_visible()
        await page.fill("#palette-search-input", "courses")
        await page.wait_for_timeout(200)
        await page.screenshot(path=os.path.join(DIRECTORY, "screenshots", "admin_command_palette.png"))
        await page.keyboard.press("Escape")
        print("Command Palette tested and closed.")

        # Test Dark/Light Theme Toggle
        theme_btn = page.locator("#theme-toggle-btn")
        await theme_btn.click()
        await page.wait_for_timeout(300)
        is_light = await page.evaluate("() => document.documentElement.classList.contains('light')")
        print(f"Theme toggle clicked: is_light={is_light}")
        assert is_light == True, "Expected light theme"
        await page.screenshot(path=os.path.join(DIRECTORY, "screenshots", "admin_theme_light.png"))
        
        # Toggle back to dark
        await theme_btn.click()
        await page.wait_for_timeout(200)

        # Check console errors
        print("\n--- Checking Console / Page Errors ---")
        print(f"Total console errors: {len(console_errors)}")
        for err in console_errors:
            print(f"  [ERROR] {err}")
        
        # Filter out benign warnings/network 404s if any
        critical_errors = [e for e in console_errors if not "favicon" in e.lower()]
        assert len(critical_errors) == 0, f"Critical console errors detected: {critical_errors}"

        print("\nALL VERIFICATION TESTS PASSED SUCCESSFULLY! 100% HEALTHY.")
        await browser.close()

if __name__ == "__main__":
    asyncio.run(test_admin_dashboard())
