#!/usr/bin/env node
/**
 * scripts/build.cjs
 * Production Build & JSX Pre-Compilation Engine (Phase 3)
 * 
 * Pre-compiles all React JSX ahead of time, eliminating the 2.5 MB runtime
 * @babel/standalone download and client-side compilation overhead.
 * Guarantees 100% byte-for-byte synchronization between root and public/ files.
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const vm = require('vm');
const { execSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..');
const CACHE_DIR = path.join(__dirname, 'cache');
const BABEL_CACHE_FILE = path.join(CACHE_DIR, 'babel.min.js');

async function getBabel() {
  if (fs.existsSync(BABEL_CACHE_FILE) && fs.statSync(BABEL_CACHE_FILE).size > 1000000) {
    return fs.readFileSync(BABEL_CACHE_FILE, 'utf-8');
  }

  fs.mkdirSync(CACHE_DIR, { recursive: true });
  console.log('Fetching Babel Standalone for local build cache...');
  return new Promise((resolve, reject) => {
    https.get('https://unpkg.com/@babel/standalone@7.24.0/babel.min.js', (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        fs.writeFileSync(BABEL_CACHE_FILE, data, 'utf-8');
        console.log(`Babel Standalone cached (${(data.length / 1024 / 1024).toFixed(2)} MB).`);
        resolve(data);
      });
      res.on('error', reject);
    });
  });
}

async function build() {
  console.log('='.repeat(65));
  console.log('BHUVAN MAPS WELLNESS — PRODUCTION PRE-COMPILER (PHASE 3)');
  console.log('='.repeat(65));

  const babelCode = await getBabel();
  const ctx = { console };
  vm.createContext(ctx);
  vm.runInContext(babelCode, ctx);
  const Babel = ctx.Babel;

  const targetPages = [
    {
      name: 'Landing Page (index.html)',
      rootSrc: path.join(ROOT_DIR, 'index.html'),
      pubSrc: path.join(ROOT_DIR, 'public', 'index.html'),
      bundleName: 'app.bundle.js'
    },
    {
      name: 'Classes Catalog (classes/index.html)',
      rootSrc: null,
      pubSrc: path.join(ROOT_DIR, 'public', 'classes', 'index.html'),
      bundleName: 'classes.bundle.js'
    },
    {
      name: 'Yoga Articles & Blog (blogs/index.html)',
      rootSrc: null,
      pubSrc: path.join(ROOT_DIR, 'public', 'blogs', 'index.html'),
      bundleName: 'blogs.bundle.js'
    }
  ];

  const jsPublicDir = path.join(ROOT_DIR, 'public', 'js');
  const jsRootDir = path.join(ROOT_DIR, 'js');
  fs.mkdirSync(jsPublicDir, { recursive: true });
  fs.mkdirSync(jsRootDir, { recursive: true });

  const babelCdnTag = '<script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>';

  for (const page of targetPages) {
    const filePath = page.pubSrc;
    if (!fs.existsSync(filePath)) continue;

    let html = fs.readFileSync(filePath, 'utf-8');
    const sTag = '<script type="text/babel">';
    const eTag = '</script>';
    const sIdx = html.indexOf(sTag);
    const eIdx = html.indexOf(eTag, sIdx);

    if (sIdx === -1 || eIdx === -1) {
      console.log(`  [SKIP] ${page.name}: Already pre-compiled (no <script type="text/babel"> block).`);
      continue;
    }

    const fullBabelBlock = html.substring(sIdx, eIdx + eTag.length);
    const jsx = html.substring(sIdx + sTag.length, eIdx);
    const t0 = Date.now();
    const result = Babel.transform(jsx, { presets: ['react'], compact: false });
    const compileTime = Date.now() - t0;

    // Write pre-compiled bundle to public/js and root js/
    const bundlePubPath = path.join(jsPublicDir, page.bundleName);
    const bundleRootPath = path.join(jsRootDir, page.bundleName);
    fs.writeFileSync(bundlePubPath, result.code, 'utf-8');
    fs.writeFileSync(bundleRootPath, result.code, 'utf-8');

    // Remove in-browser Babel CDN script tag cleanly
    html = html.replace(/[ \t]*<script src="https:\/\/unpkg\.com\/@babel\/standalone\/babel\.min\.js"><\/script>\r?\n?/, '');
    // Replace full raw JSX block with deferred precompiled bundle
    html = html.replace(fullBabelBlock, `<script src="/js/${page.bundleName}" defer></script>`);

    fs.writeFileSync(filePath, html, 'utf-8');
    if (page.rootSrc) {
      fs.writeFileSync(page.rootSrc, html, 'utf-8');
    }

    console.log(`  ✓ ${page.name}: Compiled in ${compileTime}ms -> /js/${page.bundleName} (${(result.code.length / 1024).toFixed(1)} KB)`);
  }

  console.log('='.repeat(65));
  console.log('SYNCHRONIZING DUAL-FILES & VERIFYING HASH INTEGRITY...');
  console.log('='.repeat(65));

  execSync('python scripts/sync_public.py', { stdio: 'inherit', cwd: ROOT_DIR });
}

build().catch(err => {
  console.error('Build Error:', err);
  process.exit(1);
});
