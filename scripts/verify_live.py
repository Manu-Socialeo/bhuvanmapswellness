import asyncio
from playwright.async_api import async_playwright

async def check_live():
    print("Checking live deployment: https://bhuvan-maps-wellness.pages.dev ...")
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page(viewport={"width": 1440, "height": 900}, device_scale_factor=2)
        try:
            resp = await page.goto("https://bhuvan-maps-wellness.pages.dev", wait_until="networkidle", timeout=30000)
            print("Live HTTP Status:", resp.status)
            await page.wait_for_selector("nav", timeout=10000)
            
            # Check Instagram
            grad = await page.evaluate("() => !!document.querySelector('#instagram-header-grad')")
            print("Live has #instagram-header-grad:", grad)
            
            # Check WhatsApp
            wa = await page.evaluate("() => !!document.querySelector('img[src*=\"whatsapp_logo.png\"]')")
            print("Live has whatsapp_logo.png:", wa)
            
            # Check LMS vid 3
            lms3 = await page.evaluate("() => !!document.querySelector('img[src*=\"lms_vid_03.jpg\"]')")
            print("Live has lms_vid_03.jpg:", lms3)
            
            # Check hero
            hero = await page.evaluate("() => !!document.querySelector('img[src*=\"hero_bhuvan_meditation.jpg\"]')")
            print("Live has hero_bhuvan_meditation.jpg:", hero)
            
            await page.screenshot(path="screenshots/qa_live_overview.png", full_page=True)
            print("Saved screenshots/qa_live_overview.png")
        except Exception as e:
            print("Live check exception:", e)
        finally:
            await browser.close()

if __name__ == "__main__":
    asyncio.run(check_live())
