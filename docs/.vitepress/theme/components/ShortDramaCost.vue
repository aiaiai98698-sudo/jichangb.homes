<script setup lang="ts">
import { computed, ref } from 'vue';
import { calculateShortDramaBudget } from '../utils/calc';

const episodes = ref(12);
const secondsPerEpisode = ref(60);
const reworkFactor = ref(2.5);
const pricePerSecond = ref(0.5);
const membershipAllocated = ref(200);
const assetCost = ref(0);
const audioCost = ref(120);
const laborCost = ref(0);
const otherCost = ref(0);

const out = computed(() =>
  calculateShortDramaBudget({
    episodes: Number(episodes.value),
    secondsPerEpisode: Number(secondsPerEpisode.value),
    reworkFactor: Number(reworkFactor.value),
    pricePerSecond: Number(pricePerSecond.value),
    membershipAllocated: Number(membershipAllocated.value),
    assetCost: Number(assetCost.value),
    audioCost: Number(audioCost.value),
    laborCost: Number(laborCost.value),
    otherCost: Number(otherCost.value),
  })
);
</script>

<template>
  <div class="jb-sd-calc">
    <p class="jb-sd-title">AI 短剧与漫剧制作成本估算器（用户输入口径）</p>
    <p class="jb-sd-sub">
      下方默认数值仅为计算公式演示假设，不代表任何平台官方现行定价或收益保证；请按您实际选用的模型每秒计费或积分单价修改输入。
    </p>

    <div class="jb-sd-grid">
      <label><span>计划制作集数（集）</span><input v-model.number="episodes" type="number" min="1" step="1" /></label>
      <label><span>每集成片时长（秒）</span><input v-model.number="secondsPerEpisode" type="number" min="1" step="1" /></label>
      <label><span>生成及返工系数（倍）</span><input v-model.number="reworkFactor" type="number" min="0.1" step="0.1" /></label>
      <label><span>视频生成单价（元/秒）</span><input v-model.number="pricePerSecond" type="number" min="0" step="0.01" /></label>
      <label><span>未重复计入会员分摊（元）</span><input v-model.number="membershipAllocated" type="number" min="0" step="1" /></label>
      <label><span>外部素材与字体授权（元）</span><input v-model.number="assetCost" type="number" min="0" step="1" /></label>
      <label><span>配音与音乐生成/版权（元）</span><input v-model.number="audioCost" type="number" min="0" step="1" /></label>
      <label><span>剪辑/剧本人工费用（元）</span><input v-model.number="laborCost" type="number" min="0" step="1" /></label>
      <label><span>其他未计入杂费（元）</span><input v-model.number="otherCost" type="number" min="0" step="1" /></label>
    </div>

    <div v-if="!out.valid" class="jb-sd-err" role="alert">{{ out.error }}</div>
    <div v-else class="jb-sd-res tabular-nums">
      <div><span>预计计费生成时长</span><strong>{{ out.estimatedGeneratedSeconds }} 秒</strong></div>
      <div><span>视频生成费用</span><strong>¥{{ out.generationCost }}</strong></div>
      <div><span>非重复附加费用合计</span><strong>¥{{ out.extraNonDuplicatedCost }}</strong></div>
      <div><span>项目总预算估算</span><strong>¥{{ out.totalBudget }}</strong></div>
      <div><span>平均每集成本</span><strong>¥{{ out.costPerEpisode }}</strong></div>
    </div>
  </div>
</template>

<style scoped>
.jb-sd-calc {
  background: var(--jb-surface);
  border: 1px solid var(--jb-border);
  border-top: 3px solid var(--jb-gold);
  border-radius: var(--jb-radius-sm);
  padding: 20px;
  margin: 18px 0;
}
.jb-sd-title {
  margin: 0 0 6px !important;
  font-size: 18px;
  font-weight: 700;
  color: var(--jb-ink);
}
.jb-sd-sub {
  margin: 0 0 14px;
  font-size: 13px;
  color: var(--jb-muted);
}
.jb-sd-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(185px, 1fr));
  gap: 10px;
}
.jb-sd-grid label {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12.5px;
  font-weight: 600;
}
.jb-sd-grid input {
  padding: 7px 9px;
  border: 1px solid var(--jb-border);
  border-radius: 4px;
  background: var(--jb-bg);
  color: var(--jb-ink);
  font-size: 14px;
}
.jb-sd-err {
  margin-top: 12px;
  padding: 10px;
  background: #FDECEC;
  color: #8A1C1C;
  font-size: 13px;
  border-radius: 4px;
}
.jb-sd-res {
  margin-top: 14px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 10px;
}
.jb-sd-res > div {
  background: var(--jb-bg);
  border: 1px solid var(--jb-border);
  padding: 10px 12px;
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.jb-sd-res span {
  font-size: 12px;
  color: var(--jb-muted);
}
.jb-sd-res strong {
  font-size: 18px;
  color: var(--jb-ink);
}
</style>
