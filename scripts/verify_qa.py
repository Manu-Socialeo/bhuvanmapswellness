import asyncio
import http.server
import socketserver
import threading
import os
import sys
import json
from playwright.async_api import async_playwright

PORT = 3000
PUBLIC_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "public"))
SCREENSHOTS_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "screenshots"))

os.makedirs(SCREENSHOTS_DIR, exist_ok=True)

class QuietHTTPHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=PUBLIC_DIR, **kwargs)

    def log_message(self, format, *args):
        # silence standard request logs
        pass

def start_server():
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("", PORT), QuietHTTPHandler)
    server_thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    server_thread.start()
    return httpd

async def run_qa():
    print(f"Serving static site from: {PUBLIC_DIR}")
    httpd = start_server()
    print(f"Local test server running at http://localhost:{PORT}")

    results = {
        "headerInstagram": False,
        "floatingWhatsApp": False,
        "lmsPranayamaCard": False,
        "heroArchCapsule": False,
        "errors": [],
        "details": {}
    }

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        # Use high resolution desktop viewport
        context = await browser.new_context(
            viewport={"width": 1440, "height": 900},
            device_scale_factor=2
        )
        page = await context.new_page()

        page.on("console", lambda msg: results["errors"].append(f"[CONSOLE {msg.type.upper()}] {msg.text}") if msg.type in ["error"] else None)
        page.on("pageerror", lambda err: results["errors"].append(f"[UNCAUGHT] {err}"))

        try:
            print(f"Navigating to http://localhost:{PORT} ...")
            resp = await page.goto(f"http://localhost:{PORT}", wait_until="networkidle", timeout=30000)
            print(f"HTTP Status: {resp.status}")

            # Wait for React to render
            await page.wait_for_selector("nav", timeout=10000)
            print("React successfully mounted.")

            # ----------------------------------------------------
            # 1. HEADER INSTAGRAM LOGO WITH RADIAL GRADIENT
            # ----------------------------------------------------
            print("\n--- [CHECK 1] Header Instagram Logo ---")
            ig_link = page.locator("nav a[href*='instagram.com/bhuvan_maps_wellness'], header a[href*='instagram.com/bhuvan_maps_wellness']").first
            ig_exists = await ig_link.count() > 0

            if ig_exists:
                grad_info = await page.evaluate("""() => {
                    const grad = document.querySelector('#instagram-header-grad');
                    if (!grad) return null;
                    const stops = Array.from(grad.querySelectorAll('stop')).map(s => ({
                        offset: s.getAttribute('offset'),
                        stopColor: s.getAttribute('stop-color') || s.getAttribute('stopColor') || s.style.stopColor
                    }));
                    const rect = grad.parentElement.parentElement.querySelector('rect');
                    return {
                        id: grad.id,
                        cx: grad.getAttribute('cx'),
                        cy: grad.getAttribute('cy'),
                        r: grad.getAttribute('r'),
                        stops,
                        rectFill: rect ? rect.getAttribute('fill') : null
                    };
                }""")
                print("Gradient details:", json.dumps(grad_info, indent=2))

                colors = [s["stopColor"].upper() for s in grad_info.get("stops", []) if s.get("stopColor")]
                has_ffd521 = any("FFD521" in c for c in colors)
                has_f50000 = any("F50000" in c for c in colors)
                has_b900b4 = any("B900B4" in c for c in colors)
                has_4a00e0 = any("4A00E0" in c for c in colors)
                has_rect_fill = grad_info.get("rectFill") == "url(#instagram-header-grad)"

                if has_ffd521 and has_f50000 and has_b900b4 and has_4a00e0 and has_rect_fill:
                    results["headerInstagram"] = True
                    results["details"]["headerInstagram"] = {
                        "status": "PASS",
                        "gradient": grad_info
                    }
                    print("PASS: Official Instagram radial gradient verified (#FFD521 -> #F50000 -> #B900B4 -> #4A00E0) applied to rect!")
                else:
                    results["details"]["headerInstagram"] = {
                        "status": "FAIL",
                        "reason": "Missing expected gradient colors or rect fill",
                        "gradient": grad_info
                    }

                # Capture screenshots
                header_ig_path = os.path.join(SCREENSHOTS_DIR, "qa_header_instagram.png")
                await ig_link.screenshot(path=header_ig_path)
                print(f"Captured: {header_ig_path}")

                header_nav_path = os.path.join(SCREENSHOTS_DIR, "qa_header_nav.png")
                await page.locator("nav").first.screenshot(path=header_nav_path)
                print(f"Captured: {header_nav_path}")
            else:
                print("FAIL: Instagram link not found in header!")
                results["details"]["headerInstagram"] = {"status": "FAIL", "reason": "Not found"}

            # ----------------------------------------------------
            # 2. FLOATING WHATSAPP BUTTON
            # ----------------------------------------------------
            print("\n--- [CHECK 2] Floating WhatsApp Button ---")
            wa_button = page.locator("a[aria-label='Chat with Bhuvan on WhatsApp']").first
            wa_exists = await wa_button.count() > 0

            if wa_exists:
                wa_info = await wa_button.evaluate("""el => {
                    const computed = window.getComputedStyle(el);
                    const img = el.querySelector('img');
                    const pingSpan = el.querySelector('.animate-ping');
                    const dotSpan = pingSpan ? pingSpan.nextElementSibling : null;

                    return {
                        className: el.className,
                        backgroundColor: computed.backgroundColor,
                        position: computed.position,
                        bottom: computed.bottom,
                        right: computed.right,
                        imgSrc: img ? img.getAttribute('src') : null,
                        imgNaturalWidth: img ? img.naturalWidth : 0,
                        imgNaturalHeight: img ? img.naturalHeight : 0,
                        imgComplete: img ? img.complete : false,
                        hasPingSpan: !!pingSpan,
                        hasDotSpan: !!dotSpan,
                        dotBgColor: dotSpan ? window.getComputedStyle(dotSpan).backgroundColor : null
                    };
                }""")
                print("WhatsApp Button details:", json.dumps(wa_info, indent=2))

                # Check:
                # 1. renders images/whatsapp_logo.png
                # 2. no background box on wrapper (transparent background)
                # 3. hover:scale-110
                # 4. pulsing indicator
                has_wa_img = wa_info["imgSrc"] == "images/whatsapp_logo.png" and wa_info["imgNaturalWidth"] > 0
                has_transparent_bg = wa_info["backgroundColor"] == "rgba(0, 0, 0, 0)" and "bg-emerald-" not in wa_info["className"] and "bg-green-" not in wa_info["className"]
                has_hover_scale = "hover:scale-110" in wa_info["className"]
                has_pulse = wa_info["hasPingSpan"] and wa_info["hasDotSpan"]

                if has_wa_img and has_transparent_bg and has_hover_scale and has_pulse:
                    results["floatingWhatsApp"] = True
                    results["details"]["floatingWhatsApp"] = {
                        "status": "PASS",
                        "wa_info": wa_info
                    }
                    print("PASS: Floating WhatsApp button renders images/whatsapp_logo.png without background box, with hover scale and pulsing indicator!")
                else:
                    results["details"]["floatingWhatsApp"] = {
                        "status": "FAIL",
                        "checks": {
                            "has_wa_img": has_wa_img,
                            "has_transparent_bg": has_transparent_bg,
                            "has_hover_scale": has_hover_scale,
                            "has_pulse": has_pulse
                        },
                        "wa_info": wa_info
                    }
                    print("FAIL in WhatsApp button verification:", results["details"]["floatingWhatsApp"]["checks"])

                wa_path = os.path.join(SCREENSHOTS_DIR, "qa_floating_whatsapp.png")
                await wa_button.screenshot(path=wa_path)
                print(f"Captured: {wa_path}")
            else:
                print("FAIL: Floating WhatsApp button not found!")
                results["details"]["floatingWhatsApp"] = {"status": "FAIL", "reason": "Not found"}

            # ----------------------------------------------------
            # 3. LMS PRANAYAMA CARD (images/lms_vid_03.jpg)
            # ----------------------------------------------------
            print("\n--- [CHECK 3] LMS Pranayama Card (lms_vid_03.jpg) ---")
            lms_section = page.locator("#lms")
            await lms_section.scroll_into_view_if_needed()
            await page.wait_for_timeout(800)

            pranayama_img = page.locator("img[src='images/lms_vid_03.jpg']").first
            pranayama_exists = await pranayama_img.count() > 0

            if pranayama_exists:
                img_info = await pranayama_img.evaluate("""img => {
                    const card = img.closest('.group') || img.parentElement;
                    const comp = window.getComputedStyle(img);
                    return {
                        src: img.getAttribute('src'),
                        naturalWidth: img.naturalWidth,
                        naturalHeight: img.naturalHeight,
                        complete: img.complete,
                        objectFit: comp.objectFit,
                        objectPosition: comp.objectPosition,
                        aspectRatio: img.naturalWidth / img.naturalHeight,
                        cardTitle: card ? card.querySelector('h3, h4')?.textContent?.trim() : null,
                        level: card ? card.querySelector('span')?.textContent?.trim() : null
                    };
                }""")
                print("LMS Pranayama Card details:", json.dumps(img_info, indent=2))

                is_img_valid = img_info["complete"] and img_info["naturalWidth"] > 0
                if is_img_valid:
                    results["lmsPranayamaCard"] = True
                    results["details"]["lmsPranayamaCard"] = {
                        "status": "PASS",
                        "img_info": img_info
                    }
                    print(f"PASS: LMS Pranayama Card loaded successfully ({img_info['naturalWidth']}x{img_info['naturalHeight']}, aspect ratio {img_info['aspectRatio']:.2f})!")
                else:
                    results["details"]["lmsPranayamaCard"] = {
                        "status": "FAIL",
                        "reason": "Image failed to load or has 0 dimensions",
                        "img_info": img_info
                    }

                card_locator = pranayama_img.locator("xpath=./ancestor::div[contains(@class, 'group')][1]")
                lms_card_path = os.path.join(SCREENSHOTS_DIR, "qa_lms_pranayama_card.png")
                if await card_locator.count() > 0:
                    await card_locator.screenshot(path=lms_card_path)
                else:
                    await pranayama_img.screenshot(path=lms_card_path)
                print(f"Captured: {lms_card_path}")

                lms_grid_path = os.path.join(SCREENSHOTS_DIR, "qa_lms_grid.png")
                grid_locator = page.locator("#lms .grid").first
                if await grid_locator.count() > 0:
                    await grid_locator.screenshot(path=lms_grid_path)
                    print(f"Captured: {lms_grid_path}")
            else:
                print("FAIL: img[src='images/lms_vid_03.jpg'] not found!")
                results["details"]["lmsPranayamaCard"] = {"status": "FAIL", "reason": "Not found"}

            # ----------------------------------------------------
            # 4. HERO SECTION ARCH CAPSULE
            # ----------------------------------------------------
            print("\n--- [CHECK 4] Hero Section Arch Capsule ---")
            await page.locator("#home, section").first.scroll_into_view_if_needed()
            await page.wait_for_timeout(500)

            hero_img = page.locator("img[src*='hero_bhuvan_meditation.jpg']").first
            hero_exists = await hero_img.count() > 0

            if hero_exists:
                hero_info = await hero_img.evaluate("""img => {
                    const arch = img.closest('.arch-hero');
                    const compArch = arch ? window.getComputedStyle(arch) : null;
                    const compImg = window.getComputedStyle(img);
                    return {
                        src: img.getAttribute('src'),
                        naturalWidth: img.naturalWidth,
                        naturalHeight: img.naturalHeight,
                        complete: img.complete,
                        hasArchParent: !!arch,
                        borderRadius: compArch ? compArch.borderRadius : null,
                        objectFit: compImg.objectFit,
                        objectPosition: compImg.objectPosition
                    };
                }""")
                print("Hero Arch details:", json.dumps(hero_info, indent=2))

                if hero_info["complete"] and hero_info["naturalWidth"] > 0 and hero_info["hasArchParent"]:
                    results["heroArchCapsule"] = True
                    results["details"]["heroArchCapsule"] = {
                        "status": "PASS",
                        "hero_info": hero_info
                    }
                    print("PASS: Hero section arch capsule displays authentic meditation photo!")
                else:
                    results["details"]["heroArchCapsule"] = {
                        "status": "FAIL",
                        "reason": "Hero photo not loaded or not inside .arch-hero",
                        "hero_info": hero_info
                    }

                hero_arch_path = os.path.join(SCREENSHOTS_DIR, "qa_hero_arch_capsule.png")
                arch_locator = hero_img.locator("xpath=./ancestor::div[contains(@class, 'arch-hero')][1]")
                if await arch_locator.count() > 0:
                    await arch_locator.screenshot(path=hero_arch_path)
                else:
                    await hero_img.screenshot(path=hero_arch_path)
                print(f"Captured: {hero_arch_path}")
            else:
                print("FAIL: img[src*='hero_bhuvan_meditation.jpg'] not found!")
                results["details"]["heroArchCapsule"] = {"status": "FAIL", "reason": "Not found"}

            # Full page screenshot
            fullpage_path = os.path.join(SCREENSHOTS_DIR, "qa_local_fullpage.png")
            await page.screenshot(path=fullpage_path, full_page=True)
            print(f"Captured full page: {fullpage_path}")

        except Exception as ex:
            print(f"EXCEPTION during run_qa: {ex}")
            results["errors"].append(str(ex))
        finally:
            await browser.close()
            httpd.shutdown()
            print("Server and browser shut down.")

    print("\n" + "="*50)
    print("FINAL QA RESULTS:")
    for k, v in results.items():
        if k != "details" and k != "errors":
            print(f"  {k}: {'PASS' if v else 'FAIL'}")
    print(f"  Total console errors: {len(results['errors'])}")
    print("="*50 + "\n")

    return results

if __name__ == "__main__":
    asyncio.run(run_qa())
