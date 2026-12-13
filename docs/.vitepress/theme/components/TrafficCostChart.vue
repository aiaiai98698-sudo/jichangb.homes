<script setup lang="ts">
import { computed } from 'vue';
import rankingsData from '../../../../data/rankings.json';
import siteCounts from '../../../../data/site-counts.json';

const knowledgeData = siteCounts;

const props = withDefaults(
  defineProps<{
    type: 'monthly-price' | 'nominal-cost' | 'evidence-coverage' | 'route-illustration';
    title?: string;
    limit?: number;
  }>(),
  {
    limit: 12,
  }
);

const monthlyRows = computed(() => {
  const b = rankingsData.objectiveRankings.find((r) => r.rankingId === 'rank-monthly-price');
  return (b?.entries || []).slice(0, props.limit);
});

const costRows = computed(() => {
  const b = rankingsData.objectiveRankings.find((r) => r.rankingId === 'rank-traffic-cost');
  return (b?.entries || []).slice(0, props.limit);
});

const maxMonthlyPrice = computed(() =>
  Math.max(...monthlyRows.value.map((r) => Number(r.metricValue) || 0), 1)
);
const maxNominalCost = computed(() =>
  Math.max(...costRows.value.map((r) => Number(r.metricValue) || 0), 0.01)
);

const chartTitle = computed(() => {
  if (props.title) return props.title;
  switch (props.type) {
    case 'monthly-price':
      return '月付入门与常见档位实付金额对照（资料快照 Top 12 低价）';
    case 'nominal-cost':
      return '月付名义每 GB 成本对照（价格 ÷ 月度名义流量）';
    case 'evidence-coverage':
      return '机场榜全库事实与证据覆盖统计（非性能评分）';
    case 'route-illustration':
      return '代理访问通用网络路径技术原理示意（非任何品牌实际物理拓扑）';
  }
});
</script>

<template>
  <figure class="obs-frame">
    <header class="obs-head">
      <div class="obs-head-meta">
        <span class="obs-pill">网络数据观测台</span>
        <span class="obs-pill obs-pill-muted">
          {{ type === 'route-illustration' ? '原理示意图' : '来源：2026-12 资料快照' }}
        </span>
      </div>
      <p class="obs-title">{{ chartTitle }}</p>
    </header>

    <div class="obs-canvas-wrap">
      <!-- 1. 月付价格零基线条形图 -->
      <svg
        v-if="type === 'monthly-price'"
        viewBox="0 0 880 420"
        width="880"
        height="420"
        role="img"
        :aria-label="chartTitle"
      >
        <rect width="880" height="420" fill="#101827" rx="4" />
        <line v-for="x in [240, 390, 540, 690, 820]" :key="x" :x1="x" y1="36" :x2="x" y2="375" stroke="#29374B" stroke-dasharray="3 3" />
        <g v-for="(row, i) in monthlyRows" :key="row.planId" :transform="`translate(0, ${44 + i * 27})`">
          <text x="18" y="15" fill="#F1F5F9" font-size="12" font-family="sans-serif">
            {{ row.brandName }} · {{ row.planName.replace(row.brandName + '·', '').slice(0, 12) }}
          </text>
          <rect x="240" y="3" :width="Math.max(12, (Number(row.metricValue) / maxMonthlyPrice) * 530)" height="14" rx="2" fill="#8CA9D6" />
          <text
            :x="248 + Math.max(12, (Number(row.metricValue) / maxMonthlyPrice) * 530)"
            y="14"
            fill="#E7B96B"
            font-size="12"
            font-family="monospace"
          >
            {{ row.metricLabel }}
          </text>
        </g>
        <text x="860" y="404" text-anchor="end" fill="#B3C0D1" fill-opacity="0.4" font-size="11" font-family="sans-serif">
          机场榜 · jichangb.homes
        </text>
      </svg>

      <!-- 2. 月付名义每 GB 成本 -->
      <svg
        v-else-if="type === 'nominal-cost'"
        viewBox="0 0 880 420"
        width="880"
        height="420"
        role="img"
        :aria-label="chartTitle"
      >
        <rect width="880" height="420" fill="#101827" rx="4" />
        <line v-for="x in [240, 390, 540, 690, 820]" :key="x" :x1="x" y1="36" :x2="x" y2="375" stroke="#29374B" stroke-dasharray="3 3" />
        <g v-for="(row, i) in costRows" :key="row.planId" :transform="`translate(0, ${44 + i * 27})`">
          <text x="18" y="15" fill="#F1F5F9" font-size="12" font-family="sans-serif">
            {{ row.brandName }} · {{ row.planName.replace(row.brandName + '·', '').slice(0, 12) }}
          </text>
          <rect x="240" y="3" :width="Math.max(12, (Number(row.metricValue) / maxNominalCost) * 520)" height="14" rx="2" fill="#54C6A0" />
          <text
            :x="248 + Math.max(12, (Number(row.metricValue) / maxNominalCost) * 520)"
            y="14"
            fill="#F1F5F9"
            font-size="12"
            font-family="monospace"
          >
            {{ row.metricLabel }} ({{ row.trafficLabel }})
          </text>
        </g>
        <text x="860" y="404" text-anchor="end" fill="#B3C0D1" fill-opacity="0.4" font-size="11" font-family="sans-serif">
          机场榜 · jichangb.homes
        </text>
      </svg>

      <!-- 3. 证据覆盖率统计（不作性能评级） -->
      <svg
        v-else-if="type === 'evidence-coverage'"
        viewBox="0 0 880 300"
        width="880"
        height="300"
        role="img"
        :aria-label="chartTitle"
      >
        <rect width="880" height="300" fill="#101827" rx="4" />
        <g transform="translate(30, 36)">
          <rect x="0" y="0" width="190" height="90" rx="4" fill="#172235" stroke="#334155" />
          <text x="16" y="32" fill="#B3C0D1" font-size="12">品牌与套餐资料</text>
          <text x="16" y="68" fill="#F1F5F9" font-size="26" font-weight="700" font-family="monospace">{{ knowledgeData.counts.brands }} 家 / {{ knowledgeData.counts.rawPriceRecords }} 条</text>

          <rect x="210" y="0" width="190" height="90" rx="4" fill="#172235" stroke="#334155" />
          <text x="226" y="32" fill="#B3C0D1" font-size="12">只读历史实测截图</text>
          <text x="226" y="68" fill="#54C6A0" font-size="26" font-weight="700" font-family="monospace">{{ knowledgeData.counts.evidenceImages }} 张</text>

          <rect x="420" y="0" width="190" height="90" rx="4" fill="#172235" stroke="#334155" />
          <text x="436" y="32" fill="#B3C0D1" font-size="12">跨库实体总档案</text>
          <text x="436" y="68" fill="#E7B96B" font-size="26" font-weight="700" font-family="monospace">{{ knowledgeData.counts.totalOriginalArchiveEntities }} 份</text>

          <rect x="630" y="0" width="190" height="90" rx="4" fill="#172235" stroke="#334155" />
          <text x="646" y="32" fill="#B3C0D1" font-size="12">GEO 事实 / AEO 问答</text>
          <text x="646" y="68" fill="#8CA9D6" font-size="24" font-weight="700" font-family="monospace">{{ knowledgeData.counts.factsCount }} / {{ knowledgeData.counts.qaCount }}</text>
        </g>
        <text x="30" y="176" fill="#B3C0D1" font-size="13">说明：资料覆盖统计仅反映信息完整程度与可追溯来源数量，绝不构成品牌安全性、测速或稳定性评分。</text>
        <text x="30" y="206" fill="#F08B94" font-size="12.5">待核实范围：34 家推广入口在线状态、231 条价格实时在售状态、可信云截图日期复核（见 DATA-AUDIT.md）。</text>
        <text x="850" y="280" text-anchor="end" fill="#B3C0D1" fill-opacity="0.4" font-size="11">机场榜 · jichangb.homes</text>
      </svg>

      <!-- 4. 通用技术原理示意（非任何品牌物理拓扑） -->
      <svg
        v-else
        viewBox="0 0 880 260"
        width="880"
        height="260"
        role="img"
        :aria-label="chartTitle"
      >
        <rect width="880" height="260" fill="#101827" rx="4" />
        <g transform="translate(26, 60)">
          <rect x="0" y="20" width="136" height="68" rx="6" fill="#172235" stroke="#8CA9D6" stroke-width="1.5" />
          <text x="68" y="48" text-anchor="middle" fill="#F1F5F9" font-size="13" font-weight="700">用户设备</text>
          <text x="68" y="68" text-anchor="middle" fill="#B3C0D1" font-size="11">客户端 / 内核规则</text>

          <line x1="136" y1="54" x2="188" y2="54" stroke="#8CA9D6" stroke-width="2" />

          <rect x="188" y="20" width="144" height="68" rx="6" fill="#172235" stroke="#334155" stroke-width="1.5" />
          <text x="260" y="48" text-anchor="middle" fill="#F1F5F9" font-size="13" font-weight="700">本地网络入口</text>
          <text x="260" y="68" text-anchor="middle" fill="#B3C0D1" font-size="11">运营商接入 / DNS</text>

          <line x1="332" y1="42" x2="392" y2="42" stroke="#54C6A0" stroke-width="2" />
          <line x1="332" y1="68" x2="392" y2="68" stroke="#E7B96B" stroke-width="1.5" stroke-dasharray="4 3" />

          <rect x="392" y="14" width="176" height="80" rx="6" fill="#1E2B40" stroke="#C4A16B" stroke-width="1.5" />
          <text x="480" y="43" text-anchor="middle" fill="#F1F5F9" font-size="13" font-weight="700">连接 / 中转机制</text>
          <text x="480" y="63" text-anchor="middle" fill="#E7B96B" font-size="11">专线(IEPL/IPLC)或公网中转</text>
          <text x="480" y="80" text-anchor="middle" fill="#A0AABC" font-size="10">虚线代表未独立核实物理路径</text>

          <line x1="568" y1="54" x2="622" y2="54" stroke="#8CA9D6" stroke-width="2" stroke-dasharray="4 3" />

          <rect x="622" y="20" width="104" height="68" rx="6" fill="#172235" stroke="#334155" stroke-width="1.5" />
          <text x="674" y="48" text-anchor="middle" fill="#F1F5F9" font-size="13" font-weight="700">落地出口</text>
          <text x="674" y="68" text-anchor="middle" fill="#B3C0D1" font-size="11">目标地区 IP</text>

          <line x1="726" y1="54" x2="758" y2="54" stroke="#8CA9D6" stroke-width="1.5" />

          <rect x="758" y="20" width="76" height="68" rx="6" fill="#172235" stroke="#54C6A0" stroke-width="1.5" />
          <text x="796" y="58" text-anchor="middle" fill="#54C6A0" font-size="12" font-weight="700">目标服务</text>
        </g>
        <text x="26" y="218" fill="#B3C0D1" font-size="12">图例：本图为网络传输通用原理示意，不代表任何机场品牌的真实机房城市、BGP ASN 或物理拓扑。</text>
        <text x="854" y="242" text-anchor="end" fill="#B3C0D1" fill-opacity="0.4" font-size="11">机场榜 · jichangb.homes</text>
      </svg>
    </div>

    <!-- 同步静态 HTML 数据表，保证 SEO/GEO/无 JS 可提取性 -->
    <figcaption class="obs-caption">
      <details v-if="type === 'monthly-price' || type === 'nominal-cost'">
        <summary>展开静态数据明细表（同步自结构化数据库，{{ type === 'monthly-price' ? monthlyRows.length : costRows.length }} 条）</summary>
        <div class="obs-table-wrap">
          <table class="jb-table">
            <thead>
              <tr>
                <th>名次</th>
                <th>品牌</th>
                <th>套餐</th>
                <th>指标数值</th>
                <th>流量参考</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in (type === 'monthly-price' ? monthlyRows : costRows)" :key="r.planId">
                <td class="tabular-nums">{{ r.rank }}</td>
                <td><a :href="r.canonicalUrl">{{ r.brandName }}</a></td>
                <td>{{ r.planName }}</td>
                <td class="tabular-nums">{{ r.metricLabel }}</td>
                <td class="tabular-nums">{{ r.trafficLabel }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </details>
      <p v-else class="obs-note">
        图表数据由统一 JSON 底座在构建时同步渲染；原理示意仅说明连接逻辑，未标注品牌物理路径。
      </p>
    </figcaption>
  </figure>
</template>

<style scoped>
.obs-frame {
  margin: 20px 0;
  background: var(--obs-bg);
  color: var(--obs-ink);
  border: 1px solid var(--obs-border);
  border-radius: var(--jb-radius-md);
  padding: 18px;
}
.obs-head {
  margin-bottom: 12px;
}
.obs-head-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 6px;
}
.obs-pill {
  font-size: 11.5px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 3px;
  background: var(--obs-panel-2);
  color: var(--obs-series);
  border: 1px solid var(--obs-border);
}
.obs-pill-muted {
  color: var(--obs-muted);
}
.obs-title {
  margin: 0;
  font-size: 16px;
  color: var(--obs-ink);
}
.obs-canvas-wrap {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}
.obs-canvas-wrap svg {
  display: block;
  width: 100%;
  min-width: 560px;
  height: auto;
}
.obs-caption {
  margin-top: 12px;
  font-size: 13px;
  color: var(--obs-muted);
}
.obs-caption summary {
  cursor: pointer;
  color: var(--obs-series);
  font-weight: 600;
}
.obs-table-wrap {
  margin-top: 10px;
  background: var(--jb-surface);
  color: var(--jb-ink);
  border-radius: 4px;
  overflow-x: auto;
}
.obs-note {
  margin: 0;
}
</style>
