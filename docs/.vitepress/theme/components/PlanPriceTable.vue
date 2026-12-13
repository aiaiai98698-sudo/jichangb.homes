<script setup lang="ts">
import { computed, ref } from 'vue';
import plansData from '../../../../data/plans.json';
import { formatIsoDateYmd } from '../utils/calc';

const props = withDefaults(
  defineProps<{
    brandId?: string;
    cycleFilter?: string;
    includeHistorical?: boolean;
    limit?: number;
  }>(),
  {
    cycleFilter: 'all',
    includeHistorical: true,
    limit: 300,
  }
);

const selectedCycle = ref(props.cycleFilter);
const keyword = ref('');
const hideHistorical = ref(!props.includeHistorical);

const filteredPlans = computed(() => {
  const q = keyword.value.trim().toLowerCase();
  return plansData.plans
    .filter((p) => {
      if (props.brandId && p.brandId !== props.brandId) return false;
      if (hideHistorical.value && p.saleStatus === 'historical') return false;
      if (selectedCycle.value !== 'all' && p.billingCycle !== selectedCycle.value) return false;
      if (q && !`${p.brandName} ${p.name}`.toLowerCase().includes(q)) return false;
      return true;
    })
    .slice(0, props.limit);
});

const cycleOrder = ['monthly', 'quarterly', 'semi-annual', 'yearly', 'biennial', 'triennial', 'one-time', 'free', 'unknown'];
const sortedPlans = computed(() =>
  [...filteredPlans.value].sort((a, b) => {
    const ia = cycleOrder.indexOf(a.billingCycle);
    const ib = cycleOrder.indexOf(b.billingCycle);
    if (ia !== ib) return ia - ib;
    return (a.price ?? 999999) - (b.price ?? 999999);
  })
);
</script>

<template>
  <div class="jb-price-panel">
    <div v-if="!brandId" class="jb-price-toolbar">
      <label class="jb-field">
        <span>付款周期：</span>
        <select v-model="selectedCycle">
          <option value="all">全部周期</option>
          <option value="monthly">月付</option>
          <option value="quarterly">季付</option>
          <option value="semi-annual">半年付</option>
          <option value="yearly">年付</option>
          <option value="one-time">一次性</option>
          <option value="biennial">两年付</option>
          <option value="triennial">三年付</option>
        </select>
      </label>
      <label class="jb-field">
        <span>关键词筛选：</span>
        <input v-model="keyword" type="search" placeholder="输入品牌或套餐名..." />
      </label>
      <label class="jb-check">
        <input v-model="hideHistorical" type="checkbox" />
        <span>隐藏已标注历史停售记录</span>
      </label>
    </div>

    <div class="jb-table-scroll">
      <table class="jb-table">
        <thead>
          <tr>
            <th v-if="!brandId">品牌</th>
            <th>套餐名称</th>
            <th>付款周期</th>
            <th>实际付款</th>
            <th>流量与周期</th>
            <th>折算 / 单位成本参考</th>
            <th>状态与资料日期</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in sortedPlans" :key="p.planId">
            <td v-if="!brandId">
              <a :href="`/brands/${p.brandId}/`">{{ p.brandName }}</a>
            </td>
            <td><strong>{{ p.name }}</strong></td>
            <td>{{ p.billingCycleLabel }}</td>
            <td class="tabular-nums">
              <template v-if="p.price !== null">
                {{ p.currency === 'USD' ? '$' : '¥' }}{{ p.price }}
              </template>
              <template v-else>待核实</template>
            </td>
            <td class="tabular-nums">
              <template v-if="p.trafficGB !== null">
                {{ Number.isInteger(p.trafficGB) ? p.trafficGB : p.trafficGB.toFixed(1) }}GB（{{ p.trafficCycleLabel }}）
              </template>
              <template v-else>未注明</template>
            </td>
            <td class="tabular-nums">
              <span v-if="p.yearlyEquivalentMonthly !== null">折合 ¥{{ p.yearlyEquivalentMonthly }}/月</span>
              <span v-if="p.yearlyEquivalentMonthly !== null && p.nominalCostPerGB !== null"> · </span>
              <span v-if="p.nominalCostPerGB !== null">¥{{ p.nominalCostPerGB.toFixed(3) }}/GB</span>
              <span v-if="p.yearlyEquivalentMonthly === null && p.nominalCostPerGB === null">条件不足不计算</span>
            </td>
            <td>
              <span class="jb-badge" :class="p.saleStatus === 'historical' ? 'jb-badge-warn' : 'jb-badge-slate'">
                {{ p.saleStatusLabel }}（{{ formatIsoDateYmd(p.sourceDate) }}）
              </span>
            </td>
          </tr>
          <tr v-if="sortedPlans.length === 0">
            <td :colspan="brandId ? 6 : 7">当前筛选条件下暂无匹配套餐记录。</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.jb-price-panel {
  margin: 16px 0;
}
.jb-price-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 18px;
  padding: 12px 14px;
  background: var(--jb-bg);
  border: 1px solid var(--jb-border);
  border-bottom: none;
  font-size: 13.5px;
}
.jb-field {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.jb-field select, .jb-field input {
  padding: 6px 10px;
  border: 1px solid var(--jb-border);
  border-radius: 4px;
  background: var(--jb-surface);
  color: var(--jb-ink);
  font-size: 13.5px;
}
.jb-check {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}
.jb-table-scroll {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  border: 1px solid var(--jb-border);
}
</style>
