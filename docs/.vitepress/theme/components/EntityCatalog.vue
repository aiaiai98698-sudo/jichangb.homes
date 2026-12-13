<script setup lang="ts">
import { computed, ref } from 'vue';
import aiToolsData from '../../../../data/ai-tools.json';
import shortDramaData from '../../../../data/short-drama.json';
import resourcesData from '../../../../data/resources.json';

const props = defineProps<{
  kind: 'ai' | 'short-drama' | 'resources';
}>();

const selectedCat = ref('all');
const search = ref('');

const sourceItems = computed(() => {
  if (props.kind === 'ai') {
    return aiToolsData.tools.map((t) => ({
      id: t.entityId,
      code: t.toolCode,
      name: t.name,
      category: t.category,
      subBadge: t.provider || '官方资料',
      sharedId: null as string | null,
      summary: t.answerFirst,
      limits: t.limitations,
      url: t.officialUrl,
    }));
  }
  if (props.kind === 'short-drama') {
    return shortDramaData.tools.map((t) => ({
      id: t.toolId,
      code: t.toolCode,
      name: t.name,
      category: t.shortDramaRole,
      subBadge: t.productType,
      sharedId: t.existingEntityId,
      summary: t.corePositioning,
      limits: t.limitations,
      url: t.officialUrl,
    }));
  }
  return resourcesData.resources.map((r) => ({
    id: r.resourceId,
    code: r.resourceCode,
    name: r.name,
    category: r.category,
    subBadge: r.freeType,
    sharedId: null as string | null,
    summary: r.answerFirst,
    limits: r.limitations,
    url: r.officialUrl,
  }));
});

const categories = computed(() => ['all', ...Array.from(new Set(sourceItems.value.map((i) => i.category)))]);

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase();
  return sourceItems.value.filter((i) => {
    if (selectedCat.value !== 'all' && i.category !== selectedCat.value) return false;
    if (q && !`${i.name} ${i.category} ${i.summary} ${i.subBadge}`.toLowerCase().includes(q)) return false;
    return true;
  });
});
</script>

<template>
  <div class="jb-cat-wrap">
    <div class="jb-cat-bar">
      <div class="jb-cat-pills">
        <button
          v-for="cat in categories"
          :key="cat"
          type="button"
          :class="{ active: selectedCat === cat }"
          @click="selectedCat = cat"
        >
          {{ cat === 'all' ? `全部 (${sourceItems.length})` : cat }}
        </button>
      </div>
      <input v-model="search" type="search" placeholder="筛选名称、分类或使用限制..." />
    </div>

    <div class="jb-cat-grid">
      <article v-for="item in filtered" :key="item.id" class="jb-cat-card">
        <div class="jb-cat-top">
          <span class="jb-badge jb-badge-slate">{{ item.category }}</span>
          <span class="jb-badge jb-badge-gold">{{ item.subBadge }}</span>
          <span v-if="item.sharedId" class="jb-badge jb-badge-ok">复用 AI 主库实体</span>
        </div>
        <p class="jb-cat-title">{{ item.name }}</p>
        <p class="jb-cat-desc">{{ item.summary }}</p>
        <p class="jb-cat-lim"><strong>边界与条件：</strong>{{ item.limits }}</p>
        <div class="jb-cat-foot">
          <a v-if="item.url && item.url.startsWith('http')" :href="item.url" target="_blank" rel="noopener noreferrer">
            官方参考入口↗
          </a>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.jb-cat-bar {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 16px;
}
.jb-cat-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.jb-cat-pills button {
  padding: 6px 11px;
  border: 1px solid var(--jb-border);
  background: var(--jb-surface);
  color: var(--jb-ink);
  border-radius: 4px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.jb-cat-pills button.active {
  background: var(--jb-ink);
  color: #FFFFFF;
  border-color: var(--jb-ink);
}
.jb-cat-bar input {
  padding: 8px 12px;
  border: 1px solid var(--jb-border);
  border-radius: 4px;
  background: var(--jb-surface);
  color: var(--jb-ink);
  font-size: 14px;
  max-width: 420px;
}
.jb-cat-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 14px;
}
.jb-cat-card {
  background: var(--jb-surface);
  border: 1px solid var(--jb-border);
  border-radius: var(--jb-radius-sm);
  padding: 15px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.jb-cat-top {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.jb-cat-title {
  margin: 0;
  font-size: 16.5px;
  font-weight: 700;
  color: var(--jb-ink);
}
.jb-cat-desc {
  margin: 0;
  font-size: 13.5px;
  color: var(--jb-ink);
  flex: 1;
}
.jb-cat-lim {
  margin: 0;
  font-size: 12.5px;
  color: var(--jb-muted);
}
.jb-cat-foot {
  padding-top: 6px;
  border-top: 1px solid var(--jb-border);
  font-size: 13px;
  font-weight: 600;
}
</style>
