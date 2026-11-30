const { chromium } = require('playwright');

(async () => {
  console.log('Launching browser...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  // Listen for console logs and uncaught errors
  page.on('console', msg => {
    console.log(`[BROWSER CONSOLE ${msg.type().toUpperCase()}]:`, msg.text());
  });

  page.on('pageerror', exception => {
    console.error(`[BROWSER UNCAUGHT ERROR]:`, exception);
  });

  console.log('Navigating to https://bhuvan-maps-wellness.pages.dev ...');
  try {
    const response = await page.goto('https://bhuvan-maps-wellness.pages.dev', { waitUntil: 'networkidle', timeout: 30000 });
    console.log('HTTP Status:', response.status());

    // Check root innerHTML
    const rootHtml = await page.$eval('#root', el => el.innerHTML);
    console.log('Root innerHTML length:', rootHtml.length);
    console.log('Root snippet:', rootHtml.slice(0, 300));

    // Save screenshot
    await page.screenshot({ path: 'playwright_screenshot.png', fullPage: true });
    console.log('Screenshot saved to playwright_screenshot.png');
  } catch (err) {
    console.error('Navigation error:', err);
  } finally {
    await browser.close();
  }
})();
