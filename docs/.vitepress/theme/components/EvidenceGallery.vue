<script setup lang="ts">
import { computed, ref } from 'vue';
import evidenceData from '../../../../data/evidence.json';
import { formatIsoDateYmd } from '../utils/calc';

const props = withDefaults(
  defineProps<{
    brandId?: string;
    group?: string;
    limit?: number;
  }>(),
  {
    limit: 30,
  }
);

const activeGroup = ref(props.group || 'all');
const zoomedItem = ref<(typeof evidenceData.items)[number] | null>(null);

const items = computed(() => {
  return evidenceData.items
    .filter((it) => {
      if (props.brandId && it.brandId !== props.brandId) return false;
      if (!props.brandId && activeGroup.value !== 'all' && it.group !== activeGroup.value) return false;
      return true;
    })
    .slice(0, props.limit);
});
</script>

<template>
  <div class="jb-evidence-wrap">
    <div v-if="!brandId && !group" class="jb-evidence-tabs">
      <button type="button" :class="{ active: activeGroup === 'all' }" @click="activeGroup = 'all'">
        全部历史实测证据 ({{ evidenceData.totalCount }})
      </button>
      <button type="button" :class="{ active: activeGroup === 'guangsuyun-2026-08-19' }" @click="activeGroup = 'guangsuyun-2026-08-19'">
        光速云 MiaoKo 专项 ({{ evidenceData.groups['guangsuyun-2026-08-19'] }})
      </button>
      <button type="button" :class="{ active: activeGroup === 'speedtest-2026-08-11' }" @click="activeGroup = 'speedtest-2026-08-11'">
        2026-08-11 批次 ({{ evidenceData.groups['speedtest-2026-08-11'] }})
      </button>
      <button type="button" :class="{ active: activeGroup === 'supplementary' }" @click="activeGroup = 'supplementary'">
        补充历史截图 ({{ evidenceData.groups.supplementary }})
      </button>
    </div>

    <div class="jb-evidence-grid">
      <figure v-for="item in items" :key="item.evidenceId" class="jb-ev-card">
        <div class="jb-ev-head">
          <span class="jb-badge jb-badge-ink">{{ item.brandName }}</span>
          <span class="jb-badge jb-badge-warn">{{ item.verificationLabel }}</span>
        </div>
        <button type="button" class="jb-ev-img-btn" @click="zoomedItem = item" :aria-label="`放大查看 ${item.brandName} 测速截图`">
          <picture>
            <source v-if="item.thumbPath" :srcset="item.thumbPath" type="image/webp" />
            <img
              :src="item.publicPath"
              :alt="item.alt"
              :width="item.width"
              :height="item.height"
              loading="lazy"
              decoding="async"
            />
          </picture>
        </button>
        <figcaption class="jb-ev-cap">
          <p class="jb-ev-meta tabular-nums">
            时间：{{ formatIsoDateYmd(item.testedAt) }} ｜ 协议：{{ item.protocolDisplayed }} ｜ 工具：{{ item.toolFamily }}
          </p>
          <p class="jb-ev-desc">{{ item.caption }}</p>
          <ul class="jb-ev-limits">
            <li v-for="lim in item.limitations" :key="lim">{{ lim }}</li>
          </ul>
          <p class="jb-ev-link">
            <a v-if="!brandId" :href="`/brands/${item.brandId}/`">查看 {{ item.brandName }} 品牌档案 →</a>
            <span v-if="!brandId"> ｜ </span>
            <a :href="item.publicPath" target="_blank" rel="noopener noreferrer">查看无损原图↗</a>
          </p>
        </figcaption>
      </figure>
    </div>

    <div v-if="zoomedItem" class="jb-lightbox" role="dialog" aria-modal="true" @click.self="zoomedItem = null">
      <div class="jb-lightbox-inner">
        <div class="jb-lightbox-bar">
          <strong>{{ zoomedItem.brandName }} — {{ zoomedItem.testedAtDisplay }}</strong>
          <div style="display:flex;gap:8px;align-items:center;">
            <a :href="zoomedItem.publicPath" target="_blank" rel="noopener noreferrer" class="jb-btn jb-btn-outline">查看无损原图↗</a>
            <button type="button" class="jb-btn jb-btn-outline" @click="zoomedItem = null">关闭</button>
          </div>
        </div>
        <img
          :src="zoomedItem.publicPath"
          :alt="zoomedItem.alt"
          :width="zoomedItem.width"
          :height="zoomedItem.height"
        />
        <p class="jb-lightbox-cap">{{ zoomedItem.caption }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.jb-evidence-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}
.jb-evidence-tabs button {
  padding: 7px 14px;
  background: var(--jb-surface);
  border: 1px solid var(--jb-border);
  border-radius: 4px;
  cursor: pointer;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--jb-ink);
}
.jb-evidence-tabs button.active {
  background: var(--jb-ink);
  color: #FFFFFF;
  border-color: var(--jb-ink);
}
.jb-evidence-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: 18px;
}
.jb-ev-card {
  margin: 0;
  background: var(--jb-surface);
  border: 1px solid var(--jb-border);
  border-radius: var(--jb-radius-sm);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.jb-ev-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 6px;
}
.jb-ev-img-btn {
  padding: 0;
  border: 1px solid var(--jb-border);
  background: #101827;
  cursor: zoom-in;
  overflow: hidden;
  border-radius: 4px;
}
.jb-ev-img-btn img {
  display: block;
  width: 100%;
  height: auto;
  max-height: 320px;
  object-fit: contain;
}
.jb-ev-cap {
  font-size: 13px;
}
.jb-ev-meta {
  margin: 0 0 6px;
  font-weight: 700;
  color: var(--jb-ink);
  font-size: 12.5px;
}
.jb-ev-desc {
  margin: 0 0 8px;
  color: var(--jb-muted);
  line-height: 1.55;
}
.jb-ev-limits {
  margin: 0 0 8px;
  padding-left: 18px;
  font-size: 12px;
  color: var(--jb-muted);
}
.jb-ev-link {
  margin: 0;
  font-weight: 600;
}
.jb-lightbox {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(16, 24, 39, 0.86);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}
.jb-lightbox-inner {
  background: var(--jb-surface);
  max-width: 960px;
  max-height: 92vh;
  overflow: auto;
  padding: 16px;
  border-radius: 6px;
}
.jb-lightbox-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}
.jb-lightbox-cap {
  margin: 10px 0 0;
  font-size: 13px;
  color: var(--jb-muted);
}
</style>
