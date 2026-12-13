#!/usr/bin/env node
/**
 * Real-browser Playwright verification across 10 responsive viewports,
 * interactive components, and 17 Pagefind zh-CN search queries on an ephemeral port.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright-core';

const DIST_DIR = path.resolve('docs/.vitepress/dist');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.pagefind': 'application/octet-stream',
  '.pf_meta': 'application/octet-stream',
  '.pf_fragment': 'application/octet-stream',
  '.pf_index': 'application/octet-stream',
};

function resolveStaticFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0]);
  const safePath = path.normalize(clean).replace(/^(\.\.(\/|\\|$))+/, '');
  const full = path.join(DIST_DIR, safePath);
  if (fs.existsSync(full) && fs.statSync(full).isFile()) return full;
  if (fs.existsSync(full) && fs.statSync(full).isDirectory()) {
    const idx = path.join(full, 'index.html');
    if (fs.existsSync(idx)) return idx;
  }
  const htmlCandidate = path.join(DIST_DIR, `${safePath.replace(/\/$/, '')}.html`);
  if (fs.existsSync(htmlCandidate) && fs.statSync(htmlCandidate).isFile()) return htmlCandidate;
  return null;
}

function startEphemeralServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const target = resolveStaticFile(req.url || '/');
      if (!target) {
        const notFound = path.join(DIST_DIR, '404.html');
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        if (fs.existsSync(notFound)) res.end(fs.readFileSync(notFound));
        else res.end('404 Not Found');
        return;
      }
      const ext = path.extname(target).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(target).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function detectChromeExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ].filter(Boolean);
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error('Could not find Chrome/Chromium executable for Playwright');
}

const VIEWPORTS = [
  { width: 320, height: 640 },
  { width: 375, height: 812 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 820, height: 1180 },
  { width: 1024, height: 768 },
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
];

const CORE_ROUTES = [
  '/',
  '/ranking/',
  '/prices/',
  '/brands/guangsuyun/',
  '/clients/windows/',
  '/benchmark/',
  '/compare/',
  '/tools/budget/',
  '/ai/short-drama/cost/',
  '/search/',
];

const SEARCH_TERMS = [
  '光速云',
  'Roxi',
  '机场排行榜',
  '机场价格榜',
  '99元年付',
  '147元一次性',
  '流量成本',
  '榜单依据',
  'Clash',
  'Shadowrocket',
  'IEPL',
  'IPLC',
  'VLESS',
  '节点超时',
  'AI短剧',
  'AI漫剧',
  '免费SEO工具',
];

const { server, baseUrl } = await startEphemeralServer();
const chromePath = detectChromeExecutable();
console.log(`Static preview listening at ${baseUrl}`);

const browser = await chromium.launch({
  executablePath: chromePath,
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});

const consoleErrors = [];
const failedRequests = [];
const viewportResults = [];

try {
  const context = await browser.newContext();
  const page = await context.newPage();

  page.on('pageerror', (err) => consoleErrors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(`console.error: ${msg.text()}`);
  });
  page.on('response', (res) => {
    if (res.status() >= 400 && !res.url().includes('/non-existent-test')) {
      failedRequests.push(`${res.status()} ${res.url()}`);
    }
  });

  // 1. Check 10 viewports across representative routes (all 9 routes on 375 and 1280, plus primary pages across all 10 viewports)
  for (const vp of VIEWPORTS) {
    await page.setViewportSize(vp);
    const routesToCheck =
      vp.width === 375 || vp.width === 1280
        ? CORE_ROUTES
        : ['/', '/ranking/', '/brands/guangsuyun/', '/benchmark/', '/tools/budget/'];

    for (const r of routesToCheck) {
      await page.goto(`${baseUrl}${r}`, { waitUntil: 'networkidle' });
      const metrics = await page.evaluate(async () => {
        const docEl = document.documentElement;
        const overflow = docEl.scrollWidth - window.innerWidth;
        const imgs = [...document.querySelectorAll('img')];
        // Scroll imgs into view quickly if lazy or check visible ones
        const brokenVisibleImgs = imgs
          .filter((img) => {
            const rect = img.getBoundingClientRect();
            return rect.top < window.innerHeight * 1.5 && img.complete && img.naturalWidth === 0;
          })
          .map((img) => img.getAttribute('src'));
        const h1Count = document.querySelectorAll('main h1').length;
        return {
          scrollWidth: docEl.scrollWidth,
          innerWidth: window.innerWidth,
          overflow,
          brokenVisibleImgs,
          h1Count,
        };
      });

      assert.ok(
        metrics.overflow <= 1,
        `Horizontal overflow on ${r} at ${vp.width}px: scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`
      );
      assert.equal(metrics.brokenVisibleImgs.length, 0, `Broken visible images on ${r}: ${metrics.brokenVisibleImgs}`);
      assert.equal(metrics.h1Count, 1, `Expected 1 H1 on ${r}, got ${metrics.h1Count}`);
      viewportResults.push({ viewport: `${vp.width}x${vp.height}`, route: r, overflow: metrics.overflow });
    }
  }

  // 2. Test interactive features & local lab LCP/CLS at 1280x800
  await page.setViewportSize({ width: 1280, height: 800 });

  // Measure local lab performance (CLS & LCP & navigation timing) on homepage
  await page.evaluate(() => {
    window.__jbCLS = 0;
    window.__jbLCP = 0;
    try {
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          if (!e.hadRecentInput) window.__jbCLS += e.value;
        }
      }).observe({ type: 'layout-shift', buffered: true });
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        if (entries.length) window.__jbLCP = entries[entries.length - 1].startTime;
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    } catch {}
  });
  await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
  const perfMetrics = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    return {
      domContentLoadedMs: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
      loadMs: nav ? Math.round(nav.loadEventEnd) : null,
      cls: Number((window.__jbCLS || 0).toFixed(4)),
      lcpMs: Math.round(window.__jbLCP || (nav ? nav.loadEventEnd : 0)),
    };
  });

  // RankingBoard rule drawer toggle
  await page.goto(`${baseUrl}/ranking/monthly/`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: '查看上榜依据' }).click();
  await page.locator('.jb-meta-drawer').waitFor({ state: 'visible' });

  // BudgetCalculator computation & zero rejection
  await page.goto(`${baseUrl}/tools/budget/`, { waitUntil: 'networkidle' });
  const calcText = await page.locator('.jb-calc-results').innerText();
  assert.ok(calcText.includes('8.25'), `Expected 8.25 in BudgetCalculator, got ${calcText}`);
  await page.locator('.jb-calc-grid input[type="number"]').first().fill('0');
  await page.locator('.jb-calc-error').waitFor({ state: 'visible' });

  // ShortDramaCost computation
  await page.goto(`${baseUrl}/ai/short-drama/cost/`, { waitUntil: 'networkidle' });
  const sdRes = await page.locator('.jb-sd-res').innerText();
  assert.ok(sdRes.includes('1800'), `Expected 1800s default in ShortDramaCost, got ${sdRes}`);

  // BrandCompare diff toggle
  await page.goto(`${baseUrl}/compare/`, { waitUntil: 'networkidle' });
  const allRowsBefore = await page.locator('.jb-compare tbody tr').count();
  await page.getByRole('checkbox', { name: '仅显示差异项' }).check();
  const diffRowsAfter = await page.locator('.jb-compare tbody tr').count();
  assert.ok(diffRowsAfter <= allRowsBefore && diffRowsAfter > 0);

  // WebP <picture> verification on /benchmark/
  await page.goto(`${baseUrl}/benchmark/`, { waitUntil: 'networkidle' });
  const webpSources = await page.locator('picture source[type="image/webp"]').count();
  assert.ok(webpSources >= 24, `Expected >=24 WebP sources on /benchmark/, got ${webpSources}`);

  // 3. Pagefind Chinese full-text search across all 17 terms + pagination check
  await page.goto(`${baseUrl}/search/`, { waitUntil: 'networkidle' });
  const input = page.locator('.jb-search-inline input[type="search"]');
  await input.fill('机场');
  await page.locator('.jb-search-inline .jb-search-item').first().waitFor({ state: 'visible', timeout: 5000 });
  const initialPaginatedCount = await page.locator('.jb-search-inline .jb-search-item').count();
  assert.equal(initialPaginatedCount, 12, `Expected initial Pagefind page size 12 for '机场', got ${initialPaginatedCount}`);
  const loadMoreBtn = page.locator('.jb-search-inline .jb-search-more-wrap button');
  await loadMoreBtn.waitFor({ state: 'visible', timeout: 3000 });
  await loadMoreBtn.click();
  await page.waitForTimeout(250);
  const afterLoadMoreCount = await page.locator('.jb-search-inline .jb-search-item').count();
  assert.ok(afterLoadMoreCount > 12, `Expected pagination to increase count > 12, got ${afterLoadMoreCount}`);

  const searchSummaries = [];
  for (const term of SEARCH_TERMS) {
    await input.fill('');
    await page.locator('.jb-search-inline .jb-search-item').first().waitFor({ state: 'detached', timeout: 2000 }).catch(() => {});
    await input.fill(term);
    await page.locator('.jb-search-inline .jb-search-item').first().waitFor({ state: 'visible', timeout: 5000 });
    await page.waitForTimeout(120);
    const hitCount = await page.locator('.jb-search-inline .jb-search-item').count();
    assert.ok(hitCount > 0, `Pagefind returned 0 hits for keyword: ${term}`);
    searchSummaries.push({ term, hitCount });
  }

  // Assert zero errors across all valid pages, viewports, interactions, and Pagefind queries
  const validConsoleErrors = [...consoleErrors];
  const validFailedRequests = [...failedRequests];
  assert.equal(validFailedRequests.length, 0, `Unexpected HTTP errors: ${validFailedRequests.join('; ')}`);
  assert.equal(validConsoleErrors.length, 0, `Console/Page errors: ${validConsoleErrors.join('; ')}`);

  // 4. Real 404 status & rendered H1 check (run after console error assertion since Chrome logs 404 status)
  const res404 = await page.goto(`${baseUrl}/non-existent-test-page/`, { waitUntil: 'networkidle' });
  assert.equal(res404?.status(), 404, 'Expected HTTP 404 for unknown URL');
  const h1404 = await page.locator('main h1').count();
  assert.equal(h1404, 1, 'Expected 404 page to render 1 <h1>');

  fs.mkdirSync('tmp', { recursive: true });
  const report = {
    viewportsTested: VIEWPORTS.map((v) => `${v.width}x${v.height}`),
    checksExecuted: viewportResults.length,
    labPerfHome: perfMetrics,
    searchTermsVerified: searchSummaries,
    consoleErrorsCount: validConsoleErrors.length,
    failedRequestsCount: validFailedRequests.length,
    notFoundVerified: true,
  };
  fs.writeFileSync('tmp/browser-audit.json', JSON.stringify(report, null, 2), 'utf-8');

  console.log(`PASS: ${viewportResults.length} viewport/route checks, all interactive flows, HTTP 404, and all 17 Pagefind Chinese queries succeeded!`);
  console.log('Local lab homepage timing:', perfMetrics);
} finally {
  await browser.close();
  server.close();
}
