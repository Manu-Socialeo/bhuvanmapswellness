import asyncio
import http.server
import socketserver
import threading
import os
import sys
from playwright.async_api import async_playwright

PORT = 8765
DIRECTORY = os.path.abspath(os.path.dirname(__file__) + "/..")

class ThreadingHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)
    def log_message(self, format, *args):
        pass # suppress request noise

def start_server():
    server = ThreadingHTTPServer(("", PORT), Handler)
    server_thread = threading.Thread(target=server.serve_forever)
    server_thread.daemon = True
    server_thread.start()
    return server

async def run_tests():
    print("=" * 70)
    print("YOPI-PG GATEWAY AUDIT & PLAYWRIGHT TEST SUITE")
    print("Bhuvan Maps Wellness - 0% Fee Payment Architecture Verification")
    print("=" * 70)
    
    server = start_server()
    print(f"[*] Local test HTTP server running at http://localhost:{PORT}")
    
    os.makedirs(os.path.join(DIRECTORY, "screenshots"), exist_ok=True)
    
    audit_results = {}
    
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(
            permissions=["clipboard-read", "clipboard-write"],
            viewport={"width": 1280, "height": 900}
        )
        page = await context.new_page()
        
        console_logs = []
        page.on("console", lambda msg: console_logs.append(f"[{msg.type}] {msg.text}"))
        page.on("pageerror", lambda err: print(f"PAGE ERROR: {err}"))
        
        print(f"[*] Navigating to http://localhost:{PORT}/index.html ...")
        resp = await page.goto(f"http://localhost:{PORT}/index.html", wait_until="networkidle")
        assert resp.status == 200, f"Failed to load page: status {resp.status}"
        print("    Page loaded successfully (HTTP 200).")
        
        # Setup clipboard tracking
        await page.evaluate("""() => {
            window.copiedValues = [];
            
            // Intercept clipboard
            if (navigator.clipboard) {
                const origWrite = navigator.clipboard.writeText.bind(navigator.clipboard);
                navigator.clipboard.writeText = async (text) => {
                    window.copiedValues.push(text);
                    return origWrite(text);
                };
            }
        }""")
        
        # Test 1: Open registration modal for 1-month plan
        print("\n--- TEST 1: Open Registration Modal for 1-Month Plan ---")
        # Click 1-Month Plan button directly
        await page.click("#btn-choose-plan-1m")
        await page.wait_for_selector("#payment-amount-display", timeout=5000)
        
        # Verify 1-month plan is active
        plan_1m = page.locator("#plan-btn-1-month")
        await plan_1m.click()
        await page.wait_for_timeout(300)
        
        amount_text = await page.locator("#payment-amount-display").inner_text()
        print(f"    1-Month Plan Display: '{amount_text}'")
        assert "2000" in amount_text or "2,000" in amount_text, f"Unexpected amount: {amount_text}"
        audit_results["1_month_plan_selection"] = "PASSED"
        
        # Verify QR Code renders cleanly
        print("\n--- TEST 2: QR Code Rendering & Fallback ---")
        qr_img = page.locator("#payment-qr-image")
        await page.wait_for_selector("#payment-qr-image", state="visible")
        
        qr_src = await qr_img.get_attribute("src")
        print(f"    Official QR src: '{qr_src}'")
        assert "images/payment_qr.png?v=3" in qr_src, f"Expected official QR image, got: {qr_src}"
        
        await page.wait_for_function("""() => {
            const img = document.getElementById('payment-qr-image');
            return img && img.complete && img.naturalWidth > 0;
        }""", timeout=8000)
        
        is_loaded = await page.evaluate("""() => {
            const img = document.getElementById('payment-qr-image');
            return img && img.complete && img.naturalWidth > 0;
        }""")
        print(f"    Official QR loaded cleanly (naturalWidth > 0): {is_loaded}")
        assert is_loaded, "Official payment QR failed to load cleanly!"
        audit_results["official_qr_rendering"] = "PASSED"
        
        # Test Dynamic Amount toggle
        btn_dynamic = page.locator("#btn-qr-dynamic")
        await btn_dynamic.click()
        await page.wait_for_timeout(300)
        dynamic_src = await qr_img.get_attribute("src")
        print(f"    Dynamic QR src: '{dynamic_src[:80]}...'")
        import urllib.parse
        unquoted = urllib.parse.unquote(dynamic_src)
        assert "api.qrserver.com" in dynamic_src and "bhuvanhl2000-2@okhdfcbank" in unquoted, "Dynamic QR URL generation failed!"
        assert "am=2000" in unquoted, "Dynamic amount not found in dynamic QR URL!"
        assert "aid=uGICAgICNy5jEWw" in unquoted, "Merchant AID missing from dynamic QR URL!"
        audit_results["dynamic_qr_generation"] = "PASSED"
        
        # Switch back to official QR
        await page.locator("#btn-qr-official").click()
        await page.wait_for_timeout(200)
        
        # Screenshot 1-month plan modal
        await page.screenshot(path=os.path.join(DIRECTORY, "screenshots", "test_youpi_1month_modal.png"))
        print("    Saved screenshot to screenshots/test_youpi_1month_modal.png")
        
        # Test 2: Switch to 3-month plan
        print("\n--- TEST 3: Switch to 3-Month Plan ---")
        plan_3m = page.locator("#plan-btn-3-month")
        await plan_3m.click()
        await page.wait_for_timeout(300)
        
        amount_3m_text = await page.locator("#payment-amount-display").inner_text()
        print(f"    3-Month Plan Display: '{amount_3m_text}'")
        assert "5000" in amount_3m_text or "5,000" in amount_3m_text, f"Unexpected amount: {amount_3m_text}"
        audit_results["3_month_plan_selection"] = "PASSED"
        
        # Test Dynamic Amount with 3-Month Plan
        await btn_dynamic.click()
        await page.wait_for_timeout(300)
        dynamic_3m_src = await qr_img.get_attribute("src")
        print(f"    3-Month Dynamic QR src: '{dynamic_3m_src[:80]}...'")
        unquoted_3m = urllib.parse.unquote(dynamic_3m_src)
        assert "am=5000" in unquoted_3m, f"Expected am=5000 in dynamic QR, got {dynamic_3m_src}"
        assert "aid=uGICAgICNy5jEWw" in unquoted_3m, f"Expected AID in dynamic QR, got {dynamic_3m_src}"
        
        # Switch back to official QR
        await page.locator("#btn-qr-official").click()
        await page.wait_for_timeout(200)
        
        await page.screenshot(path=os.path.join(DIRECTORY, "screenshots", "test_youpi_3month_modal.png"))
        print("    Saved screenshot to screenshots/test_youpi_3month_modal.png")
        
        # Test 4: 1-Tap Universal Intent Deep-Linking
        print("\n--- TEST 4: 1-Tap Universal Intent Deep-Linking ---")
        
        # 4a. Google Pay
        await page.click("#btn-pay-gpay")
        gpay_uri = await page.evaluate("window.__lastYouPiIntent")
        print(f"    Google Pay Intent URI:\n      {gpay_uri}")
        assert gpay_uri.startswith("gpay://upi/pay"), f"Expected gpay://upi/pay, got {gpay_uri}"
        assert "pa=bhuvanhl2000-2@okhdfcbank" in gpay_uri, "VPA missing from GPay URI"
        assert "pn=Bhuvan%20HL" in gpay_uri, "Payee name missing from GPay URI"
        assert "aid=uGICAgICNy5jEWw" in gpay_uri, "Merchant AID missing from GPay URI"
        assert "cu=INR" in gpay_uri, "Currency missing from GPay URI"
        assert "tr=youpi_" in gpay_uri, "Transaction reference missing from GPay URI"
        audit_results["intent_gpay"] = "PASSED"
        
        # 4b. PhonePe
        await page.click("#btn-pay-phonepe")
        phonepe_uri = await page.evaluate("window.__lastYouPiIntent")
        print(f"    PhonePe Intent URI:\n      {phonepe_uri}")
        assert phonepe_uri.startswith("phonepe://pay"), f"Expected phonepe://pay, got {phonepe_uri}"
        assert "pa=bhuvanhl2000-2@okhdfcbank" in phonepe_uri, "VPA missing from PhonePe URI"
        assert "aid=uGICAgICNy5jEWw" in phonepe_uri, "Merchant AID missing from PhonePe URI"
        audit_results["intent_phonepe"] = "PASSED"
        
        # 4c. Paytm
        await page.click("#btn-pay-paytm")
        paytm_uri = await page.evaluate("window.__lastYouPiIntent")
        print(f"    Paytm Intent URI:\n      {paytm_uri}")
        assert paytm_uri.startswith("paytmmp://pay"), f"Expected paytmmp://pay, got {paytm_uri}"
        assert "pa=bhuvanhl2000-2@okhdfcbank" in paytm_uri, "VPA missing from Paytm URI"
        assert "aid=uGICAgICNy5jEWw" in paytm_uri, "Merchant AID missing from Paytm URI"
        audit_results["intent_paytm"] = "PASSED"
        
        # 4d. Universal Any UPI
        await page.click("#btn-pay-upi")
        upi_uri = await page.evaluate("window.__lastYouPiIntent")
        print(f"    Universal UPI Intent URI:\n      {upi_uri}")
        assert upi_uri.startswith("upi://pay"), f"Expected upi://pay, got {upi_uri}"
        assert "pa=bhuvanhl2000-2@okhdfcbank" in upi_uri, "VPA missing from Any UPI URI"
        assert "aid=uGICAgICNy5jEWw" in upi_uri, "Merchant AID missing from Any UPI URI"
        audit_results["intent_universal_upi"] = "PASSED"
        
        # Test 5: Copy-to-Clipboard for UPI ID and Bank Account
        print("\n--- TEST 5: Copy-to-Clipboard ---")
        
        # 5a. Copy UPI
        btn_copy_upi = page.locator("#btn-copy-upi")
        await btn_copy_upi.click()
        await page.wait_for_timeout(200)
        btn_upi_label = await btn_copy_upi.inner_text()
        print(f"    Copy UPI button label: '{btn_upi_label}'")
        assert "Copied" in btn_upi_label, f"Expected '✓ Copied', got {btn_upi_label}"
        
        copied_vpa = await page.evaluate("window.copiedValues[window.copiedValues.length - 1]")
        print(f"    Copied UPI value: '{copied_vpa}'")
        assert copied_vpa == "bhuvanhl2000-2@okhdfcbank", f"Expected bhuvanhl2000-2@okhdfcbank, got {copied_vpa}"
        audit_results["copy_upi_vpa"] = "PASSED"
        
        # 5b. Copy Bank A/C
        btn_copy_bank = page.locator("#btn-copy-bank")
        await btn_copy_bank.click()
        await page.wait_for_timeout(200)
        btn_bank_label = await btn_copy_bank.inner_text()
        print(f"    Copy Bank button label: '{btn_bank_label}'")
        assert "Copied" in btn_bank_label, f"Expected '✓ Copied', got {btn_bank_label}"
        
        copied_ac = await page.evaluate("window.copiedValues[window.copiedValues.length - 1]")
        print(f"    Copied Bank A/C value: '{copied_ac}'")
        assert copied_ac == "17162010035300", f"Expected 17162010035300, got {copied_ac}"
        audit_results["copy_bank_ac"] = "PASSED"
        
        # 5c. Copy IFSC
        btn_copy_ifsc = page.locator("#btn-copy-ifsc")
        await btn_copy_ifsc.click()
        await page.wait_for_timeout(200)
        btn_ifsc_label = await btn_copy_ifsc.inner_text()
        print(f"    Copy IFSC button label: '{btn_ifsc_label}'")
        assert "Copied" in btn_ifsc_label, f"Expected '✓ Copied', got {btn_ifsc_label}"
        
        copied_ifsc = await page.evaluate("window.copiedValues[window.copiedValues.length - 1]")
        print(f"    Copied IFSC value: '{copied_ifsc}'")
        assert copied_ifsc == "CNRB0011716", f"Expected CNRB0011716, got {copied_ifsc}"
        audit_results["copy_ifsc"] = "PASSED"
        
        # Test 6: Form Submission and WhatsApp Confirmation Route
        print("\n--- TEST 6: Form Submission & WhatsApp Routing ---")
        
        # Fill required fields using explicit IDs
        await page.fill("#input-fullname", "Bhavana Sharma")
        await page.fill("#input-age", "29")
        await page.fill("#input-weight", "58")
        await page.fill("#input-whatsapp", "+91 9876543210")
        await page.fill("#textarea-goal", "Posture alignment, deep relaxation, improving stamina")
        await page.fill("#input-utr", "UTR987654321012")
        
        # Intercept window.open for WhatsApp verification
        await page.evaluate("""() => {
            window.lastOpenedUrl = null;
            window.open = (url) => { window.lastOpenedUrl = url; return null; };
        }""")
        
        await page.click("#btn-submit-registration")
        await page.wait_for_timeout(500)
        
        # Verify confirmation modal appeared
        conf_header = page.locator("h3:has-text('Registration Received!')")
        assert await conf_header.count() > 0, "Registration confirmation screen did not appear!"
        print("    Registration confirmation header verified.")
        
        # Click WhatsApp button
        await page.click("#btn-whatsapp-confirm")
        wa_url = await page.evaluate("window.lastOpenedUrl")
        print(f"    Dispatched WhatsApp URL:\n      {wa_url}")
        assert "https://wa.me/916364215251" in wa_url, f"Expected WhatsApp to 916364215251, got {wa_url}"
        assert "UTR987654321012" in wa_url, "UTR not found in WhatsApp confirmation text"
        assert "Bhavana%20Sharma" in wa_url or "Bhavana Sharma" in wa_url, "Name missing from WhatsApp text"
        audit_results["whatsapp_confirmation"] = "PASSED"
        
        await page.screenshot(path=os.path.join(DIRECTORY, "screenshots", "test_youpi_confirmation.png"))
        print("    Saved screenshot to screenshots/test_youpi_confirmation.png")
        
        await browser.close()
        
    print("\n" + "=" * 70)
    print("AUDIT SUMMARY:")
    all_passed = True
    for test, status in audit_results.items():
        print(f"  - {test:<30}: {status}")
        if status != "PASSED":
            all_passed = False
            
    print("=" * 70)
    if all_passed:
        print("[SUCCESS] All YouPI-PG Gateway and payment audit tests passed 100%!")
    else:
        print("[FAILURE] Some audit tests failed.")
        sys.exit(1)

if __name__ == "__main__":
    asyncio.run(run_tests())
