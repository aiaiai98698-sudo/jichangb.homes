<script setup lang="ts">
import { computed, ref } from 'vue';
import brandsData from '../../../../data/brands.json';
import evidenceData from '../../../../data/evidence.json';

const searchQuery = ref('');
const tierFilter = ref<'all' | 'featured' | 'regular'>('all');
const protocolFilter = ref('all');

const evidenceBrandSet = new Set(evidenceData.items.map((e) => e.brandId));

const filteredBrands = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return brandsData.filter((b) => {
    if (tierFilter.value !== 'all' && b.tier !== tierFilter.value) return false;
    if (protocolFilter.value !== 'all' && !b.protocols.includes(protocolFilter.value)) return false;
    if (q && !`${b.name} ${b.slug} ${b.focusTopic} ${b.networkSummary}`.toLowerCase().includes(q)) return false;
    return true;
  });
});
</script>

<template>
  <div class="jb-dir">
    <div class="jb-dir-controls">
      <input v-model="searchQuery" type="search" placeholder="筛选品牌名称、专线或特点..." aria-label="筛选品牌" />
      <select v-model="tierFilter" aria-label="按收录层级筛选">
        <option value="all">全部 34 家品牌</option>
        <option value="featured">商业精选 15 家（固定顺位）</option>
        <option value="regular">普通收录 19 家</option>
      </select>
      <select v-model="protocolFilter" aria-label="按协议筛选">
        <option value="all">全部协议</option>
        <option value="VLESS">VLESS</option>
        <option value="Trojan">Trojan</option>
        <option value="Shadowsocks">Shadowsocks</option>
        <option value="VMess">VMess</option>
      </select>
    </div>

    <p class="jb-dir-count">
      当前展示 <strong>{{ filteredBrands.length }}</strong> 家品牌档案（默认保持固定收录与商业展示顺位，不作综合性能评分排序）。
    </p>

    <div class="jb-brand-grid">
      <article v-for="b in filteredBrands" :key="b.brandId" class="jb-brand-card" :class="{ 'is-gsy': b.brandId === 'guangsuyun' }">
        <div class="jb-brand-card-top">
          <span class="jb-rank-tag tabular-nums">#{{ String(b.orderIndex).padStart(2, '0') }}</span>
          <span class="jb-badge" :class="b.brandId === 'guangsuyun' ? 'jb-badge-gold' : 'jb-badge-slate'">
            {{ b.tierLabel }}
          </span>
          <span v-if="evidenceBrandSet.has(b.brandId)" class="jb-badge jb-badge-ok">含实测快照</span>
        </div>
        <p class="jb-brand-card-name">
          <a :href="b.canonicalUrl">{{ b.name }}</a>
        </p>
        <p class="jb-brand-card-focus">{{ b.focusTopic }}</p>
        <div class="jb-brand-card-meta">
          <span>运营资料：{{ b.foundedYear ? `${b.foundedYear} 年` : '未注明' }}</span>
          <span>协议：{{ b.protocols.length ? b.protocols.join(' / ') : '未详述' }}</span>
        </div>
        <div class="jb-brand-card-foot">
          <a :href="b.canonicalUrl" class="jb-btn jb-btn-outline">阅读深评 →</a>
          <a :href="b.affiliateUrl" target="_blank" rel="nofollow sponsored noopener" class="jb-aff-text">注册入口↗</a>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.jb-dir-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 12px;
}
.jb-dir-controls input, .jb-dir-controls select {
  padding: 8px 12px;
  border: 1px solid var(--jb-border);
  border-radius: 4px;
  background: var(--jb-surface);
  color: var(--jb-ink);
  font-size: 14px;
}
.jb-dir-controls input {
  flex: 1 1 220px;
}
.jb-dir-count {
  font-size: 13.5px;
  color: var(--jb-muted);
  margin: 0 0 14px;
}
.jb-brand-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(265px, 1fr));
  gap: 16px;
}
.jb-brand-card {
  background: var(--jb-surface);
  border: 1px solid var(--jb-border);
  border-radius: var(--jb-radius-sm);
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.jb-brand-card.is-gsy {
  border-top: 3px solid var(--jb-gold);
  background: linear-gradient(180deg, #FCF9F2 0%, #FFFFFF 100%);
}
.jb-brand-card-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
.jb-rank-tag {
  font-size: 12px;
  font-weight: 800;
  color: var(--jb-muted);
}
.jb-brand-card-name {
  margin: 0 !important;
  font-size: 18px !important;
  font-weight: 700;
}
.jb-brand-card-name a {
  text-decoration: none;
}
.jb-brand-card-focus {
  margin: 0;
  font-size: 13.5px;
  color: var(--jb-muted);
  flex: 1;
}
.jb-brand-card-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 12.5px;
  color: var(--jb-ink);
}
.jb-brand-card-foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding-top: 8px;
  border-top: 1px solid var(--jb-border);
}
.jb-aff-text {
  font-size: 13px;
  font-weight: 600;
}
</style>
