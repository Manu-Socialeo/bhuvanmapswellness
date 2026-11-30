const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const PORT = 3000;
const PUBLIC_DIR = path.join(__dirname, '..', 'public');

const MIME_TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
};

function createStaticServer() {
  return http.createServer((req, res) => {
    let reqUrl = req.url.split('?')[0];
    if (reqUrl === '/') reqUrl = '/index.html';

    const filePath = path.join(PUBLIC_DIR, reqUrl);

    // Prevent directory traversal
    if (!filePath.startsWith(PUBLIC_DIR)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    fs.stat(filePath, (err, stats) => {
      if (err || !stats.isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not Found');
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';

      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'no-cache',
      });
      fs.createReadStream(filePath).pipe(res);
    });
  });
}

async function runQA() {
  const server = createStaticServer();
  await new Promise((resolve) => server.listen(PORT, resolve));
  console.log(`Local test server running on http://localhost:${PORT}`);

  const results = {
    headerInstagram: false,
    floatingWhatsApp: false,
    lmsPranayamaCard: false,
    heroArchCapsule: false,
    errors: [],
    details: {}
  };

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2
  });
  const page = await context.newPage();

  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log('[BROWSER CONSOLE ERROR]:', msg.text());
      results.errors.push(msg.text());
    }
  });
  page.on('pageerror', err => {
    console.error('[PAGE UNCAUGHT ERROR]:', err);
    results.errors.push(err.message);
  });

  try {
    console.log('Navigating to http://localhost:3000 ...');
    await page.goto(`http://localhost:${PORT}`, { waitUntil: 'networkidle', timeout: 30000 });

    // Wait for React to render
    await page.waitForSelector('nav', { timeout: 10000 });
    console.log('React rendered successfully.');

    // Ensure screenshots folder exists
    const screenshotDir = path.join(__dirname, '..', 'screenshots');
    if (!fs.existsSync(screenshotDir)) {
      fs.mkdirSync(screenshotDir, { recursive: true });
    }

    // ----------------------------------------------------
    // CHECK 1: Header Instagram logo with radial gradient
    // ----------------------------------------------------
    console.log('Checking Header Instagram Logo...');
    const headerIg = await page.locator('header a[href*="instagram.com/bhuvan_maps_wellness"], nav a[href*="instagram.com/bhuvan_maps_wellness"]').first();
    const headerIgExists = await headerIg.count() > 0;
    
    if (headerIgExists) {
      const gradStops = await page.evaluate(() => {
        const grad = document.querySelector('#instagram-header-grad');
        if (!grad) return null;
        const stops = Array.from(grad.querySelectorAll('stop')).map(s => ({
          offset: s.getAttribute('offset'),
          stopColor: s.getAttribute('stop-color') || s.getAttribute('stopColor') || s.style.stopColor
        }));
        return {
          cx: grad.getAttribute('cx'),
          cy: grad.getAttribute('cy'),
          r: grad.getAttribute('r'),
          stops
        };
      });

      console.log('Instagram Gradient Definition:', JSON.stringify(gradStops, null, 2));

      // Verify colors: #FFD521 -> #F50000 -> #B900B4 -> #4A00E0
      const colors = (gradStops?.stops || []).map(s => s.stopColor.toUpperCase());
      const hasYellow = colors.some(c => c.includes('FFD521'));
      const hasRed = colors.some(c => c.includes('F50000'));
      const hasPinkPurple = colors.some(c => c.includes('B900B4'));
      const hasDeepPurple = colors.some(c => c.includes('4A00E0'));

      if (hasYellow && hasRed && hasPinkPurple && hasDeepPurple) {
        results.headerInstagram = true;
        results.details.headerInstagram = {
          passed: true,
          stops: gradStops.stops
        };
      } else {
        results.details.headerInstagram = {
          passed: false,
          reason: 'Gradient stops do not match expected radial colors',
          stops: gradStops
        };
      }

      // Screenshot of header Instagram logo area
      const navLocator = page.locator('nav').first();
      await navLocator.screenshot({ path: path.join(screenshotDir, 'qa_header_nav.png') });
      await headerIg.screenshot({ path: path.join(screenshotDir, 'qa_header_instagram.png') });
      console.log('Saved qa_header_instagram.png and qa_header_nav.png');
    } else {
      results.details.headerInstagram = { passed: false, reason: 'Instagram button not found in header' };
    }

    // ----------------------------------------------------
    // CHECK 2: Floating WhatsApp button
    // ----------------------------------------------------
    console.log('Checking Floating WhatsApp Button...');
    const waButton = page.locator('a[aria-label="Chat with Bhuvan on WhatsApp"]').first();
    const waExists = await waButton.count() > 0;

    if (waExists) {
      const waInfo = await waButton.evaluate(el => {
        const computed = window.getComputedStyle(el);
        const img = el.querySelector('img');
        const pingSpan = el.querySelector('.animate-ping');
        const bgDot = pingSpan ? pingSpan.nextElementSibling : null;

        return {
          classes: el.className,
          backgroundColor: computed.backgroundColor,
          imgSrc: img ? img.getAttribute('src') : null,
          imgNaturalWidth: img ? img.naturalWidth : 0,
          imgNaturalHeight: img ? img.naturalHeight : 0,
          imgComplete: img ? img.complete : false,
          hasPulsingIndicator: !!pingSpan,
          isFixed: computed.position === 'fixed',
          bottom: computed.bottom,
          right: computed.right,
          zIndex: computed.zIndex
        };
      });

      console.log('WhatsApp Button Info:', JSON.stringify(waInfo, null, 2));

      const hasNoBgBox = !waInfo.classes.includes('bg-emerald-') && !waInfo.classes.includes('bg-green-') && waInfo.backgroundColor === 'rgba(0, 0, 0, 0)';
      const rendersWaLogo = waInfo.imgSrc === 'images/whatsapp_logo.png' && waInfo.imgNaturalWidth > 0;
      const hasScale = waInfo.classes.includes('hover:scale-110');
      const hasPulsing = waInfo.hasPulsingIndicator;

      if (hasNoBgBox && rendersWaLogo && hasScale && hasPulsing) {
        results.floatingWhatsApp = true;
        results.details.floatingWhatsApp = {
          passed: true,
          waInfo
        };
      } else {
        results.details.floatingWhatsApp = {
          passed: false,
          reason: 'WhatsApp button properties verification failed',
          checks: { hasNoBgBox, rendersWaLogo, hasScale, hasPulsing },
          waInfo
        };
      }

      await waButton.screenshot({ path: path.join(screenshotDir, 'qa_floating_whatsapp.png') });
      console.log('Saved qa_floating_whatsapp.png');
    } else {
      results.details.floatingWhatsApp = { passed: false, reason: 'WhatsApp button element not found' };
    }

    // ----------------------------------------------------
    // CHECK 3: LMS Pranayama Card (images/lms_vid_03.jpg)
    // ----------------------------------------------------
    console.log('Checking LMS Pranayama Card...');
    const lmsSection = page.locator('#lms');
    await lmsSection.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500); // let any animations settle

    const pranayamaImg = page.locator('img[src="images/lms_vid_03.jpg"]').first();
    const pranayamaExists = await pranayamaImg.count() > 0;

    if (pranayamaExists) {
      const imgInfo = await pranayamaImg.evaluate(img => {
        const card = img.closest('.group');
        return {
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
          complete: img.complete,
          displayedWidth: img.clientWidth,
          displayedHeight: img.clientHeight,
          aspectRatio: img.naturalWidth / img.naturalHeight,
          objectFit: window.getComputedStyle(img).objectFit,
          cardTitle: card ? card.querySelector('h3, h4')?.textContent : null
        };
      });

      console.log('Pranayama Card Info:', JSON.stringify(imgInfo, null, 2));

      // Check the card container
      const cardLocator = pranayamaImg.locator('xpath=./ancestor::div[contains(@class, "group")][1]');
      
      results.lmsPranayamaCard = imgInfo.naturalWidth > 0 && imgInfo.complete;
      results.details.lmsPranayamaCard = {
        passed: results.lmsPranayamaCard,
        imgInfo
      };

      if (await cardLocator.count() > 0) {
        await cardLocator.screenshot({ path: path.join(screenshotDir, 'qa_lms_pranayama_card.png') });
      } else {
        await pranayamaImg.screenshot({ path: path.join(screenshotDir, 'qa_lms_pranayama_card.png') });
      }
      console.log('Saved qa_lms_pranayama_card.png');

      // Also take a screenshot of the whole LMS grid
      const lmsGrid = page.locator('#lms .grid').first();
      if (await lmsGrid.count() > 0) {
        await lmsGrid.screenshot({ path: path.join(screenshotDir, 'qa_lms_grid.png') });
        console.log('Saved qa_lms_grid.png');
      }
    } else {
      results.details.lmsPranayamaCard = { passed: false, reason: 'img[src="images/lms_vid_03.jpg"] not found' };
    }

    // ----------------------------------------------------
    // CHECK 4: Hero section arch capsule with Bhuvan's meditation photo
    // ----------------------------------------------------
    console.log('Checking Hero Section Arch Capsule...');
    const heroImg = page.locator('.arch-hero img[src*="hero_bhuvan_meditation.jpg"], section img[src*="hero_bhuvan_meditation.jpg"]').first();
    const heroExists = await heroImg.count() > 0;

    if (heroExists) {
      const heroInfo = await heroImg.evaluate(img => {
        const archContainer = img.closest('.arch-hero');
        return {
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
          complete: img.complete,
          src: img.getAttribute('src'),
          hasArchContainer: !!archContainer,
          archBorderRadius: archContainer ? window.getComputedStyle(archContainer).borderRadius : null
        };
      });

      console.log('Hero Arch Info:', JSON.stringify(heroInfo, null, 2));

      results.heroArchCapsule = heroInfo.naturalWidth > 0 && heroInfo.hasArchContainer;
      results.details.heroArchCapsule = {
        passed: results.heroArchCapsule,
        heroInfo
      };

      const archContainer = heroImg.locator('xpath=./ancestor::div[contains(@class, "arch-hero")][1]');
      if (await archContainer.count() > 0) {
        await archContainer.screenshot({ path: path.join(screenshotDir, 'qa_hero_arch_capsule.png') });
      } else {
        await heroImg.screenshot({ path: path.join(screenshotDir, 'qa_hero_arch_capsule.png') });
      }
      console.log('Saved qa_hero_arch_capsule.png');
    } else {
      results.details.heroArchCapsule = { passed: false, reason: 'hero_bhuvan_meditation.jpg not found in hero' };
    }

    // Full page screenshot
    await page.screenshot({ path: path.join(screenshotDir, 'qa_local_fullpage.png'), fullPage: true });
    console.log('Saved qa_local_fullpage.png');

    console.log('\n================ QA SUMMARY ================');
    console.log('1. Header Instagram Logo Radial Gradient:', results.headerInstagram ? 'PASS' : 'FAIL');
    console.log('2. Floating WhatsApp Transparent Button:', results.floatingWhatsApp ? 'PASS' : 'FAIL');
    console.log('3. LMS Pranayama Card (lms_vid_03.jpg):', results.lmsPranayamaCard ? 'PASS' : 'FAIL');
    console.log('4. Hero Arch Capsule (hero_bhuvan_meditation.jpg):', results.heroArchCapsule ? 'PASS' : 'FAIL');
    console.log('Browser errors logged:', results.errors.length);
    console.log('============================================\n');

  } catch (err) {
    console.error('Test run failed:', err);
  } finally {
    await browser.close();
    server.close();
    console.log('Server and browser closed.');
  }
}

runQA();
