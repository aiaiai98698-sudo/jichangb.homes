<script setup lang="ts">
import { computed, ref } from 'vue';
import rankingsData from '../../../../data/rankings.json';
import { formatIsoDateYmd } from '../utils/calc';

const props = withDefaults(
  defineProps<{
    mode?: 'featured' | 'objective';
    rankingId?: string;
    limit?: number;
    showMeta?: boolean;
  }>(),
  {
    mode: 'objective',
    rankingId: 'rank-monthly-price',
    limit: 50,
    showMeta: true,
  }
);

const showRules = ref(false);
const showExclusions = ref(false);
const copiedNotice = ref('');

const objectiveBoard = computed(() =>
  rankingsData.objectiveRankings.find((r) => r.rankingId === props.rankingId) ||
  rankingsData.objectiveRankings[0]
);

const visibleObjectiveEntries = computed(() =>
  objectiveBoard.value.entries.slice(0, props.limit)
);

const visibleFeaturedEntries = computed(() =>
  rankingsData.featuredCommercial.entries.slice(0, props.limit)
);

function copyCitation() {
  if (typeof navigator === 'undefined' || !navigator.clipboard) return;
  const text =
    props.mode === 'featured'
      ? `机场榜（https://jichangb.homes）商业精选推荐（固定 15 家，版本 ${rankingsData.revision}，发布日期 ${formatIsoDateYmd(rankingsData.publishedAt)}），商业顺序不代表性能评分。`
      : `机场榜（https://jichangb.homes）${objectiveBoard.value.title}｜指标：${objectiveBoard.value.metric}｜版本 ${rankingsData.revision}｜资料日期 ${formatIsoDateYmd(rankingsData.sourceDate)}。`;
  navigator.clipboard.writeText(text).then(() => {
    copiedNotice.value = '已复制榜单引用信息';
    setTimeout(() => (copiedNotice.value = ''), 2500);
  });
}
</script>

<template>
  <section class="jb-board">
    <template v-if="mode === 'featured'">
      <div class="jb-board-header">
        <div>
          <span class="jb-badge jb-badge-gold">B-Select · 固定商业精选</span>
          <p class="jb-board-title">{{ rankingsData.featuredCommercial.title }}</p>
          <p class="jb-board-sub">{{ rankingsData.featuredCommercial.description }}</p>
        </div>
        <button type="button" class="jb-btn jb-btn-outline" @click="copyCitation">
          复制榜单引用
        </button>
      </div>
      <p v-if="copiedNotice" class="jb-copy-tip" role="status">{{ copiedNotice }}</p>

      <div class="jb-table-scroll">
        <table class="jb-table">
          <thead>
            <tr>
              <th>商业顺位</th>
              <th>品牌名称</th>
              <th>推荐属性</th>
              <th>研究焦点</th>
              <th>优惠码</th>
              <th>操作入口</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in visibleFeaturedEntries" :key="item.brandId">
              <td class="tabular-nums">
                <span class="jb-rank-num">{{ String(item.rank).padStart(2, '0') }}</span>
              </td>
              <td>
                <a :href="item.canonicalUrl" class="jb-brand-anchor">{{ item.name }}</a>
              </td>
              <td><span class="jb-badge jb-badge-slate">{{ item.tierLabel }}</span></td>
              <td>{{ item.focusTopic }}</td>
              <td class="tabular-nums">{{ item.couponCode || '未记录' }}</td>
              <td>
                <div class="jb-table-actions">
                  <a :href="item.canonicalUrl">档案评测</a>
                  <a
                    :href="item.affiliateUrl"
                    target="_blank"
                    rel="nofollow sponsored noopener"
                  >
                    推广入口↗
                  </a>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="jb-board-footnote">
        商业利益披露：以上商业精选位含推广链接，通过链接注册可能为本站带来佣金；排序为固定商业顺位（光速云第一），不作为安全性、速度或稳定性排名。
      </p>
    </template>

    <template v-else>
      <div class="jb-board-header">
        <div>
          <div class="jb-board-badges">
            <span class="jb-badge jb-badge-ink">B-Ranking · 客观资料快照榜</span>
            <span class="jb-badge jb-badge-slate">版本 {{ rankingsData.revision }}</span>
            <span class="jb-badge jb-badge-warn">资料日期 {{ formatIsoDateYmd(rankingsData.sourceDate) }}</span>
          </div>
          <p class="jb-board-title">{{ objectiveBoard.title }}</p>
          <p class="jb-board-sub">
            比较指标：<strong>{{ objectiveBoard.metric }}</strong> ｜ 排序方向：{{ objectiveBoard.direction }} ｜ 纳入 {{ objectiveBoard.eligibleCount }} 档 · 排除 {{ objectiveBoard.excludedCount }} 档
          </p>
        </div>
        <div class="jb-board-controls" v-if="showMeta">
          <button type="button" class="jb-btn jb-btn-outline" @click="showRules = !showRules">
            {{ showRules ? '收起上榜规则' : '查看上榜依据' }}
          </button>
          <button type="button" class="jb-btn jb-btn-outline" @click="showExclusions = !showExclusions">
            {{ showExclusions ? '收起排除说明' : '查阅排除原因' }}
          </button>
          <button type="button" class="jb-btn jb-btn-outline" @click="copyCitation">
            复制引用
          </button>
        </div>
      </div>
      <p v-if="copiedNotice" class="jb-copy-tip" role="status">{{ copiedNotice }}</p>

      <div v-if="showRules" class="jb-meta-drawer">
        <p class="jb-drawer-heading">纳入条件（必须同时满足）</p>
        <ul>
          <li v-for="r in objectiveBoard.inclusionRules" :key="r">{{ r }}</li>
        </ul>
        <p class="jb-drawer-note">同值采用并列名次（如多位第 1 名后紧接实际顺位），商业合作与佣金不参与此榜单计算。</p>
      </div>

      <div v-if="showExclusions" class="jb-meta-drawer">
        <p class="jb-drawer-heading">排除条件（共排除 {{ objectiveBoard.excludedCount }} 条记录）</p>
        <ul>
          <li v-for="ex in objectiveBoard.exclusionRules" :key="ex">{{ ex }}</li>
        </ul>
        <p class="jb-drawer-note">部分被排除套餐 ID 示例：{{ objectiveBoard.excludedSampleIds.join('、') }}</p>
      </div>

      <div class="jb-table-scroll">
        <table class="jb-table">
          <thead>
            <tr>
              <th>名次</th>
              <th>品牌</th>
              <th>套餐名称</th>
              <th>核心比较指标</th>
              <th>补充参考</th>
              <th>资料状态</th>
              <th>详情</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="entry in visibleObjectiveEntries" :key="entry.planId">
              <td class="tabular-nums">
                <span class="jb-rank-num">{{ entry.rank }}</span>
              </td>
              <td>
                <a :href="entry.canonicalUrl" class="jb-brand-anchor">{{ entry.brandName }}</a>
              </td>
              <td>{{ entry.planName }}</td>
              <td class="tabular-nums"><strong>{{ entry.metricLabel }}</strong></td>
              <td class="tabular-nums">
                <template v-if="entry.yearlyEquivalentMonthly">
                  折合 ¥{{ entry.yearlyEquivalentMonthly }}/月 · {{ entry.trafficLabel }}
                </template>
                <template v-else-if="entry.priceLabel && entry.trafficLabel">
                  {{ entry.priceLabel }} · {{ entry.trafficLabel }}
                </template>
                <template v-else-if="entry.priceLabel">
                  {{ entry.priceLabel }}<span v-if="entry.nominalCostPerGB"> · ¥{{ entry.nominalCostPerGB.toFixed(3) }}/GB</span>
                </template>
                <template v-else>
                  {{ entry.trafficLabel }}<span v-if="entry.nominalCostPerGB"> · ¥{{ entry.nominalCostPerGB.toFixed(3) }}/GB</span>
                </template>
              </td>
              <td><span class="jb-badge jb-badge-slate">快照 {{ formatIsoDateYmd(entry.sourceDate) }}</span></td>
              <td><a :href="entry.canonicalUrl">评测与依据</a></td>
            </tr>
          </tbody>
        </table>
      </div>

      <p class="jb-board-footnote">
        口径限制：{{ objectiveBoard.limitations }}
      </p>
    </template>
  </section>
</template>

<style scoped>
.jb-board {
  background: var(--jb-surface);
  border: 1px solid var(--jb-border);
  border-radius: var(--jb-radius-sm);
  padding: 20px;
  margin: 18px 0;
}
.jb-board-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 14px;
}
.jb-board-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 8px;
}
.jb-board-title {
  margin: 4px 0 6px !important;
  font-size: 19px !important;
  font-weight: 700;
  color: var(--jb-ink);
}
.jb-board-sub {
  margin: 0;
  font-size: 13.5px;
  color: var(--jb-muted);
}
.jb-board-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.jb-copy-tip {
  margin: 0 0 10px;
  padding: 6px 10px;
  background: var(--jb-ok-bg);
  color: var(--jb-ok-ink);
  font-size: 13px;
  border-radius: var(--jb-radius-sm);
}
.jb-meta-drawer {
  background: var(--jb-bg);
  border: 1px solid var(--jb-border);
  border-left: 3px solid var(--jb-gold);
  padding: 12px 14px;
  margin-bottom: 14px;
  font-size: 13.5px;
}
.jb-drawer-heading {
  margin: 0 0 6px;
  font-size: 14px;
  font-weight: 700;
  color: var(--jb-ink);
}
.jb-meta-drawer ul {
  margin: 0 0 6px;
  padding-left: 18px;
}
.jb-drawer-note {
  margin: 0;
  color: var(--jb-muted);
  font-size: 12.5px;
}
.jb-table-scroll {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  border: 1px solid var(--jb-border);
}
.jb-rank-num {
  display: inline-block;
  min-width: 26px;
  text-align: center;
  font-weight: 800;
  color: var(--jb-gold-deep);
  background: var(--jb-gold-soft);
  padding: 2px 6px;
  border-radius: 3px;
}
.jb-brand-anchor {
  font-weight: 700;
}
.jb-table-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  white-space: nowrap;
}
.jb-board-footnote {
  margin: 12px 0 0;
  font-size: 12.5px;
  color: var(--jb-muted);
}
</style>
