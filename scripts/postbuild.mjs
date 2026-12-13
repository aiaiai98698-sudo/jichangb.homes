#!/usr/bin/env node
/**
 * Post-build SEO, headers, sitemap, RSS, robots, and Pagefind zh-CN index builder.
 * Respects process.env.INDEXABLE !== 'false' (default indexable: true).
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const SITE_URL = 'https://jichangb.homes';
const DIST_DIR = path.resolve('docs/.vitepress/dist');
const DOCS_DIR = path.resolve('docs');
const PUBLIC_DIR = path.resolve('docs/public');
const IS_INDEXABLE = process.env.INDEXABLE !== 'false';

function walkMdFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.vitepress' || entry.name === 'public') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkMdFiles(full));
    } else if (entry.name.endsWith('.md')) {
      results.push(full);
    }
  }
  return results;
}

function parseFrontmatter(mdText) {
  const m = mdText.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return {};
  const fm = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_]+):\s*(.+)$/);
    if (kv) {
      let val = kv[2].trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      fm[kv[1]] = val;
    }
  }
  return fm;
}

function relMdToUrlPath(absPath) {
  const rel = path.relative(DOCS_DIR, absPath).replace(/\\/g, '/');
  if (rel === 'index.md') return '/';
  if (rel.endsWith('/index.md')) return `/${rel.slice(0, -'index.md'.length)}`;
  return `/${rel.replace(/\.md$/, '/')}`;
}

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// 1. Generate Cloudflare Pages _headers (in both docs/public and dist; NEVER X-Robots-Tag: noindex)
const headersContent = `/*
  X-Frame-Options: SAMEORIGIN
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()

/robots.txt
  Content-Type: text/plain; charset=utf-8
  Cache-Control: public, max-age=300, must-revalidate

/sitemap.xml
  Content-Type: application/xml; charset=utf-8
  Cache-Control: public, max-age=0, must-revalidate

/rss.xml
  Content-Type: application/xml; charset=utf-8
  Cache-Control: public, max-age=0, must-revalidate

/assets/*
  Cache-Control: public, max-age=31536000, immutable

/brand/*
  Cache-Control: public, max-age=2592000

/evidence/*
  Cache-Control: public, max-age=2592000

/evidence-thumbs/*
  Cache-Control: public, max-age=2592000
`;
fs.mkdirSync(PUBLIC_DIR, { recursive: true });
fs.writeFileSync(path.join(PUBLIC_DIR, '_headers'), headersContent, 'utf-8');
fs.writeFileSync(path.join(DIST_DIR, '_headers'), headersContent, 'utf-8');

// 2. Generate robots.txt based on IS_INDEXABLE
const robotsContent = IS_INDEXABLE
  ? `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`
  : `User-agent: *\nDisallow: /\n`;
fs.writeFileSync(path.join(PUBLIC_DIR, 'robots.txt'), robotsContent, 'utf-8');
fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), robotsContent, 'utf-8');

// 3. Collect all indexable pages with genuine per-URL lastmod
const mdFiles = walkMdFiles(DOCS_DIR);
const pages = [];
for (const file of mdFiles) {
  const content = fs.readFileSync(file, 'utf-8');
  const fm = parseFrontmatter(content);
  const urlPath = relMdToUrlPath(file);
  if (urlPath === '/404/' || urlPath === '/search/' || fm.noindex === 'true') {
    continue;
  }
  const lastmod = (fm.dateModified || fm.datePublished || '2026-12-13').slice(0, 10);
  pages.push({
    url: `${SITE_URL}${urlPath}`,
    urlPath,
    title: fm.title || '机场榜',
    description: fm.description || '',
    lastmod,
  });
}
pages.sort((a, b) => a.urlPath.localeCompare(b.urlPath));

// 4. Write sitemap.xml (empty urlset if INDEXABLE=false)
const sitemapXml = IS_INDEXABLE
  ? `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
      .map(
        (p) =>
          `  <url>\n    <loc>${escapeXml(p.url)}</loc>\n    <lastmod>${escapeXml(p.lastmod)}</lastmod>\n  </url>`
      )
      .join('\n')}\n</urlset>\n`
  : `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>\n`;
fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf-8');

// 5. Write rss.xml (top 30 items)
const rssItems = pages.slice(0, 30);
const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>机场榜｜中文机场排行榜与网络消费研究门户</title>
    <link>${SITE_URL}/</link>
    <description>不止看排名，更要看依据。机场推荐、分类榜单、套餐价格、品牌评测及网络技术研究。</description>
    <language>zh-CN</language>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${rssItems
  .map(
    (p) => `    <item>
      <title>${escapeXml(p.title)}</title>
      <link>${escapeXml(p.url)}</link>
      <guid>${escapeXml(p.url)}</guid>
      <pubDate>${new Date(`${p.lastmod}T08:00:00+08:00`).toUTCString()}</pubDate>
      <description>${escapeXml(p.description)}</description>
    </item>`
  )
  .join('\n')}
  </channel>
</rss>
`;
fs.writeFileSync(path.join(DIST_DIR, 'rss.xml'), rssXml, 'utf-8');

// 6. Build Pagefind zh-CN index
console.log(`Generated sitemap.xml (${IS_INDEXABLE ? pages.length : 0} URLs), rss.xml (${rssItems.length} items), robots.txt (indexable=${IS_INDEXABLE}).`);
console.log('Running Pagefind zh-CN indexing...');
const pagefindBin = path.resolve('node_modules/.bin/pagefind');
execFileSync(pagefindBin, ['--site', DIST_DIR, '--force-language', 'zh-cn'], { stdio: 'inherit' });
console.log('Post-build pipeline completed.');
