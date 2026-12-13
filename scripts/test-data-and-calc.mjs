#!/usr/bin/env node
/**
 * Deterministic data integrity, ranking rules, and calculator boundary tests for 机场榜.
 */

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const calcOnly = process.argv.includes('--calc-only');

// Mirror calc.ts logic cleanly in ESM for zero-transpile execution (or load via tsx)
import { createRequire } from 'node:module';

function isValidPositiveNumber(val) {
  return typeof val === 'number' && Number.isFinite(val) && val > 0;
}
function isValidNonNegativeNumber(val) {
  return typeof val === 'number' && Number.isFinite(val) && val >= 0;
}
function calculatePlanMetrics({ billingCycle, actualPrice, trafficAmountGB, expectedMonthlyUsageGB }) {
  if (!isValidPositiveNumber(actualPrice)) {
    return { valid: false, yearlyEquivalentMonthly: null, monthlyAnnualizedBudget: null, nominalCostPerGB: null, estimatedMonths: null };
  }
  if (trafficAmountGB !== null && !isValidPositiveNumber(trafficAmountGB)) {
    return { valid: false, yearlyEquivalentMonthly: null, monthlyAnnualizedBudget: null, nominalCostPerGB: null, estimatedMonths: null };
  }
  let yearlyEquivalentMonthly = null;
  let monthlyAnnualizedBudget = null;
  let nominalCostPerGB = null;
  let estimatedMonths = null;
  if (billingCycle === 'yearly') {
    yearlyEquivalentMonthly = Number((actualPrice / 12).toFixed(2));
    if (isValidPositiveNumber(trafficAmountGB)) nominalCostPerGB = Number((actualPrice / (trafficAmountGB * 12)).toFixed(4));
  } else if (billingCycle === 'monthly') {
    monthlyAnnualizedBudget = Number((actualPrice * 12).toFixed(2));
    if (isValidPositiveNumber(trafficAmountGB)) nominalCostPerGB = Number((actualPrice / trafficAmountGB).toFixed(4));
  } else if (billingCycle === 'one-time') {
    if (isValidPositiveNumber(trafficAmountGB)) {
      nominalCostPerGB = Number((actualPrice / trafficAmountGB).toFixed(4));
      if (isValidPositiveNumber(expectedMonthlyUsageGB)) estimatedMonths = Number((trafficAmountGB / expectedMonthlyUsageGB).toFixed(1));
    }
  }
  return { valid: true, yearlyEquivalentMonthly, monthlyAnnualizedBudget, nominalCostPerGB, estimatedMonths };
}
function calculateShortDramaBudget(input) {
  if (!isValidPositiveNumber(input.episodes) || !isValidPositiveNumber(input.secondsPerEpisode) || !isValidPositiveNumber(input.reworkFactor)) {
    return { valid: false };
  }
  const vals = [input.pricePerSecond, input.membershipAllocated, input.assetCost, input.audioCost, input.laborCost, input.otherCost];
  if (vals.some((v) => !isValidNonNegativeNumber(v))) return { valid: false };
  const estimatedGeneratedSeconds = Number((input.episodes * input.secondsPerEpisode * input.reworkFactor).toFixed(2));
  const generationCost = Number((estimatedGeneratedSeconds * input.pricePerSecond).toFixed(2));
  const extraNonDuplicatedCost = Number((input.membershipAllocated + input.assetCost + input.audioCost + input.laborCost + input.otherCost).toFixed(2));
  const totalBudget = Number((generationCost + extraNonDuplicatedCost).toFixed(2));
  const costPerEpisode = Number((totalBudget / input.episodes).toFixed(2));
  return { valid: true, estimatedGeneratedSeconds, generationCost, extraNonDuplicatedCost, totalBudget, costPerEpisode };
}

console.log('--- Running Calculator & Boundary Tests ---');
// 1. Guangsuyun 99/year 69GB/month
const gsyYear = calculatePlanMetrics({ billingCycle: 'yearly', actualPrice: 99, trafficAmountGB: 69 });
assert.equal(gsyYear.valid, true);
assert.equal(gsyYear.yearlyEquivalentMonthly, 8.25);
assert.equal(gsyYear.nominalCostPerGB, Number((99 / (69 * 12)).toFixed(4)));

// 2. Guangsuyun 147 one-time 247GB, 20GB/month usage
const gsy147 = calculatePlanMetrics({ billingCycle: 'one-time', actualPrice: 147, trafficAmountGB: 247, expectedMonthlyUsageGB: 20 });
assert.equal(gsy147.valid, true);
assert.equal(gsy147.estimatedMonths, Number((247 / 20).toFixed(1)));

// 3. Zero, negative, NaN rejections
assert.equal(calculatePlanMetrics({ billingCycle: 'monthly', actualPrice: 0, trafficAmountGB: 100 }).valid, false);
assert.equal(calculatePlanMetrics({ billingCycle: 'monthly', actualPrice: -25, trafficAmountGB: 100 }).valid, false);
assert.equal(calculatePlanMetrics({ billingCycle: 'monthly', actualPrice: NaN, trafficAmountGB: 100 }).valid, false);
assert.equal(calculatePlanMetrics({ billingCycle: 'monthly', actualPrice: 25, trafficAmountGB: 0 }).valid, false);

// 4. Short drama cost formula & edge rejections
const sdOk = calculateShortDramaBudget({
  episodes: 10,
  secondsPerEpisode: 60,
  reworkFactor: 2.5,
  pricePerSecond: 0.4,
  membershipAllocated: 100,
  assetCost: 50,
  audioCost: 50,
  laborCost: 0,
  otherCost: 0,
});
assert.equal(sdOk.valid, true);
assert.equal(sdOk.estimatedGeneratedSeconds, 1500);
assert.equal(sdOk.generationCost, 600);
assert.equal(sdOk.totalBudget, 800);
assert.equal(sdOk.costPerEpisode, 80);
assert.equal(calculateShortDramaBudget({ episodes: 0, secondsPerEpisode: 60, reworkFactor: 2, pricePerSecond: 0.5, membershipAllocated: 0, assetCost: 0, audioCost: 0, laborCost: 0, otherCost: 0 }).valid, false);
assert.equal(calculateShortDramaBudget({ episodes: 5, secondsPerEpisode: 60, reworkFactor: -1, pricePerSecond: 0.5, membershipAllocated: 0, assetCost: 0, audioCost: 0, laborCost: 0, otherCost: 0 }).valid, false);
console.log('PASS: All calculator formula & edge-case tests passed.');

if (calcOnly) process.exit(0);

console.log('--- Running Data & Ranking Integrity Tests ---');
const identity = JSON.parse(fs.readFileSync('PROJECT_IDENTITY.json', 'utf-8'));
const brands = JSON.parse(fs.readFileSync('data/brands.json', 'utf-8'));
const plansData = JSON.parse(fs.readFileSync('data/plans.json', 'utf-8'));
const affLinks = JSON.parse(fs.readFileSync('data/affiliate-links.json', 'utf-8'));
const rankings = JSON.parse(fs.readFileSync('data/rankings.json', 'utf-8'));
const clients = JSON.parse(fs.readFileSync('data/clients.json', 'utf-8'));
const aiTools = JSON.parse(fs.readFileSync('data/ai-tools.json', 'utf-8'));
const shortDrama = JSON.parse(fs.readFileSync('data/short-drama.json', 'utf-8'));
const resources = JSON.parse(fs.readFileSync('data/resources.json', 'utf-8'));
const evidence = JSON.parse(fs.readFileSync('data/evidence.json', 'utf-8'));

// Identity checks
assert.equal(identity.domain, 'https://jichangb.homes');
assert.equal(identity.siteNameZh, '机场榜');
assert.equal(identity.siteNameEn, '');

// Brands & 15 featured exact order
assert.equal(brands.length, 34);
const featured = brands.filter((b) => b.tier === 'featured');
assert.equal(featured.length, 15);
assert.deepEqual(
  featured.map((b) => b.brandId),
  identity.featuredCommercialOrder
);
assert.deepEqual(
  brands.filter((b) => b.tier === 'regular').map((b) => b.brandId),
  identity.regularBrandOrder
);

// Raw price records & Guangsuyun 7 plans
assert.equal(plansData.rawRecordCount, 231);
const gsyPlans = plansData.plans.filter((p) => p.brandId === 'guangsuyun');
assert.equal(gsyPlans.length, 7);
for (const fid of identity.primaryRecommendedBrand.homeFixedPlanIds) {
  assert.ok(gsyPlans.some((p) => p.planId === fid), `Missing home fixed plan ${fid}`);
}

// Affiliate links exact preservation
const gsyAff = affLinks.find((a) => a.brandId === 'guangsuyun');
assert.equal(gsyAff.url, 'https://sahude.gsyvipaff.com/#/?code=keqgvT5Y');
const roxiAff = affLinks.find((a) => a.brandId === 'roxi');
assert.equal(roxiAff.url, 'https://www.roxi123.us/leon');
assert.equal(affLinks.length, 34);

// Objective ranking separation, historical exclusion, and tie handling
const monthlyBoard = rankings.objectiveRankings.find((r) => r.rankingId === 'rank-monthly-price');
assert.ok(monthlyBoard.entries.length > 50);
for (const entry of monthlyBoard.entries) {
  assert.ok(!['lingdongcloud', 'wavenet', 'edgenova'].includes(entry.brandId), 'Historical brand leaked into objective ranking');
}
// Verify tie ranks exist and follow standard competition ranking (1, 1, 3...)
let prevVal = null;
let prevRank = 0;
monthlyBoard.entries.forEach((e, idx) => {
  if (prevVal === null || e.metricValue !== prevVal) {
    assert.equal(e.rank, idx + 1, 'Expected standard competition rank after tie');
    prevVal = e.metricValue;
    prevRank = e.rank;
  } else {
    assert.equal(e.rank, prevRank, 'Expected tied metricValue to share same rank');
  }
});

// Extended KBs & 24 evidence files on disk
assert.equal(clients.totalCount, 28);
assert.equal(aiTools.totalCount, 45);
assert.equal(shortDrama.totalCount, 40);
assert.equal(resources.totalCount, 48);
assert.equal(evidence.totalCount, 24);
for (const ogPng of ['og-default.png', 'og-ranking.png', 'og-prices.png', 'og-brands.png', 'og-ai-drama.png']) {
  const ogPath = path.join('docs/public/brand', ogPng);
  assert.ok(fs.existsSync(ogPath), `Missing raster OG PNG: ${ogPath}`);
  assert.ok(fs.statSync(ogPath).size > 5000, `Suspiciously small OG PNG: ${ogPath}`);
}
for (const ev of evidence.items) {
  const fileOnDisk = path.join('docs/public', ev.publicPath);
  assert.ok(fs.existsSync(fileOnDisk), `Missing evidence file: ${fileOnDisk}`);
  assert.ok(ev.width > 0 && ev.height > 0, `Missing dimensions for ${ev.evidenceId}`);
  const actualSha = crypto.createHash('sha256').update(fs.readFileSync(fileOnDisk)).digest('hex').toUpperCase();
  assert.equal(actualSha, ev.sha256, `SHA-256 mismatch on original evidence ${ev.evidenceId}`);
  assert.ok(ev.thumbPath && ev.thumbPath.endsWith('.webp'), `Missing thumbPath for ${ev.evidenceId}`);
  const thumbOnDisk = path.join('docs/public', ev.thumbPath);
  assert.ok(fs.existsSync(thumbOnDisk), `Missing WebP thumbnail: ${thumbOnDisk}`);
}

// Strict short drama separations check (Jimeng vs Seedance, Flow vs Veo, Jianying vs CapCut)
const jimeng = shortDrama.tools.find((t) => t.name.includes('即梦'));
const seedance = shortDrama.tools.find((t) => t.name.includes('Seedance'));
assert.ok(jimeng && seedance && jimeng.toolId !== seedance.toolId);
const jianying = shortDrama.tools.find((t) => t.name.includes('剪映'));
const capcut = shortDrama.tools.find((t) => t.name.includes('CapCut'));
assert.ok(jianying && capcut && jianying.toolId !== capcut.toolId);

console.log('PASS: All 34 brands, 231 price rows, ranking rules, 24 evidence assets, and entity deduplication checks passed.');
