#!/usr/bin/env node
/**
 * Safe incremental IndexNow submission helper (strictly defaults to --dry-run).
 * Supports --since=YYYY-MM-DD and --urls=/a/,/b/ filtering, host ownership verification,
 * INDEXABLE=false safeguard, and bounded retries (max 2 retries) on transient 429/5xx.
 * Never transmits URLs externally unless explicitly invoked with --live and INDEXNOW_KEY.
 */

import fs from 'node:fs';
import path from 'node:path';

const SITE_HOST = 'jichangb.homes';
const SITE_ORIGIN = `https://${SITE_HOST}`;
const MAX_URLS_PER_BATCH = 10000;

const args = process.argv.slice(2);
const isLive = args.includes('--live');
const sinceArg = args.find((a) => a.startsWith('--since='))?.slice('--since='.length) || '';
const urlsArg = args.find((a) => a.startsWith('--urls='))?.slice('--urls='.length) || '';

if (process.env.INDEXABLE === 'false' && isLive) {
  console.error('BLOCKED: Refusing --live IndexNow submission while INDEXABLE=false.');
  process.exit(1);
}

const sitemapPath = path.join('docs/.vitepress/dist', 'sitemap.xml');
if (!fs.existsSync(sitemapPath)) {
  console.error('Missing docs/.vitepress/dist/sitemap.xml. Run npm run build first.');
  process.exit(1);
}

const xml = fs.readFileSync(sitemapPath, 'utf-8');
const sitemapEntries = [...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>\s*<\/url>/g)].map((m) => ({
  loc: m[1].trim(),
  lastmod: m[2].trim(),
}));

let candidateUrls = [];
if (urlsArg) {
  candidateUrls = urlsArg
    .split(',')
    .map((u) => u.trim())
    .filter(Boolean)
    .map((u) => (u.startsWith('http') ? u : `${SITE_ORIGIN}${u.startsWith('/') ? '' : '/'}${u}`));
} else if (sinceArg) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(sinceArg)) {
    console.error(`Invalid --since format "${sinceArg}". Expected YYYY-MM-DD.`);
    process.exit(1);
  }
  candidateUrls = sitemapEntries.filter((e) => e.lastmod >= sinceArg).map((e) => e.loc);
} else {
  candidateUrls = sitemapEntries.map((e) => e.loc);
}

// Host ownership validation + strict deduplication + exclusion guard
const validatedSet = new Set();
const rejectedUrls = [];
for (const rawUrl of candidateUrls) {
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== 'https:' || u.hostname.toLowerCase() !== SITE_HOST) {
      rejectedUrls.push({ url: rawUrl, reason: 'host-or-protocol-mismatch' });
      continue;
    }
    if (u.pathname.includes('/404') || u.pathname.startsWith('/search')) {
      rejectedUrls.push({ url: rawUrl, reason: 'noindex-excluded-route' });
      continue;
    }
    validatedSet.add(u.toString());
  } catch {
    rejectedUrls.push({ url: rawUrl, reason: 'invalid-url' });
  }
}

const urlList = [...validatedSet].slice(0, MAX_URLS_PER_BATCH);

console.log(
  `IndexNow preflight: host=${SITE_HOST} | candidates=${candidateUrls.length} | valid_unique=${urlList.length} | rejected=${rejectedUrls.length}${sinceArg ? ` | since=${sinceArg}` : ''}`
);
if (urlList.length > 0) {
  console.log(`Sample URLs: ${urlList.slice(0, 5).join(', ')}`);
}
if (rejectedUrls.length > 0) {
  console.error('Rejected invalid/foreign URLs:', rejectedUrls.slice(0, 5));
  process.exit(1);
}

if (!isLive) {
  console.log('[DRY-RUN] No external requests sent. Pass --live with INDEXNOW_KEY and deployed key file only after production approval.');
  process.exit(0);
}

if (urlList.length === 0) {
  console.log('No eligible changed URLs to submit. Exiting without network call.');
  process.exit(0);
}

const key = (process.env.INDEXNOW_KEY || '').trim();
if (!/^[A-Za-z0-9-]{8,128}$/.test(key)) {
  console.error('INDEXNOW_KEY environment variable (8-128 alphanumeric/hyphen chars) is required for --live submission.');
  process.exit(1);
}

const keyLocation = process.env.INDEXNOW_KEY_LOCATION || `${SITE_ORIGIN}/${key}.txt`;
const localKeyFile = path.join('docs/public', `${key}.txt`);
if (!fs.existsSync(localKeyFile)) {
  console.warn(`Notice: Local key verification file not found at ${localKeyFile}; ensure ${keyLocation} is publicly reachable in production.`);
}

const payload = {
  host: SITE_HOST,
  key,
  keyLocation,
  urlList,
};

let lastStatus = 0;
for (let attempt = 1; attempt <= 3; attempt++) {
  try {
    console.log(`Submitting ${urlList.length} URLs to api.indexnow.org (attempt ${attempt}/3)...`);
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(payload),
    });
    lastStatus = res.status;
    if (res.ok || res.status === 202) {
      console.log(`IndexNow accepted submission with HTTP ${res.status}.`);
      process.exit(0);
    }
    console.warn(`IndexNow returned HTTP ${res.status} on attempt ${attempt}.`);
    if (res.status < 500 && res.status !== 429) {
      process.exit(1);
    }
  } catch (err) {
    console.warn(`Network error on attempt ${attempt}: ${err.message}`);
  }
  await new Promise((r) => setTimeout(r, 1500 * attempt));
}

console.error(`IndexNow submission failed after 3 attempts (last HTTP status: ${lastStatus}).`);
process.exit(1);
