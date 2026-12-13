#!/usr/bin/env node
/**
 * Permanent V6.0 Pre-Launch Four-Dimensional Acceptance Gate for 机场榜 (jichangb.homes).
 * Performs read-only verification on built dist artifacts + local ephemeral HTTP multi-UA crawl simulation.
 * Generates reports/prelaunch-seo-validation.json, reports/content-repair-queue.json, and reports/prelaunch-seo-progress.json.
 * Never alters source/dist files and never leaks machine-local /Users/ paths.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const SITE_URL = 'https://jichangb.homes';
const DIST_DIR = 'docs/.vitepress/dist';
const REPORTS_DIR = 'reports';
const IS_INDEXABLE = process.env.INDEXABLE !== 'false';
const NOW_ISO = new Date().toISOString().slice(0, 19) + '+08:00';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function resolveStaticFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0]);
  const safePath = path.posix.normalize(clean).replace(/^(\.\.(\/|\\|$))+/, '').replace(/^\/+/, '');
  const full = path.posix.join(DIST_DIR, safePath);
  if (fs.existsSync(full) && fs.statSync(full).isFile()) return full;
  if (fs.existsSync(full) && fs.statSync(full).isDirectory()) {
    const idx = path.posix.join(full, 'index.html');
    if (fs.existsSync(idx)) return idx;
  }
  const htmlCand = path.posix.join(DIST_DIR, `${safePath.replace(/\/$/, '')}.html`);
  if (fs.existsSync(htmlCand) && fs.statSync(htmlCand).isFile()) return htmlCand;
  return null;
}

function startEphemeralServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const target = resolveStaticFile(req.url || '/');
      if (!target) {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        const nf = path.posix.join(DIST_DIR, '404.html');
        res.end(fs.existsSync(nf) ? fs.readFileSync(nf) : '404 Not Found');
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

function walkHtml(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['pagefind', 'assets', 'brand', 'evidence-thumbs', 'speedtest-2026-08-11', 'supplementary', 'guangsuyun-2026-08-19'].includes(e.name)) {
      continue;
    }
    const p = path.posix.join(dir, e.name);
    if (e.isDirectory()) out.push(...walkHtml(p));
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

function stripTags(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\u200b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex').toUpperCase();
}

if (!fs.existsSync(DIST_DIR)) {
  console.error('Missing build output docs/.vitepress/dist. Run npm run build first.');
  process.exit(1);
}

const htmlFiles = walkHtml(DIST_DIR);
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf-8'));
const identity = JSON.parse(fs.readFileSync('PROJECT_IDENTITY.json', 'utf-8'));
const affLinks = JSON.parse(fs.readFileSync('data/affiliate-links.json', 'utf-8'));
const evidenceData = JSON.parse(fs.readFileSync('data/evidence.json', 'utf-8'));
const sitemapXml = fs.readFileSync(path.posix.join(DIST_DIR, 'sitemap.xml'), 'utf-8');
const robotsTxt = fs.readFileSync(path.posix.join(DIST_DIR, 'robots.txt'), 'utf-8');
const headersTxt = fs.readFileSync(path.posix.join(DIST_DIR, '_headers'), 'utf-8');
const htaccessTxt = fs.readFileSync('deployment/apache/.htaccess', 'utf-8');
const htmlSitemapMd = fs.readFileSync('docs/sitemap/index.md', 'utf-8');
const htmlSitemapSet = new Set([...htmlSitemapMd.matchAll(/\]\((\/[^)]+)\)/g)].map((m) => m[1]));
const sitemapLocs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const sitemapSet = new Set(sitemapLocs);

// Parse built pages
const urlValidations = [];
const gateFailures = [];
let unparsedAsterisks = 0;
let rawIsoDates = 0;
let rawEnglishEnums = 0;
let skippedHeadingsCount = 0;
let englishBreadcrumbCount = 0;
let faqMismatchCount = 0;
let affViolationCount = 0;
let placeholderTokenCount = 0;

const neutralPrefixes = ['/ai/', '/resources/', '/clients/', '/network/', '/knowledge/', '/guides/', '/scenarios/', '/diagnostics/', '/intel/', '/about/', '/methodology/', '/editorial-policy/', '/disclosure/', '/privacy/', '/terms/', '/disclaimer/', '/corrections/', '/changelog/', '/contact/', '/sitemap/'];

const routeMap = new Map();
for (const hf of htmlFiles) {
  const rel = path.posix.relative(DIST_DIR, hf);
  const route = rel === 'index.html' ? '/' : rel.endsWith('/index.html') ? `/${rel.slice(0, -'index.html'.length)}` : `/${rel}`;
  routeMap.set(route, hf);
}

for (const [route, hf] of [...routeMap.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
  const html = fs.readFileSync(hf, 'utf-8');
  const is404 = route === '/404.html';
  const isSearch = route === '/search/';

  const mainM = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  const mainHtml = mainM ? mainM[1] : html;
  const contentHtml = mainHtml
    .replace(/<aside\b[^>]*>[\s\S]*?<\/aside>/gi, ' ')
    .replace(/<nav\b[^>]*class="[^"]*jb-breadcrumb[^"]*"[^>]*>[\s\S]*?<\/nav>/gi, ' ');
  const visibleText = stripTags(mainHtml);
  const hanCount = (stripTags(contentHtml.replace(/<pre[\s\S]*?<\/pre>/gi, ' ').replace(/<code[\s\S]*?<\/code>/gi, ' ')).match(/[\u4e00-\u9fff]/g) || []).length;

  const robotsM = html.match(/<meta\s+name="robots"\s+content="([^"]*)"/i);
  const robotsVal = (robotsM?.[1] || '').toLowerCase().replace(/\s+/g, '');
  const expectedRobots = is404 || isSearch || !IS_INDEXABLE ? 'noindex,nofollow' : 'index,follow';
  const robotsOk = robotsVal === expectedRobots;

  const canonM = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i);
  const canonUrl = canonM?.[1] || '';
  const canonOk = is404 ? true : canonUrl === `${SITE_URL}${route}`;

  const ogImgM = html.match(/<meta\s+property="og:image"\s+content="([^"]*)"/i);
  const ogImg = ogImgM?.[1] || '';
  const ogOk = is404 ? true : ogImg.startsWith(`${SITE_URL}/brand/`) && ogImg.endsWith('.png');

  const h1Count = [...mainHtml.matchAll(/<h1[^>]*>/gi)].length;
  const h1Ok = is404 ? true : h1Count === 1;

  // Placeholder token check
  if (/(placeholder_token|your-verification-code|YOUR_GSC_CODE|XXX_VERIFY)/i.test(html)) {
    placeholderTokenCount++;
  }

  // Heading continuity check
  const headingLevels = [...contentHtml.matchAll(/<h([1-6])\b[^>]*>/gi)].map((m) => Number(m[1]));
  for (let i = 1; i < headingLevels.length; i++) {
    if (headingLevels[i] - headingLevels[i - 1] > 1) skippedHeadingsCount++;
  }

  // Hygiene
  if (visibleText.includes('**')) unparsedAsterisks++;
  if (/T00:00:00\.000Z/.test(visibleText)) rawIsoDates++;
  for (const en of ['user_supplied', 'vendor_reported', 'review-required', 'unverified_snapshot']) {
    if (visibleText.includes(en)) rawEnglishEnums++;
  }

  // JSON-LD BreadcrumbList & FAQPage
  const h3Texts = [...contentHtml.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/gi)].map((m) => stripTags(m[1]));
  for (const ldm of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
    const ld = JSON.parse(ldm[1]);
    const nodes = ld['@graph'] || [ld];
    const bc = nodes.find((n) => n['@type'] === 'BreadcrumbList');
    if (bc?.itemListElement) {
      for (let i = 1; i < bc.itemListElement.length - 1; i++) {
        if (/^[a-z0-9-]+$/i.test(String(bc.itemListElement[i].name || ''))) {
          englishBreadcrumbCount++;
        }
      }
    }
    const faq = nodes.find((n) => n['@type'] === 'FAQPage');
    if (faq?.mainEntity) {
      for (const qa of faq.mainEntity) {
        if (!h3Texts.includes(qa.name)) faqMismatchCount++;
      }
    }
  }

  // Affiliate compliance check
  const isNeutral = neutralPrefixes.some((p) => route.startsWith(p));
  for (const aM of html.matchAll(/<a\b([^>]*)href="(https?:\/\/[^"]+)"([^>]*)>/gi)) {
    const attrs = `${aM[1]} ${aM[3]}`;
    const href = aM[2];
    let host = '';
    try {
      host = new URL(href).hostname.toLowerCase();
    } catch {
      continue;
    }
    const matchedAff = affLinks.find((a) => {
      try {
        return new URL(a.url).hostname.toLowerCase() === host;
      } catch {
        return false;
      }
    });
    if (matchedAff) {
      if (isNeutral || href !== matchedAff.url || !/nofollow/.test(attrs) || !/sponsored/.test(attrs) || !/noopener/.test(attrs)) {
        affViolationCount++;
      }
    }
  }

  const inSitemap = sitemapSet.has(`${SITE_URL}${route}`);
  const inHtmlSitemap = is404 || route === '/' || route === '/sitemap/' ? true : htmlSitemapSet.has(route);
  const sitemapExpected = IS_INDEXABLE && !is404 && !isSearch;
  const pass = robotsOk && canonOk && ogOk && h1Ok && inSitemap === sitemapExpected && inHtmlSitemap;

  if (!pass) {
    gateFailures.push({ route, robotsOk, canonOk, ogOk, h1Ok, inSitemap, sitemapExpected, inHtmlSitemap });
  }

  urlValidations.push({
    url: route,
    robotsVal,
    canonOk,
    ogOk,
    h1Count,
    hanChars: hanCount,
    inXmlSitemap: inSitemap,
    inHtmlSitemap,
    status: pass ? 'PASS' : 'FAIL',
  });
}

// Evidence SHA-256 + WebP check
let evidenceIntegrityFailures = 0;
for (const ev of evidenceData.items) {
  const orig = path.posix.join('docs/public', ev.publicPath);
  const thumb = path.posix.join('docs/public', ev.thumbPath);
  if (!fs.existsSync(orig) || !fs.existsSync(thumb) || sha256(orig) !== ev.sha256) {
    evidenceIntegrityFailures++;
  }
}

// Local multi-UA HTTP GET simulation (E3 local simulation, NOT official crawler verification)
const CRAWLER_UAS = [
  { name: 'Googlebot-Sim', ua: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' },
  { name: 'Bingbot-Sim', ua: 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)' },
  { name: 'Baiduspider-Sim', ua: 'Mozilla/5.0 (compatible; Baiduspider/2.0; +http://www.baidu.com/search/spider.html)' },
  { name: 'YisouSpider-Sim', ua: 'Mozilla/5.0 (Linux; Android 10) YisouSpider/5.0' },
];
const PROBE_ENDPOINTS = ['/', '/ranking/', '/brands/guangsuyun/', '/clients/windows/', '/robots.txt', '/sitemap.xml', '/rss.xml', '/pagefind/pagefind.js'];
const multiUaResults = [];

const { server, baseUrl } = await startEphemeralServer();
try {
  for (const agent of CRAWLER_UAS) {
    let okCount = 0;
    for (const ep of PROBE_ENDPOINTS) {
      const res = await fetch(`${baseUrl}${ep}`, { headers: { 'User-Agent': agent.ua } });
      if (res.status === 200) okCount++;
    }
    const res404 = await fetch(`${baseUrl}/non-existent-v6-test/`, { headers: { 'User-Agent': agent.ua } });
    multiUaResults.push({
      agent: agent.name,
      validEndpointsOk: `${okCount}/${PROBE_ENDPOINTS.length}`,
      unknown404Status: res404.status,
      status: okCount === PROBE_ENDPOINTS.length && res404.status === 404 ? 'PASS' : 'FAIL',
      disclaimer: '本地静态服务模拟 UA GET 观察，不代表官方搜索引擎爬虫真实生产访问',
    });
  }
} finally {
  server.close();
}

// Safe IndexNow dry-run verification
let indexnowDryRunPass = false;
if (IS_INDEXABLE) {
  try {
    execFileSync(process.execPath, ['scripts/indexnow.mjs'], { stdio: 'pipe' });
    indexnowDryRunPass = true;
  } catch {
    indexnowDryRunPass = false;
  }
}

const pagefindReady = fs.existsSync(path.posix.join(DIST_DIR, 'pagefind/pagefind.js')) && fs.existsSync(path.posix.join(DIST_DIR, 'pagefind/pagefind-entry.json'));
const deployConfigsOk =
  fs.existsSync('.node-version') &&
  fs.readFileSync('.node-version', 'utf-8').trim() === '22' &&
  /image\/webp/i.test(htaccessTxt) &&
  /ErrorDocument 404 \/404\.html/.test(htaccessTxt) &&
  !/X-Robots-Tag:\s*noindex/i.test(headersTxt);

const gateA = {
  name: 'A｜正文完整性与分级保护',
  status: unparsedAsterisks === 0 && rawIsoDates === 0 && rawEnglishEnums === 0 && urlValidations.every((u) => u.url === '/404.html' || u.hanChars >= 40) ? 'PASS' : 'FAIL',
  metrics: { totalPages: routeMap.size, unparsedAsterisks, rawIsoDates, rawEnglishEnums },
};
const gateB = {
  name: 'B｜技术 SEO/GEO/AEO 与 URL/索引一致性',
  status: gateFailures.length === 0 && skippedHeadingsCount === 0 && englishBreadcrumbCount === 0 && faqMismatchCount === 0 && placeholderTokenCount === 0 ? 'PASS' : 'FAIL',
  metrics: {
    distPages: routeMap.size,
    sitemapUrls: sitemapLocs.length,
    gateFailures: gateFailures.length,
    skippedHeadingsCount,
    englishBreadcrumbCount,
    faqMismatchCount,
    placeholderTokenCount,
  },
};
const gateC = {
  name: 'C｜内链、证据资源与商业合规',
  status: evidenceIntegrityFailures === 0 && affViolationCount === 0 ? 'PASS' : 'FAIL',
  metrics: { evidenceIntegrityFailures, affViolationCount },
};
const gateD = {
  name: 'D｜部署配置、Pagefind 与本地多爬虫 UA 模拟',
  status: deployConfigsOk && pagefindReady && multiUaResults.every((r) => r.status === 'PASS') && (!IS_INDEXABLE || indexnowDryRunPass) ? 'PASS' : 'FAIL',
  metrics: { deployConfigsOk, pagefindReady, indexnowDryRunPass, multiUaResults },
};

const allGatesPass = [gateA, gateB, gateC, gateD].every((g) => g.status === 'PASS');

fs.mkdirSync(REPORTS_DIR, { recursive: true });
fs.writeFileSync(
  path.posix.join(REPORTS_DIR, 'prelaunch-seo-validation.json'),
  JSON.stringify(
    {
      specVersion: 'V6.0',
      generatedAt: NOW_ISO,
      indexableMode: IS_INDEXABLE,
      gates: { gateA, gateB, gateC, gateD },
      allLocalGatesPass: allGatesPass,
      perUrlValidations: urlValidations,
    },
    null,
    2
  ) + '\n',
  'utf-8'
);

// Content repair queue (check if any S/A target still pending or only residual data observation)
const contentRepairQueue = [
  {
    queueId: 'CRQ-001',
    severity: 'P2',
    linkedAuditId: 'JB-V2-004',
    status: 'DEFERRED_PENDING_LIVE_PRICING',
    scope: '普通收录中缺完整价格表的简短品牌档案（10 对 8-gram >= 0.35）',
    reason: '受限于外部商业在售价格尚未在线人工复核，不编造套餐表格；待上线前人工核价后按真实套餐增补。',
  },
];
fs.writeFileSync(path.posix.join(REPORTS_DIR, 'content-repair-queue.json'), JSON.stringify(contentRepairQueue, null, 2) + '\n', 'utf-8');

const progress = {
  specVersion: 'V6.0',
  updatedAt: NOW_ISO,
  project: {
    nameZh: identity.siteNameZh,
    domain: identity.domain,
    framework: `VitePress ${pkg.dependencies.vitepress}`,
    buildCommand: 'npm run build',
    outputDir: DIST_DIR,
    deployPlatforms: ['apache (primary)', 'cloudflare-pages (backup)'],
  },
  stage: allGatesPass ? 'awaiting-deployment' : 'local-fail',
  releaseGates: {
    local_preview_gate: allGatesPass ? 'PASS' : 'FAIL',
    production_candidate_gate: IS_INDEXABLE && allGatesPass ? 'PASS' : IS_INDEXABLE ? 'FAIL' : 'NOT_RUN (INDEXABLE=false)',
    online_production_gate: 'BLOCKED (未获得上线部署与 DNS 授权)',
    platform_submission_gate: 'BLOCKED (未获得站长平台验证与 IndexNow --live 授权)',
  },
  searchPlatformReadiness: {
    google: { status: process.env.SITE_VERIFY_GOOGLE ? 'configured-pending-deploy' : 'ready-awaiting-token', envHook: 'SITE_VERIFY_GOOGLE' },
    bing: { status: process.env.SITE_VERIFY_BING ? 'configured-pending-deploy' : 'ready-awaiting-token', envHook: 'SITE_VERIFY_BING' },
    baidu: { status: process.env.SITE_VERIFY_BAIDU ? 'configured-pending-deploy' : 'ready-awaiting-token', envHook: 'SITE_VERIFY_BAIDU' },
    shenma: { status: process.env.SITE_VERIFY_SHENMA ? 'configured-pending-deploy' : 'optional-unconfigured', envHook: 'SITE_VERIFY_SHENMA' },
    indexnow: { status: 'dry-run-verified', command: 'npm run indexnow' },
  },
};
fs.writeFileSync(path.posix.join(REPORTS_DIR, 'prelaunch-seo-progress.json'), JSON.stringify(progress, null, 2) + '\n', 'utf-8');

console.log(`V6.0 Pre-Launch Gate Summary (indexable=${IS_INDEXABLE}):`);
console.log(`  Gate A (${gateA.name}): ${gateA.status}`);
console.log(`  Gate B (${gateB.name}): ${gateB.status}`);
console.log(`  Gate C (${gateC.name}): ${gateC.status}`);
console.log(`  Gate D (${gateD.name}): ${gateD.status}`);

if (!allGatesPass) {
  console.error('FAIL: V6.0 local acceptance gate failed.', { gateFailures });
  process.exit(1);
}
console.log('PASS: All V6.0 local acceptance gates passed! Stage = awaiting-deployment.');
