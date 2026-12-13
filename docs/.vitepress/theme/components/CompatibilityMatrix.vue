<script setup lang="ts">
import { computed, ref } from 'vue';
import clientsData from '../../../../data/clients.json';

const props = withDefaults(
  defineProps<{
    initialPlatform?: string;
  }>(),
  {
    initialPlatform: 'all',
  }
);

const platformFilter = ref(props.initialPlatform || 'all');
const query = ref('');

const platforms = ['all', 'Windows', 'macOS', 'Android', 'iOS/iPadOS', 'Linux', 'OpenWrt'];

function platformCount(p: string): number {
  if (p === 'all') return clientsData.clients.length;
  return clientsData.clients.filter((c) => c.platforms.includes(p)).length;
}

const filteredClients = computed(() => {
  const q = query.value.trim().toLowerCase();
  return clientsData.clients.filter((c) => {
    if (platformFilter.value !== 'all' && !c.platforms.includes(platformFilter.value)) return false;
    if (q && !`${c.name} ${c.researchFocus} ${c.factsSummary}`.toLowerCase().includes(q)) return false;
    return true;
  });
});
</script>

<template>
  <div class="jb-client-matrix">
    <div class="jb-cm-toolbar">
      <div class="jb-cm-tabs">
        <button
          v-for="p in platforms"
          :key="p"
          type="button"
          :class="{ active: platformFilter === p }"
          @click="platformFilter = p"
        >
          {{ p === 'all' ? `全部平台 (${platformCount('all')})` : `${p} (${platformCount(p)})` }}
        </button>
      </div>
      <input v-model="query" type="search" placeholder="搜索客户端名称、内核（如 Mihomo/sing-box）..." />
    </div>

    <div class="jb-table-scroll">
      <table class="jb-table">
        <thead>
          <tr>
            <th>客户端名称</th>
            <th>适用系统平台</th>
            <th>核心技术焦点</th>
            <th>资料记载与说明</th>
            <th>官方项目入口</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in filteredClients" :key="c.clientId">
            <td><strong>{{ c.name }}</strong></td>
            <td>{{ c.platformsRaw }}</td>
            <td>{{ c.researchFocus }}</td>
            <td>{{ c.factsSummary }}</td>
            <td>
              <a :href="c.officialUrl" target="_blank" rel="noopener noreferrer">官方项目/商店↗</a>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="jb-cm-note">
      兼容口径说明：客户端软件支持某种协议（如 Mihomo/VLESS）不等同于必然兼容所有机场的订阅链接；购买前请核对商家是否提供对应第三方订阅格式，或需使用品牌专属客户端。
    </p>
  </div>
</template>

<style scoped>
.jb-cm-toolbar {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 14px;
}
.jb-cm-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.jb-cm-tabs button {
  padding: 6px 12px;
  border: 1px solid var(--jb-border);
  background: var(--jb-surface);
  color: var(--jb-ink);
  border-radius: 4px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.jb-cm-tabs button.active {
  background: var(--jb-ink);
  color: #FFFFFF;
  border-color: var(--jb-ink);
}
.jb-cm-toolbar input {
  padding: 8px 12px;
  border: 1px solid var(--jb-border);
  border-radius: 4px;
  background: var(--jb-surface);
  color: var(--jb-ink);
  font-size: 14px;
  max-width: 420px;
}
.jb-table-scroll {
  overflow-x: auto;
  border: 1px solid var(--jb-border);
}
.jb-cm-note {
  margin: 10px 0 0;
  font-size: 12.5px;
  color: var(--jb-muted);
}
</style>
