<script setup lang="ts">
import brandsData from '../../../../data/brands.json';
import plansData from '../../../../data/plans.json';
import AffiliateCTA from './AffiliateCTA.vue';

const gsy = brandsData.find((b) => b.brandId === 'guangsuyun')!;
// 首页严格固定四档，按月付 -> 年付 -> 一次性固定顺序，禁止自动排序或智能化标签
const fixedIds = [
  'guangsuyun-speed',
  'guangsuyun-quantum',
  'guangsuyun-lite-yearly',
  'guangsuyun-snooker-147',
];

const fixedPlans = fixedIds
  .map((id) => plansData.plans.find((p) => p.planId === id))
  .filter((p): p is NonNullable<typeof p> => Boolean(p));

function formatCycleHighlight(p: (typeof fixedPlans)[number]) {
  if (p.planId === 'guangsuyun-lite-yearly') {
    return '实际年付 99 元（折合 8.25 元/月，不打折）';
  }
  if (p.planId === 'guangsuyun-snooker-147') {
    return '一次性 247GB 总流量（非每月重置，不打折）';
  }
  if (p.planId === 'guangsuyun-speed') {
    return '全球 IPLC · 1 倍流量 · 单节点标称最高 2.5Gbps';
  }
  return '月付大流量方案 · 含多地区节点覆盖资料';
}
</script>

<template>
  <section class="jb-featured-panel" aria-labelledby="gsy-flagship-title">
    <div class="jb-featured-head">
      <div>
        <div class="jb-featured-tags">
          <span class="jb-badge jb-badge-ink">第一主推品牌</span>
          <span class="jb-badge jb-badge-gold">2020 年运营资料</span>
          <span class="jb-badge jb-badge-slate">IEPL / IPLC / VLESS</span>
        </div>
        <h2 id="gsy-flagship-title" class="jb-featured-title">
          光速云（固定代表套餐 4 档 · 旗舰专项）
        </h2>
        <p class="jb-featured-desc">
          {{ gsy.answerFirst }}
        </p>
      </div>
      <div class="jb-featured-links">
        <a href="/brands/guangsuyun/" class="jb-btn jb-btn-outline">阅读光速云 7 档深评 →</a>
      </div>
    </div>

    <div class="jb-fixed-plan-grid">
      <article v-for="(plan, idx) in fixedPlans" :key="plan.planId" class="jb-plan-card">
        <div class="jb-plan-top">
          <span class="jb-plan-seq tabular-nums">0{{ idx + 1 }} · {{ plan.billingCycleLabel }}</span>
          <span class="jb-badge jb-badge-slate">{{ plan.saleStatusLabel }}</span>
        </div>
        <h3 class="jb-plan-name">{{ plan.name.replace('光速云·', '') }}</h3>
        <div class="jb-plan-price tabular-nums">
          <span class="jb-price-num">¥{{ plan.price }}</span>
          <span class="jb-price-unit">/{{ plan.billingCycle === 'yearly' ? '年' : plan.billingCycle === 'one-time' ? '次' : '月' }}</span>
        </div>
        <div class="jb-plan-traffic tabular-nums">
          流量额度：<strong>{{ plan.trafficGB }}GB</strong>（{{ plan.trafficCycleLabel }}）
        </div>
        <p class="jb-plan-note">{{ formatCycleHighlight(plan) }}</p>
      </article>
    </div>

    <div class="jb-featured-foot">
      <AffiliateCTA brand-id="guangsuyun" label="前往光速云注册（新人优惠码 AMM）" variant="gold" />
      <p class="jb-fixed-notice">
        说明：上述 4 档展示顺序严格固定为「月付 → 年付 → 一次性」，不受筛选器或商业点击影响；完整 7 档套餐、折扣明细与 2026-08-19 实测解锁快照请查阅 <a href="/brands/guangsuyun/">光速云完整评测页</a>。
      </p>
    </div>
  </section>
</template>

<style scoped>
.jb-featured-panel {
  background: var(--jb-surface);
  border: 1px solid var(--jb-border);
  border-top: 4px solid var(--jb-gold);
  border-radius: var(--jb-radius-md);
  padding: 24px;
}
.jb-featured-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 18px;
}
.jb-featured-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
}
.jb-featured-title {
  margin: 0 0 8px !important;
  padding: 0 !important;
  border: none !important;
  font-size: 22px !important;
}
.jb-featured-desc {
  margin: 0;
  max-width: 780px;
  font-size: 14.5px;
  color: var(--jb-muted);
}
.jb-fixed-plan-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}
@media (max-width: 960px) {
  .jb-fixed-plan-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 540px) {
  .jb-fixed-plan-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
.jb-plan-card {
  background: var(--jb-bg);
  border: 1px solid var(--jb-border);
  border-radius: var(--jb-radius-sm);
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.jb-plan-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.jb-plan-seq {
  font-size: 12px;
  font-weight: 700;
  color: var(--jb-gold-deep);
}
.jb-plan-name {
  margin: 0 !important;
  font-size: 16px !important;
  font-weight: 700;
  color: var(--jb-ink);
}
.jb-plan-price {
  display: flex;
  align-items: baseline;
  gap: 2px;
}
.jb-price-num {
  font-size: 26px;
  font-weight: 800;
  color: var(--jb-ink);
}
.jb-price-unit {
  font-size: 13px;
  color: var(--jb-muted);
}
.jb-plan-traffic {
  font-size: 13.5px;
  color: var(--jb-ink);
}
.jb-plan-note {
  margin: 0;
  font-size: 12.5px;
  color: var(--jb-muted);
  line-height: 1.5;
}
.jb-featured-foot {
  margin-top: 16px;
}
.jb-fixed-notice {
  margin: 10px 0 0;
  font-size: 12.5px;
  color: var(--jb-muted);
}
</style>
