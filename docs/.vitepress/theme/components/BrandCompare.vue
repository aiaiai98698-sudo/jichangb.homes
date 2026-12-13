<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import brandsData from '../../../../data/brands.json';
import plansData from '../../../../data/plans.json';
import evidenceData from '../../../../data/evidence.json';

const selectedIds = ref<string[]>(['guangsuyun', 'twilight', 'xingdaomeng', 'roxi']);
const onlyDiff = ref(false);
const savedIds = ref<string[]>([]);
const copyStatus = ref('');

onMounted(() => {
  try {
    const raw = localStorage.getItem('jb_compare_bookmarks');
    if (raw) savedIds.value = JSON.parse(raw);
  } catch {
    // ignore storage restriction
  }
});

function toggleBrand(id: string) {
  if (selectedIds.value.includes(id)) {
    if (selectedIds.value.length > 2) {
      selectedIds.value = selectedIds.value.filter((x) => x !== id);
    }
  } else if (selectedIds.value.length < 4) {
    selectedIds.value = [...selectedIds.value, id];
  }
}

function saveSelection() {
  savedIds.value = [...selectedIds.value];
  try {
    localStorage.setItem('jb_compare_bookmarks', JSON.stringify(savedIds.value));
    copyStatus.value = '已保存当前比较组合到本地浏览器';
    setTimeout(() => (copyStatus.value = ''), 2500);
  } catch {
    // ignore
  }
}

function loadSaved() {
  if (savedIds.value.length >= 2) {
    selectedIds.value = [...savedIds.value];
  }
}

const selectedBrands = computed(() =>
  selectedIds.value
    .map((id) => brandsData.find((b) => b.brandId === id))
    .filter((b): b is NonNullable<typeof b> => Boolean(b))
);

function getBrandPlansSummary(brandId: string) {
  const list = plansData.plans.filter((p) => p.brandId === brandId && p.price !== null);
  if (!list.length) return '仅文字描述入门参考（缺完整表格）';
  const monthly = list.filter((p) => p.billingCycle === 'monthly').sort((a, b) => (a.price ?? 0) - (b.price ?? 0))[0];
  const yearly = list.filter((p) => p.billingCycle === 'yearly').sort((a, b) => (a.price ?? 0) - (b.price ?? 0))[0];
  const parts: string[] = [];
  if (monthly) parts.push(`月付最低 ¥${monthly.price} (${monthly.trafficGB ?? '?'}GB)`);
  if (yearly) parts.push(`年付 ¥${yearly.price} (折合 ¥${yearly.yearlyEquivalentMonthly}/月)`);
  if (!parts.length) parts.push(`首档 ${list[0].billingCycleLabel} ¥${list[0].price}`);
  return parts.join('；');
}

const rows = computed(() => {
  const specs = [
    { key: 'tier', label: '收录类型', fn: (b: (typeof selectedBrands.value)[number]) => b.tierLabel },
    { key: 'founded', label: '运营年份资料', fn: (b: (typeof selectedBrands.value)[number]) => (b.foundedYear ? `${b.foundedYear} 年` : '未注明') },
    { key: 'plans', label: '代表套餐价格', fn: (b: (typeof selectedBrands.value)[number]) => getBrandPlansSummary(b.brandId) },
    { key: 'routes', label: '线路资料', fn: (b: (typeof selectedBrands.value)[number]) => (b.routes.length ? b.routes.join(' / ') : '未详述') },
    { key: 'protocols', label: '协议资料', fn: (b: (typeof selectedBrands.value)[number]) => (b.protocols.length ? b.protocols.join(' / ') : '未详述') },
    { key: 'clients', label: '客户端条件', fn: (b: (typeof selectedBrands.value)[number]) => b.clientSummary || '待核实' },
    { key: 'coupon', label: '已知优惠码', fn: (b: (typeof selectedBrands.value)[number]) => b.couponCode || '无/未注明' },
    {
      key: 'evidence',
      label: '实测截图档案',
      fn: (b: (typeof selectedBrands.value)[number]) => {
        const cnt = evidenceData.items.filter((e) => e.brandId === b.brandId).length;
        return cnt > 0 ? `有 ${cnt} 张历史实测截图` : '暂无实测截图';
      },
    },
    { key: 'limits', label: '限制与核查重点', fn: (b: (typeof selectedBrands.value)[number]) => b.limitsSummary || '核对最新在售条款' },
  ];

  return specs
    .map((s) => {
      const vals = selectedBrands.value.map(s.fn);
      const allSame = new Set(vals).size <= 1;
      return { ...s, vals, allSame };
    })
    .filter((r) => !onlyDiff.value || !r.allSame);
});

function copyCompareSummary() {
  if (typeof navigator === 'undefined' || !navigator.clipboard) return;
  const header = `机场榜横向比较（${selectedBrands.value.map((b) => b.name).join(' vs ')}）\n`;
  const body = rows.value
    .map((r) => `${r.label}：${selectedBrands.value.map((b, i) => `${b.name}=${r.vals[i]}`).join(' | ')}`)
    .join('\n');
  navigator.clipboard.writeText(header + body).then(() => {
    copyStatus.value = '已复制当前横向比较文本';
    setTimeout(() => (copyStatus.value = ''), 2500);
  });
}
</script>

<template>
  <div class="jb-compare">
    <div class="jb-compare-picker">
      <div class="jb-picker-head">
        <strong>选择 2—4 家品牌进行参数与依据对照（当前已选 {{ selectedIds.length }}/4）：</strong>
        <div class="jb-picker-actions">
          <label class="jb-check">
            <input v-model="onlyDiff" type="checkbox" />
            <span>仅显示差异项</span>
          </label>
          <button type="button" class="jb-btn jb-btn-outline" @click="saveSelection">本地收藏组合</button>
          <button v-if="savedIds.length >= 2" type="button" class="jb-btn jb-btn-outline" @click="loadSaved">载入收藏</button>
          <button type="button" class="jb-btn jb-btn-primary" @click="copyCompareSummary">复制对比结果</button>
        </div>
      </div>
      <p v-if="copyStatus" class="jb-status-tip" role="status">{{ copyStatus }}</p>
      <div class="jb-chip-pool">
        <button
          v-for="b in brandsData"
          :key="b.brandId"
          type="button"
          class="jb-chip"
          :class="{ active: selectedIds.includes(b.brandId) }"
          :disabled="!selectedIds.includes(b.brandId) && selectedIds.length >= 4"
          @click="toggleBrand(b.brandId)"
        >
          {{ b.name }}
        </button>
      </div>
    </div>

    <div class="jb-table-scroll">
      <table class="jb-table">
        <thead>
          <tr>
            <th>比较维度</th>
            <th v-for="b in selectedBrands" :key="b.brandId">
              <a :href="b.canonicalUrl">{{ b.name }}</a>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.key">
            <th>{{ row.label }}</th>
            <td v-for="(val, idx) in row.vals" :key="idx">{{ val }}</td>
          </tr>
          <tr>
            <th>品牌详情与入口</th>
            <td v-for="b in selectedBrands" :key="b.brandId">
              <a :href="b.canonicalUrl">完整评测</a> ·
              <a :href="b.affiliateUrl" target="_blank" rel="nofollow sponsored noopener">注册入口↗</a>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p class="jb-compare-note">
      比较口径声明：本工具仅并列呈现资料字段与差异，不自动生成「最佳品牌」或根据佣金产生胜负结论；未知字段不视作较差或零值。
    </p>
  </div>
</template>

<style scoped>
.jb-compare-picker {
  background: var(--jb-bg);
  border: 1px solid var(--jb-border);
  padding: 16px;
  margin-bottom: 16px;
  border-radius: var(--jb-radius-sm);
}
.jb-picker-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
  font-size: 14px;
}
.jb-picker-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.jb-check {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13.5px;
  cursor: pointer;
}
.jb-status-tip {
  margin: 0 0 10px;
  padding: 6px 10px;
  background: var(--jb-ok-bg);
  color: var(--jb-ok-ink);
  font-size: 13px;
  border-radius: 4px;
}
.jb-chip-pool {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.jb-chip {
  padding: 5px 10px;
  font-size: 12.5px;
  background: var(--jb-surface);
  border: 1px solid var(--jb-border);
  border-radius: 4px;
  cursor: pointer;
  color: var(--jb-ink);
}
.jb-chip.active {
  background: var(--jb-ink);
  color: #FFFFFF;
  border-color: var(--jb-ink);
}
.jb-chip:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.jb-table-scroll {
  overflow-x: auto;
  border: 1px solid var(--jb-border);
}
.jb-compare-note {
  margin: 12px 0 0;
  font-size: 12.5px;
  color: var(--jb-muted);
}
</style>
