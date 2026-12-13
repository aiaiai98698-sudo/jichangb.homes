#!/usr/bin/env node
/**
 * Generate raster 1200x630 Open Graph PNG cards and <=720px WebP preview thumbnails
 * for the 24 read-only speedtest evidence snapshots.
 * Strictly keeps every original file in docs/public/evidence/ untouched and verifies SHA-256.
 */

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const PUBLIC_DIR = path.resolve('docs/public');
const BRAND_DIR = path.join(PUBLIC_DIR, 'brand');
const THUMB_ROOT = path.join(PUBLIC_DIR, 'evidence-thumbs');
const EVIDENCE_JSON = path.resolve('data/evidence.json');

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

function sha256File(filePath) {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex').toUpperCase();
}

function buildClusterOgSvg({ tag, headline, subline, accentPill, bars }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" fill="none">
  <rect width="1200" height="630" fill="#FAF9F6"/>
  <rect x="48" y="48" width="1104" height="534" rx="8" fill="#FFFFFF" stroke="#D9D7D0" stroke-width="1.5"/>
  <rect x="48" y="48" width="1104" height="6" fill="#23344D"/>
  <path d="M740 140H1080M740 210H1080M740 280H1080M740 350H1080M740 420H1080" stroke="#DCE2EB" stroke-width="1.2" stroke-dasharray="4 4"/>
  <rect x="780" y="${460 - bars[0]}" width="46" height="${bars[0]}" rx="4" fill="#DCE2EB"/>
  <rect x="860" y="${460 - bars[1]}" width="46" height="${bars[1]}" rx="4" fill="#947443"/>
  <rect x="940" y="${460 - bars[2]}" width="46" height="${bars[2]}" rx="4" fill="#23344D"/>
  <rect x="1020" y="${460 - bars[3]}" width="46" height="${bars[3]}" rx="4" fill="#C4A16B"/>
  <rect x="104" y="118" width="56" height="56" rx="10" fill="#23344D"/>
  <rect x="116" y="146" width="6" height="16" rx="1" fill="#DCE2EB"/>
  <rect x="129" y="137" width="6" height="25" rx="1" fill="#C4A16B"/>
  <rect x="142" y="129" width="6" height="33" rx="1" fill="#FAF9F6"/>
  <text x="178" y="156" fill="#23344D" font-family="system-ui, -apple-system, 'PingFang SC', sans-serif" font-size="32" font-weight="700" letter-spacing="2">机场榜</text>
  <rect x="308" y="126" width="230" height="36" rx="4" fill="#F0EBE0" stroke="#C4A16B" stroke-width="1"/>
  <text x="324" y="150" fill="#947443" font-family="system-ui, -apple-system, 'PingFang SC', sans-serif" font-size="18" font-weight="700">${tag}</text>
  <text x="104" y="246" fill="#23344D" font-family="system-ui, -apple-system, 'PingFang SC', sans-serif" font-size="44" font-weight="700">${headline}</text>
  <text x="104" y="314" fill="#657185" font-family="system-ui, -apple-system, 'PingFang SC', sans-serif" font-size="22">${subline}</text>
  <line x1="104" y1="392" x2="660" y2="392" stroke="#D9D7D0" stroke-width="1.5"/>
  <text x="104" y="448" fill="#947443" font-family="system-ui, -apple-system, 'PingFang SC', sans-serif" font-size="20" font-weight="600">${accentPill}</text>
  <text x="104" y="518" fill="#657185" font-family="ui-monospace, monospace" font-size="20">https://jichangb.homes</text>
</svg>`;
}

const chromePath = detectChromeExecutable();
const browser = await chromium.launch({
  executablePath: chromePath,
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});

try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });

  // 1. Render 5 raster 1200x630 OG PNG images
  const ogSpecs = [
    {
      outFile: 'og-default.png',
      svgContent: fs.readFileSync(path.join(BRAND_DIR, 'og-default.svg'), 'utf-8'),
    },
    {
      outFile: 'og-ranking.png',
      svgContent: buildClusterOgSvg({
        tag: '多维排行榜中心',
        headline: '不止看排名，更要看依据',
        subline: '固定商业精选 · 月付 / 年付 / 一次性 · 大流量与每 GB 成本榜',
        accentPill: '商业推荐与客观榜单物理分栏｜排除规则与版本变更可追溯',
        bars: [150, 235, 310, 260],
      }),
    },
    {
      outFile: 'og-prices.png',
      svgContent: buildClusterOgSvg({
        tag: '套餐价格研究库',
        headline: '231 条价格快照与实付成本对比',
        subline: '严格区分实付金额、折合月价、重置周期与名义每 GB 单价',
        accentPill: '月付 / 季付 / 年付 / 一次性分组核算｜非实时在售状态如实标注',
        bars: [210, 175, 290, 240],
      }),
    },
    {
      outFile: 'og-brands.png',
      svgContent: buildClusterOgSvg({
        tag: '全品牌深度评测',
        headline: '34 家机场品牌档案与横向比较',
        subline: '光速云旗舰深评 · 15 家商业推荐与 19 家收录档案实证拆解',
        accentPill: '协议支持 · 客户端边界 · 优惠条件与待核实清单逐项核对',
        bars: [180, 265, 295, 220],
      }),
    },
    {
      outFile: 'og-ai-drama.png',
      svgContent: buildClusterOgSvg({
        tag: 'AI 工具与短剧制作',
        headline: 'AI 工具知识库、短剧成本与版权边界',
        subline: '45 款通用 AI · 40 款 AI 短剧漫剧工具 · 48 项免费开源资源',
        accentPill: '中立知识库（无推广入口）｜即梦/Seedance 与 剪映/CapCut 严格去重',
        bars: [165, 225, 275, 305],
      }),
    },
  ];

  for (const spec of ogSpecs) {
    const outPath = path.join(BRAND_DIR, spec.outFile);
    await page.setContent(
      `<!DOCTYPE html><html><body style="margin:0;padding:0;overflow:hidden;background:#FAF9F6;">${spec.svgContent}</body></html>`,
      { waitUntil: 'load' }
    );
    await page.screenshot({ path: outPath, type: 'png', clip: { x: 0, y: 0, width: 1200, height: 630 } });
    const sizeKB = (fs.statSync(outPath).size / 1024).toFixed(1);
    console.log(`Generated OG PNG: docs/public/brand/${spec.outFile} (${sizeKB} KB)`);
  }

  // 2. Generate <=720px WebP preview thumbnails for all 24 read-only evidence snapshots
  const evData = JSON.parse(fs.readFileSync(EVIDENCE_JSON, 'utf-8'));
  let origTotalBytes = 0;
  let thumbTotalBytes = 0;

  await page.setContent('<!DOCTYPE html><html><body></body></html>');

  for (const item of evData.items) {
    const origPath = path.join(PUBLIC_DIR, item.publicPath.replace(/^\//, ''));
    assert.ok(fs.existsSync(origPath), `Missing original evidence image: ${origPath}`);

    // Verify untouched SHA-256 before reading
    const currentSha = sha256File(origPath);
    assert.equal(currentSha, item.sha256, `SHA-256 mismatch on untouched evidence ${item.evidenceId}`);

    const origStat = fs.statSync(origPath);
    origTotalBytes += origStat.size;

    const ext = path.extname(origPath).toLowerCase();
    const mime = ext === '.png' ? 'image/png' : 'image/jpeg';
    const b64 = fs.readFileSync(origPath).toString('base64');
    const dataUri = `data:${mime};base64,${b64}`;

    const rendered = await page.evaluate(async ({ src, maxW }) => {
      const img = new Image();
      img.src = src;
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });
      const ratio = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
      const w = Math.round(img.naturalWidth * ratio);
      const h = Math.round(img.naturalHeight * ratio);
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      const webpDataUrl = canvas.toDataURL('image/webp', 0.82);
      return { w, h, webpDataUrl };
    }, { src: dataUri, maxW: 720 });

    assert.ok(rendered.webpDataUrl.startsWith('data:image/webp;base64,'), `WebP export failed for ${item.evidenceId}`);
    const webpBuf = Buffer.from(rendered.webpDataUrl.split(',')[1], 'base64');

    const relWithoutExt = item.publicPath.replace(/^\/evidence\//, '').replace(/\.[^.]+$/, '.webp');
    const thumbDiskPath = path.join(THUMB_ROOT, relWithoutExt);
    fs.mkdirSync(path.dirname(thumbDiskPath), { recursive: true });
    fs.writeFileSync(thumbDiskPath, webpBuf);

    thumbTotalBytes += webpBuf.length;
    item.thumbPath = `/evidence-thumbs/${relWithoutExt}`;
    item.thumbWidth = rendered.w;
    item.thumbHeight = rendered.h;

    // Re-verify original SHA-256 remains strictly unmodified
    assert.equal(sha256File(origPath), item.sha256, `Original evidence modified unexpectedly: ${item.evidenceId}`);
  }

  fs.writeFileSync(EVIDENCE_JSON, JSON.stringify(evData, null, 2) + '\n', 'utf-8');
  const origMB = (origTotalBytes / (1024 * 1024)).toFixed(2);
  const thumbMB = (thumbTotalBytes / (1024 * 1024)).toFixed(2);
  const savedPct = (((origTotalBytes - thumbTotalBytes) / origTotalBytes) * 100).toFixed(1);
  console.log(`Generated ${evData.items.length} WebP thumbnails: originals=${origMB} MB -> thumbs=${thumbMB} MB (-${savedPct}% payload, all 24 SHA-256 verified unchanged).`);
} finally {
  await browser.close();
}
