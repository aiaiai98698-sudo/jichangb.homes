<script setup lang="ts">
import { computed, ref } from 'vue';
import { calculatePlanMetrics } from '../utils/calc';

const props = withDefaults(
  defineProps<{
    defaultCycle?: 'monthly' | 'yearly' | 'one-time' | 'quarterly' | 'semi-annual';
  }>(),
  {
    defaultCycle: 'yearly',
  }
);

const billingCycle = ref<'monthly' | 'yearly' | 'one-time' | 'quarterly' | 'semi-annual'>(props.defaultCycle);
const actualPrice = ref<number>(99);
const trafficAmountGB = ref<number>(69);
const expectedMonthlyUsageGB = ref<number>(50);

const result = computed(() =>
  calculatePlanMetrics({
    billingCycle: billingCycle.value,
    actualPrice: Number(actualPrice.value),
    trafficAmountGB: Number(trafficAmountGB.value),
    expectedMonthlyUsageGB: Number(expectedMonthlyUsageGB.value),
  })
);
</script>

<template>
  <div class="jb-calc-card">
    <p class="jb-calc-title">套餐支出、流量成本与预计可用月数计算器</p>
    <div class="jb-calc-grid">
      <label>
        <span>付款周期</span>
        <select v-model="billingCycle">
          <option value="monthly">月付（每月重置）</option>
          <option value="quarterly">季付（每月重置）</option>
          <option value="semi-annual">半年付（每月重置）</option>
          <option value="yearly">年付（每月重置）</option>
          <option value="one-time">一次性（固定总流量）</option>
        </select>
      </label>
      <label>
        <span>实际支付总金额（元 CNY）</span>
        <input v-model.number="actualPrice" type="number" step="0.01" min="0.01" />
      </label>
      <label>
        <span>{{ billingCycle === 'one-time' ? '一次性总流量（GB）' : '每月重置额度（GB/月）' }}</span>
        <input v-model.number="trafficAmountGB" type="number" step="1" min="0.1" />
      </label>
      <label v-if="billingCycle === 'one-time'">
        <span>您预计每月消耗（GB/月）</span>
        <input v-model.number="expectedMonthlyUsageGB" type="number" step="1" min="1" />
      </label>
    </div>

    <div v-if="!result.valid" class="jb-calc-error" role="alert">
      {{ result.error }}
    </div>

    <div v-else class="jb-calc-results tabular-nums">
      <div v-if="result.yearlyEquivalentMonthly !== null" class="jb-res-item">
        <span class="jb-res-label">年付折合月价</span>
        <strong class="jb-res-val">¥{{ result.yearlyEquivalentMonthly }} / 月</strong>
        <small>公式：年付实付 ÷ 12（实际需一次付 ¥{{ actualPrice }}）</small>
      </div>
      <div v-if="result.monthlyAnnualizedBudget !== null" class="jb-res-item">
        <span class="jb-res-label">连续月付 12 个月总预算</span>
        <strong class="jb-res-val">¥{{ result.monthlyAnnualizedBudget }} / 年</strong>
        <small>假设：价格不变且连续购买 12 个月</small>
      </div>
      <div v-if="result.nominalCostPerGB !== null" class="jb-res-item">
        <span class="jb-res-label">名义每 GB 成本</span>
        <strong class="jb-res-val">¥{{ result.nominalCostPerGB.toFixed(4) }} / GB</strong>
        <small>基于名义额度计算，不含节点倍率损耗</small>
      </div>
      <div v-if="result.estimatedMonths !== null" class="jb-res-item">
        <span class="jb-res-label">一次性流量预计可用</span>
        <strong class="jb-res-val">约 {{ result.estimatedMonths }} 个月</strong>
        <small>仅为算术估算，不代表商家运营期限承诺</small>
      </div>
    </div>
  </div>
</template>

<style scoped>
.jb-calc-card {
  background: var(--jb-surface);
  border: 1px solid var(--jb-border);
  border-top: 3px solid var(--jb-ink);
  border-radius: var(--jb-radius-sm);
  padding: 20px;
  margin: 18px 0;
}
.jb-calc-title {
  margin: 0 0 14px !important;
  font-size: 18px;
  font-weight: 700;
  color: var(--jb-ink);
}
.jb-calc-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}
.jb-calc-grid label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13.5px;
  font-weight: 600;
}
.jb-calc-grid input, .jb-calc-grid select {
  padding: 8px 10px;
  border: 1px solid var(--jb-border);
  border-radius: 4px;
  background: var(--jb-bg);
  color: var(--jb-ink);
  font-size: 14px;
}
.jb-calc-error {
  margin-top: 14px;
  padding: 10px 12px;
  background: #FDECEC;
  color: #8A1C1C;
  border-radius: 4px;
  font-size: 13.5px;
  font-weight: 600;
}
.jb-calc-results {
  margin-top: 16px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}
.jb-res-item {
  background: var(--jb-bg);
  border: 1px solid var(--jb-border);
  padding: 12px;
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.jb-res-label {
  font-size: 12.5px;
  color: var(--jb-muted);
}
.jb-res-val {
  font-size: 20px;
  color: var(--jb-ink);
}
.jb-res-item small {
  font-size: 12px;
  color: var(--jb-muted);
}
</style>
