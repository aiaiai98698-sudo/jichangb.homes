<script setup lang="ts">
import rankingsData from '../../../../data/rankings.json';
import { formatIsoDateYmd } from '../utils/calc';
</script>

<template>
  <div class="jb-edition-box">
    <div class="jb-edition-head">
      <span class="jb-badge jb-badge-ink">B-Edition · 榜单版本日志</span>
      <span class="jb-badge jb-badge-slate">当前版本 {{ rankingsData.revision }}</span>
    </div>
    <p class="jb-edition-notice">
      本栏目仅在真实资料、纳入规则或比较口径发生变动时生成新版本；当前全站仅存在 1 个正式资料快照版本，故不显示虚构名次涨跌箭头或历史趋势折线。
    </p>
    <div class="jb-edition-timeline">
      <article v-for="ed in rankingsData.editions" :key="ed.editionId" class="jb-edition-item">
        <div class="jb-edition-meta tabular-nums">
          <strong>版本 {{ ed.revision }}（{{ ed.editionId }}）</strong>
          <span>发布日期：{{ formatIsoDateYmd(ed.publishedAt) }}</span>
          <span>底稿资料日期：{{ formatIsoDateYmd(ed.sourceDate) }}</span>
        </div>
        <p>{{ ed.changeSummary }}</p>
        <p class="jb-edition-sub">{{ ed.notes }}</p>
      </article>
    </div>
  </div>
</template>

<style scoped>
.jb-edition-box {
  background: var(--jb-surface);
  border: 1px solid var(--jb-border);
  border-radius: var(--jb-radius-sm);
  padding: 20px;
  margin: 16px 0;
}
.jb-edition-head {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
}
.jb-edition-notice {
  margin: 0 0 14px;
  font-size: 13.5px;
  color: var(--jb-muted);
}
.jb-edition-item {
  border-left: 3px solid var(--jb-gold);
  padding-left: 14px;
  background: var(--jb-bg);
  padding: 12px 14px;
}
.jb-edition-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 13.5px;
  margin-bottom: 6px;
}
.jb-edition-item p {
  margin: 0 0 4px;
  font-size: 14px;
}
.jb-edition-sub {
  color: var(--jb-muted);
  font-size: 13px !important;
}
</style>
