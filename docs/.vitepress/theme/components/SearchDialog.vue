<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';

const props = withDefaults(
  defineProps<{
    inline?: boolean;
    modelValue?: boolean;
  }>(),
  {
    inline: false,
    modelValue: false,
  }
);

const emit = defineEmits<{ (e: 'update:modelValue', v: boolean): void }>();

const PAGE_SIZE = 12;

const query = ref('');
const rawHits = ref<any[]>([]);
const results = ref<Array<{ url: string; title: string; excerpt: string; category: string }>>([]);
const filterCounts = ref<Record<string, number>>({});
const totalHits = ref(0);
const searching = ref(false);
const loadingMore = ref(false);
const activeCat = ref('all');
const unavailableMsg = ref('');

let pagefindMod: any = null;

async function ensurePagefind() {
  if (pagefindMod || typeof window === 'undefined') return pagefindMod;
  try {
    const modPath = '/pagefind/pagefind.js';
    pagefindMod = await import(/* @vite-ignore */ modPath);
    if (pagefindMod?.options) {
      await pagefindMod.options({ excerptLength: 24 });
    }
    unavailableMsg.value = '';
  } catch {
    unavailableMsg.value = '全文索引需在静态构建（npm run build）后启用，当前可使用顶部栏目或品牌目录浏览。';
  }
  return pagefindMod;
}

function classifyUrl(url: string): string {
  if (url.includes('/ranking/')) return '机场榜单';
  if (url.includes('/brands/') || url.includes('/recommend/') || url.includes('/compare/')) return '品牌评测';
  if (url.includes('/prices/') || url.includes('/offers/')) return '套餐价格';
  if (url.includes('/benchmark/') || url.includes('/evidence/')) return '性能证据';
  if (url.includes('/clients/')) return '客户端';
  if (url.includes('/network/') || url.includes('/knowledge/') || url.includes('/guides/') || url.includes('/scenarios/')) return '网络知识';
  if (url.includes('/ai/short-drama/')) return 'AI短剧';
  if (url.includes('/ai/')) return 'AI工具';
  if (url.includes('/resources/')) return '免费资源';
  if (url.includes('/diagnostics/') || url.includes('/intel/')) return '故障与风险';
  return '可信度与方法';
}

function normalizeUrl(u: string): string {
  return u.replace(/index\.html$/, '').replace(/\.html$/, '/').replace(/\/+$/, '/') || '/';
}

function mapResult(d: any) {
  const clean = normalizeUrl(d.url || '/');
  return {
    url: clean,
    title: d.meta?.title || clean,
    excerpt: d.excerpt || '',
    category: d.filters?.category?.[0] || classifyUrl(clean),
  };
}

async function runSearch() {
  const q = query.value.trim();
  if (!q) {
    rawHits.value = [];
    results.value = [];
    totalHits.value = 0;
    filterCounts.value = {};
    return;
  }
  searching.value = true;
  const pf = await ensurePagefind();
  if (!pf) {
    searching.value = false;
    return;
  }
  try {
    const searchOpts = activeCat.value !== 'all' ? { filters: { category: activeCat.value } } : {};
    const res = await pf.search(q, searchOpts);
    rawHits.value = res.results || [];
    totalHits.value = rawHits.value.length;
    filterCounts.value = res.filters?.category || {};
    const initialSlice = rawHits.value.slice(0, PAGE_SIZE);
    const items = await Promise.all(initialSlice.map((r: any) => r.data()));
    results.value = items.map(mapResult);
  } catch {
    rawHits.value = [];
    results.value = [];
    totalHits.value = 0;
  } finally {
    searching.value = false;
  }
}

async function loadMore() {
  if (loadingMore.value || results.value.length >= rawHits.value.length) return;
  loadingMore.value = true;
  try {
    const nextSlice = rawHits.value.slice(results.value.length, results.value.length + PAGE_SIZE);
    const items = await Promise.all(nextSlice.map((r: any) => r.data()));
    results.value = [...results.value, ...items.map(mapResult)];
  } finally {
    loadingMore.value = false;
  }
}

const hasMore = computed(() => results.value.length < rawHits.value.length);

let timer: any = null;
watch(query, () => {
  clearTimeout(timer);
  timer = setTimeout(runSearch, 160);
});
watch(activeCat, () => {
  if (query.value.trim()) runSearch();
});

function closeDialog() {
  emit('update:modelValue', false);
}

function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.modelValue) closeDialog();
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown);
  if (props.inline) ensurePagefind();
});
onUnmounted(() => {
  if (typeof window !== 'undefined') window.removeEventListener('keydown', onKeyDown);
});

const categories = ['all', '机场榜单', '品牌评测', '套餐价格', '性能证据', '客户端', '网络知识', 'AI工具', 'AI短剧', '免费资源', '故障与风险', '可信度与方法'];

const hotSuggestions = ['光速云', 'Roxi', '99元年付', '147元一次性', 'Clash', 'Shadowrocket', 'IEPL', 'AI短剧', '节点超时'];
</script>

<template>
  <div v-if="inline || modelValue" :class="inline ? 'jb-search-inline' : 'jb-search-modal'" :role="inline ? undefined : 'dialog'" aria-modal="true" @click.self="!inline && closeDialog()">
    <div :class="inline ? 'jb-search-box-inline' : 'jb-search-box'">
      <div class="jb-search-head">
        <input
          v-model="query"
          type="search"
          autofocus
          placeholder="搜索机场榜全站（如：光速云、99元年付、Clash、IEPL、AI短剧）..."
          aria-label="站内全文搜索"
        />
        <button v-if="!inline" type="button" class="jb-btn jb-btn-outline" @click="closeDialog">关闭</button>
      </div>

      <div class="jb-search-cats">
        <button
          v-for="cat in categories"
          :key="cat"
          type="button"
          :class="{ active: activeCat === cat }"
          @click="activeCat = cat"
        >
          {{ cat === 'all' ? '全部分类' : cat }}
          <span v-if="query && cat !== 'all' && filterCounts[cat]" class="jb-cat-count">({{ filterCounts[cat] }})</span>
        </button>
      </div>

      <div v-if="!query" class="jb-search-hints">
        <span>高频检索参考：</span>
        <button v-for="s in hotSuggestions" :key="s" type="button" class="jb-hint-btn" @click="query = s">
          {{ s }}
        </button>
      </div>

      <p v-if="unavailableMsg" class="jb-search-msg">{{ unavailableMsg }}</p>
      <p v-else-if="searching" class="jb-search-msg">正在检索站内静态索引...</p>
      <p v-else-if="query && results.length === 0" class="jb-search-msg">
        未找到与「{{ query }}」匹配的页面，建议尝试品牌名（如光速云、暮光加速）、协议（VLESS）或浏览 <a href="/sitemap/">HTML 网站地图</a>。
      </p>

      <template v-else-if="results.length > 0">
        <ul class="jb-search-list">
          <li
            v-for="item in results"
            :key="item.url"
            class="jb-search-item"
          >
            <a :href="item.url" @click="!inline && closeDialog()">
              <span class="jb-badge jb-badge-slate">{{ item.category }}</span>
              <strong>{{ item.title }}</strong>
            </a>
            <p v-html="item.excerpt" />
          </li>
        </ul>
        <div v-if="hasMore" class="jb-search-more-wrap">
          <button type="button" class="jb-btn jb-btn-outline" :disabled="loadingMore" @click="loadMore">
            {{ loadingMore ? '正在加载更多...' : `加载更多结果（已显示 ${results.length} / ${totalHits} 条）` }}
          </button>
        </div>
      </template>

      <p class="jb-search-foot">
        说明：Pagefind 仅检索本站已公开的正文静态 HTML 内容，不代表实时互联网搜索或 AI 联网推理。
      </p>
    </div>
  </div>
</template>

<style scoped>
.jb-search-modal {
  position: fixed;
  inset: 0;
  z-index: 90;
  background: rgba(16, 24, 39, 0.72);
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 56px 16px 24px;
  overflow-y: auto;
}
.jb-search-box {
  width: 100%;
  max-width: 780px;
  background: var(--jb-surface);
  border: 1px solid var(--jb-border);
  border-top: 4px solid var(--jb-ink);
  border-radius: var(--jb-radius-md);
  padding: 20px;
}
.jb-search-box-inline {
  background: var(--jb-surface);
  border: 1px solid var(--jb-border);
  padding: 20px;
  border-radius: var(--jb-radius-sm);
}
.jb-search-head {
  display: flex;
  gap: 10px;
  margin-bottom: 12px;
}
.jb-search-head input {
  flex: 1;
  padding: 10px 14px;
  font-size: 15px;
  border: 1px solid var(--jb-ink);
  border-radius: 4px;
  background: var(--jb-bg);
  color: var(--jb-ink);
}
.jb-search-cats {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}
.jb-search-cats button {
  padding: 4px 10px;
  font-size: 12.5px;
  border: 1px solid var(--jb-border);
  background: var(--jb-bg);
  border-radius: 4px;
  cursor: pointer;
  color: var(--jb-ink);
}
.jb-search-cats button.active {
  background: var(--jb-ink);
  color: #FFFFFF;
}
.jb-search-hints {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--jb-muted);
  margin-bottom: 12px;
}
.jb-hint-btn {
  padding: 3px 9px;
  border: 1px solid var(--jb-border);
  background: var(--jb-surface);
  border-radius: 3px;
  cursor: pointer;
  font-size: 12.5px;
  color: var(--jb-ink);
}
.jb-search-msg {
  font-size: 14px;
  color: var(--jb-muted);
}
.jb-search-list {
  list-style: none;
  margin: 0;
  padding: 0;
  max-height: 440px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.jb-search-item {
  padding: 10px 12px;
  background: var(--jb-bg);
  border: 1px solid var(--jb-border);
  border-radius: 4px;
}
.jb-search-item a {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  font-size: 15px;
}
.jb-search-item p {
  margin: 6px 0 0;
  font-size: 13px;
  color: var(--jb-muted);
}
.jb-search-foot {
  margin: 14px 0 0;
  font-size: 12px;
  color: var(--jb-muted);
}
.jb-search-more-wrap {
  margin-top: 12px;
  display: flex;
  justify-content: center;
}
.jb-cat-count {
  font-size: 11px;
  opacity: 0.8;
  margin-left: 2px;
}
</style>
