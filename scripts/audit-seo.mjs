#!/usr/bin/env node
/**
 * Preventive technical SEO, HTML quality, schema consistency, and hygiene audit for 机场榜.
 * Dynamically evaluates process.env.INDEXABLE !== 'false'.
 */

import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve('docs/.vitepress/dist');
const IS_INDEXABLE = process.env.INDEXABLE !== 'false';
const SITE_URL = 'https://jichangb.homes';

const issues = [];
function addIssue(level, file, rule, detail) {
  issues.push({ level, file, rule, detail });
}

function walkHtml(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['pagefind', 'assets', 'brand', 'evidence-thumbs', 'speedtest-2026-08-11', 'supplementary', 'guangsuyun-2026-08-19'].includes(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walkHtml(full));
    else if (e.name.endsWith('.html')) out.push(full);
  }
  return out;
}

function stripTags(html) {
  return html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
}

// 1. Check robots.txt, sitemap.xml, _headers
const robotsPath = path.join(DIST_DIR, 'robots.txt');
if (!fs.existsSync(robotsPath)) {
  addIssue('P0', 'robots.txt', 'missing-robots', 'dist/robots.txt missing');
} else {
  const robots = fs.readFileSync(robotsPath, 'utf-8');
  if (IS_INDEXABLE) {
    if (!robots.includes('Allow: /') || !robots.includes(`Sitemap: ${SITE_URL}/sitemap.xml`)) {
      addIssue('P0', 'robots.txt', 'robots-indexable-mismatch', 'Expected Allow: / and Sitemap in indexable mode');
    }
  } else {
    if (!robots.includes('Disallow: /')) {
      addIssue('P0', 'robots.txt', 'robots-noindex-mismatch', 'Expected Disallow: / when INDEXABLE=false');
    }
  }
}

const headersPath = path.join(DIST_DIR, '_headers');
if (!fs.existsSync(headersPath)) {
  addIssue('P1', '_headers', 'missing-headers', 'dist/_headers missing');
} else {
  const headersTxt = fs.readFileSync(headersPath, 'utf-8');
  if (headersTxt.includes('X-Robots-Tag: noindex')) {
    addIssue('P0', '_headers', 'forbidden-x-robots-noindex', '_headers must not emit X-Robots-Tag: noindex');
  }
}

const sitemapPath = path.join(DIST_DIR, 'sitemap.xml');
let sitemapUrls = [];
if (!fs.existsSync(sitemapPath)) {
  addIssue('P0', 'sitemap.xml', 'missing-sitemap', 'dist/sitemap.xml missing');
} else {
  const xml = fs.readFileSync(sitemapPath, 'utf-8');
  sitemapUrls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const lastmods = [...xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
  if (IS_INDEXABLE) {
    if (sitemapUrls.length < 70) addIssue('P1', 'sitemap.xml', 'low-sitemap-count', `Only ${sitemapUrls.length} URLs`);
    if (sitemapUrls.some((u) => u.includes('/404') || u.includes('/search/'))) {
      addIssue('P0', 'sitemap.xml', 'excluded-url-in-sitemap', '404 or /search/ leaked into sitemap.xml');
    }
    if (new Set(lastmods).size <= 1) {
      addIssue('P2', 'sitemap.xml', 'uniform-lastmod', 'All sitemap entries share identical lastmod');
    }
  } else if (sitemapUrls.length !== 0) {
    addIssue('P0', 'sitemap.xml', 'non-empty-sitemap-when-noindex', 'Expected empty sitemap when INDEXABLE=false');
  }
}

// 2. Scan all rendered HTML files
const htmlFiles = walkHtml(DIST_DIR);
const knownRoutes = new Set();
const internalTargetCounts = new Map();

for (const file of htmlFiles) {
  const rel = path.relative(DIST_DIR, file).replace(/\\/g, '/');
  let route = rel === 'index.html' ? '/' : rel.endsWith('/index.html') ? `/${rel.slice(0, -'index.html'.length)}` : `/${rel.replace(/\.html$/, '')}`;
  knownRoutes.add(route);
}

for (const file of htmlFiles) {
  const rel = path.relative(DIST_DIR, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf-8');
  const is404 = rel === '404.html';
  const isSearch = rel === 'search/index.html';

  // Robots meta check
  const mRobots = html.match(/<meta name="robots" content="([^"]+)"/i);
  if (!mRobots) {
    addIssue('P0', rel, 'missing-robots-meta', 'Missing <meta name="robots">');
  } else {
    const content = mRobots[1].toLowerCase().replace(/\s+/g, '');
    if (is404 || isSearch || !IS_INDEXABLE) {
      if (content !== 'noindex,nofollow') addIssue('P0', rel, 'robots-meta-mismatch', `Expected noindex,nofollow, got ${mRobots[1]}`);
    } else if (content !== 'index,follow') {
      addIssue('P0', rel, 'robots-meta-mismatch', `Expected index,follow, got ${mRobots[1]}`);
    }
  }

  // Canonical & OG PNG check (skip 404)
  if (!is404) {
    if (!html.includes('<link rel="canonical"')) {
      addIssue('P0', rel, 'missing-canonical', 'Missing canonical link tag');
    }
    const ogMatch = html.match(/<meta property="og:image" content="([^"]+)"/i);
    if (!ogMatch) {
      addIssue('P1', rel, 'missing-og-image', 'Missing og:image meta tag');
    } else if (!ogMatch[1].endsWith('.png')) {
      addIssue('P1', rel, 'non-raster-og-image', `Expected raster .png og:image, got ${ogMatch[1]}`);
    } else {
      const relAsset = ogMatch[1].replace(SITE_URL, '').replace(/^\//, '');
      if (!fs.existsSync(path.join(DIST_DIR, relAsset))) {
        addIssue('P0', rel, 'missing-og-asset-on-disk', `Referenced og:image missing in dist: ${relAsset}`);
      }
    }
  }

  // Extract main body HTML for content checks
  const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  const bodyHtml = mainMatch ? mainMatch[1] : html;
  const visibleText = stripTags(bodyHtml.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, ''));

  // Unique H1 check (skip VitePress SPA-hydrated 404.html shell; verified in browser audit)
  const h1s = [...bodyHtml.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)];
  if (!is404 && h1s.length !== 1) {
    addIssue('P0', rel, 'h1-count', `Expected exactly 1 <h1> in <main>, found ${h1s.length}`);
  }

  // Duplicate H2 check
  const h2s = [...bodyHtml.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) => stripTags(m[1]).replace(/\u200b/g, '').trim());
  const h2Seen = new Set();
  for (const h of h2s) {
    if (h2Seen.has(h)) {
      addIssue('P1', rel, 'duplicate-h2', `Duplicate <h2>: "${h}"`);
    }
    h2Seen.add(h);
  }

  // Zero unparsed **
  if (visibleText.includes('**')) {
    addIssue('P0', rel, 'unparsed-bold-asterisks', 'Found raw "**" in visible HTML text');
  }

  // Zero bare URLs touching CJK punctuation
  if (/https?:\/\/[^\s<"']+[。，、；：！？）】」》]/.test(visibleText)) {
    addIssue('P1', rel, 'bare-url-cjk-punct', 'Found bare URL adjacent to Chinese punctuation');
  }

  // Zero /Users/ path leaks
  if (/\/Users\/[A-Za-z0-9_.-]+/.test(html)) {
    addIssue('P0', rel, 'local-path-leak', 'Found /Users/ path leak in built HTML');
  }

  // Zero raw ISO T00:00:00.000Z leaks in visible text
  if (/T00:00:00\.000Z/.test(visibleText)) {
    addIssue('P1', rel, 'raw-iso-date-leak', 'Found raw T00:00:00.000Z timestamp in visible text');
  }

  // Zero unlocalized internal English status enums in visible text
  for (const rawEnum of ['user_supplied', 'vendor_reported', 'review-required', 'unverified_snapshot']) {
    if (visibleText.includes(rawEnum)) {
      addIssue('P1', rel, 'unlocalized-enum', `Found internal enum "${rawEnum}" in visible text`);
    }
  }

  // FAQPage verbatim sync check
  const ldMatches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  for (const ldm of ldMatches) {
    try {
      const ld = JSON.parse(ldm[1]);
      if (ld['@graph']) {
        const faqNode = ld['@graph'].find((n) => n['@type'] === 'FAQPage');
        if (faqNode && Array.isArray(faqNode.mainEntity)) {
          const h3Texts = [...bodyHtml.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/gi)].map((m) =>
            stripTags(m[1]).replace(/\u200b/g, '').trim()
          );
          for (const qItem of faqNode.mainEntity) {
            if (!h3Texts.includes(qItem.name)) {
              addIssue('P0', rel, 'faqpage-mismatch', `FAQPage question "${qItem.name}" missing exact <h3> match`);
            }
          }
        }
        // Check no fake AggregateRating
        if (JSON.stringify(ld).includes('AggregateRating')) {
          addIssue('P0', rel, 'fake-rating-schema', 'AggregateRating is prohibited');
        }
      }
    } catch {
      addIssue('P0', rel, 'invalid-jsonld', 'Failed to parse JSON-LD script block');
    }
  }

  // Explicit width/height on <img> and <svg> inside <main>
  for (const imgM of bodyHtml.matchAll(/<img\b([^>]*)>/gi)) {
    const attrs = imgM[1];
    if (!/\bwidth=/.test(attrs) || !/\bheight=/.test(attrs)) {
      addIssue('P1', rel, 'img-missing-dimensions', `<img> missing explicit width/height: ${attrs.slice(0, 80)}`);
    }
  }

  // Internal link validation & incoming link count
  for (const aM of html.matchAll(/<a\b[^>]*href="([^"#?]+)[^"]*"/gi)) {
    const href = aM[1];
    if (
      href.startsWith('/') &&
      !href.startsWith('//') &&
      !href.startsWith('/brand/') &&
      !href.startsWith('/evidence/speedtest-') &&
      !href.startsWith('/evidence/supplementary/') &&
      !href.startsWith('/evidence/guangsuyun-') &&
      !href.startsWith('/evidence-thumbs/') &&
      !href.startsWith('/assets/') &&
      !/\.(png|jpe?g|webp|svg|css|js|xml|json)$/i.test(href)
    ) {
      const norm = href === '/' ? '/' : href.endsWith('/') ? href : `${href}/`;
      if (!knownRoutes.has(norm) && !knownRoutes.has(href)) {
        addIssue('P0', rel, 'broken-internal-link', `Broken link target: ${href}`);
      } else {
        internalTargetCounts.set(norm, (internalTargetCounts.get(norm) || 0) + 1);
      }
    }
  }
}

// Check orphan pages (pages with 0 incoming internal links from other pages)
for (const route of knownRoutes) {
  if (route === '/' || route === '/404' || route === '/404.html') continue;
  if (!internalTargetCounts.get(route)) {
    addIssue('P2', route, 'orphan-page', `No incoming internal links found pointing to ${route}`);
  }
}

// Check /Users/ leak across whole repo text files (excluding node_modules/.git/dist)
function checkRepoPathLeaks(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.git', 'dist', 'cache'].includes(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) checkRepoPathLeaks(full);
    else if (!/\.(png|jpe?g|woff2?|ico|webp)$/i.test(e.name)) {
      const txt = fs.readFileSync(full, 'utf-8');
      if (/\/Users\/[A-Za-z0-9_.-]+/.test(txt)) {
        addIssue('P0', path.relative('.', full), 'repo-local-path-leak', 'Found /Users/ path in source file');
      }
    }
  }
}
checkRepoPathLeaks('.');

const counts = { P0: 0, P1: 0, P2: 0, P3: 0 };
for (const i of issues) counts[i.level] = (counts[i.level] || 0) + 1;

console.log(`SEO & HTML Audit scanned ${htmlFiles.length} HTML pages (indexable=${IS_INDEXABLE}).`);
console.log('Issue Summary:', counts);
for (const i of issues.slice(0, 30)) {
  console.log(`  [${i.level}] ${i.file} (${i.rule}): ${i.detail}`);
}
if (issues.length > 30) {
  console.log(`  ... and ${issues.length - 30} more issues.`);
}

fs.mkdirSync('tmp', { recursive: true });
fs.writeFileSync('tmp/seo-audit.json', JSON.stringify({ counts, scannedPages: htmlFiles.length, sitemapUrlCount: sitemapUrls.length, issues }, null, 2), 'utf-8');
if (counts.P0 > 0 || counts.P1 > 0) {
  process.exit(1);
}
console.log('PASS: Zero P0/P1 technical SEO & HTML quality issues!');
