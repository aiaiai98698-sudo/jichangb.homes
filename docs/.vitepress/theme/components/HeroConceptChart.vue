<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';

interface PillarItem {
  id: string;
  code: string;
  shortLabel: string;
  subLabel: string;
  desc: string;
  href: string;
  x: number;
  barY: number;
  barH: number;
  fill: string;
  stroke?: string;
}

const pillars: PillarItem[] = [
  {
    id: 'featured',
    code: '01 精选',
    shortLabel: '固定商业',
    subLabel: 'B-Select',
    desc: '15 家固定商业推荐顺序（光速云第一），显式披露推广关系，不混作测速排名。',
    href: '/ranking/featured/',
    x: 42,
    barY: 132,
    barH: 120,
    fill: '#C4A16B',
  },
  {
    id: 'price',
    code: '02 价格',
    shortLabel: '实付口径',
    subLabel: 'B-Ranking',
    desc: '严格区分月付、年付实付总额与一次性购买价，拒绝将折合月价冒充月付。',
    href: '/ranking/monthly/',
    x: 126,
    barY: 88,
    barH: 164,
    fill: '#23344D',
  },
  {
    id: 'cost',
    code: '03 成本',
    shortLabel: '每GB核算',
    subLabel: 'B-Price',
    desc: '按实付金额 ÷ 同周期名义流量核算纸面单价，未提供总价或流量时标未知。',
    href: '/ranking/traffic-cost/',
    x: 210,
    barY: 108,
    barH: 144,
    fill: '#394B65',
  },
  {
    id: 'evidence',
    code: '04 证据',
    shortLabel: '只读原图',
    subLabel: 'B-Benchmark',
    desc: '归档 24 张只读实测与解锁截图，原样保留 0B 与失败节点，注明时空局限。',
    href: '/benchmark/',
    x: 294,
    barY: 146,
    barH: 106,
    fill: '#657185',
  },
  {
    id: 'compatibility',
    code: '05 兼容',
    shortLabel: '端与协议',
    subLabel: 'B-Knowledge',
    desc: '覆盖 28 款客户端与 6 大平台内核兼容核对，区分自研端与第三方订阅权限。',
    href: '/clients/',
    x: 378,
    barY: 168,
    barH: 84,
    fill: '#DCE2EB',
    stroke: '#947443',
  },
];

const activeIndex = ref(1);
const isPaused = ref(false);
let timer: ReturnType<typeof setInterval> | null = null;

const activePillar = computed(() => pillars[activeIndex.value]);

const polylinePoints = computed(() =>
  pillars.map((p) => `${p.x + 19},${p.barY}`).join(' ')
);

function selectPillar(idx: number) {
  activeIndex.value = idx;
}

onMounted(() => {
  if (typeof window === 'undefined') return;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;
  timer = setInterval(() => {
    if (!isPaused.value) {
      activeIndex.value = (activeIndex.value + 1) % pillars.length;
    }
  }, 3600);
});

onUnmounted(() => {
  if (timer) clearInterval(timer);
});
</script>

<template>
  <div
    class="jb-concept-card"
    @mouseenter="isPaused = true"
    @mouseleave="isPaused = false"
    @focusin="isPaused = true"
    @focusout="isPaused = false"
  >
    <div class="jb-concept-top-accent" />
    <div class="jb-concept-head">
      <span class="jb-concept-title">机场榜 · 多维榜单依据结构示意</span>
      <span class="jb-concept-note">品牌概念图 · 非实测排名</span>
    </div>

    <svg
      viewBox="0 0 460 300"
      width="460"
      height="300"
      role="img"
      aria-label="机场榜多维榜单依据动态概念结构图（可点击切换 01 至 05 维度）"
      class="jb-concept-svg"
    >
      <defs>
        <linearGradient id="jb-bar-shimmer" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.32" />
          <stop offset="50%" stop-color="#C4A16B" stop-opacity="0.16" />
          <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
        </linearGradient>
      </defs>

      <!-- 背景参考网格线 -->
      <g class="jb-grid-lines">
        <line v-for="y in [60, 108, 156, 204, 252]" :key="y" x1="20" :y1="y" x2="440" :y2="y" stroke="#DCE2EB" stroke-width="1" stroke-dasharray="3 3" />
      </g>

      <!-- 底部基线 -->
      <line x1="20" y1="252" x2="440" y2="252" stroke="#D9D7D0" stroke-width="1.2" />

      <!-- 顶部动态连接折线 -->
      <polyline
        :points="polylinePoints"
        fill="none"
        stroke="#C4A16B"
        stroke-width="1.5"
        stroke-opacity="0.45"
        class="jb-line-base"
      />
      <polyline
        :points="polylinePoints"
        fill="none"
        stroke="#947443"
        stroke-width="2"
        stroke-dasharray="6 5"
        class="jb-line-flow"
      />

      <!-- 5 根可点击动态柱形 -->
      <g
        v-for="(p, idx) in pillars"
        :key="p.id"
        class="jb-bar-group"
        :class="{ 'is-active': idx === activeIndex }"
        tabindex="0"
        role="button"
        :aria-pressed="idx === activeIndex"
        :aria-label="`${p.code} ${p.shortLabel}：${p.desc}`"
        @click="selectPillar(idx)"
        @keydown.enter.prevent="selectPillar(idx)"
        @keydown.space.prevent="selectPillar(idx)"
      >
        <!-- 当前选中柱形的垂直引导线 -->
        <line
          v-if="idx === activeIndex"
          :x1="p.x + 19"
          y1="44"
          :x2="p.x + 19"
          :y2="p.barY"
          stroke="#C4A16B"
          stroke-width="1"
          stroke-dasharray="2 2"
        />

        <!-- 柱体（底部锚点升起动画） -->
        <g class="jb-bar-rise" :style="{ '--bar-delay': `${idx * 90}ms` }">
          <rect
            :x="p.x"
            :y="p.barY"
            width="38"
            :height="p.barH"
            rx="3.5"
            :fill="p.fill"
            :stroke="idx === activeIndex ? '#947443' : (p.stroke || 'none')"
            :stroke-width="idx === activeIndex ? 1.8 : (p.stroke ? 1 : 0)"
            class="jb-bar-rect"
          />
          <!-- 选中柱形的柔光扫过层 -->
          <rect
            v-if="idx === activeIndex"
            :x="p.x"
            :y="p.barY"
            width="38"
            :height="p.barH"
            rx="3.5"
            fill="url(#jb-bar-shimmer)"
            class="jb-bar-glow"
          />
        </g>

        <!-- 折线节点圆点与脉冲环 -->
        <circle
          v-if="idx === activeIndex"
          :cx="p.x + 19"
          :cy="p.barY"
          r="9"
          fill="none"
          stroke="#C4A16B"
          stroke-width="1.5"
          class="jb-node-pulse"
        />
        <circle
          :cx="p.x + 19"
          :cy="p.barY"
          :r="idx === activeIndex ? 4.5 : 3"
          :fill="idx === activeIndex ? '#947443' : '#FFFFFF'"
          :stroke="idx === activeIndex ? '#FFFFFF' : '#947443'"
          stroke-width="1.5"
        />

        <!-- 柱顶编号与底部名称 -->
        <text
          :x="p.x + 19"
          :y="p.barY - 11"
          text-anchor="middle"
          :fill="idx === activeIndex ? '#947443' : '#23344D'"
          :font-weight="idx === activeIndex ? '800' : '700'"
          font-size="11.5"
        >
          {{ p.code }}
        </text>
        <text
          :x="p.x + 19"
          y="273"
          text-anchor="middle"
          :fill="idx === activeIndex ? '#23344D' : '#657185'"
          :font-weight="idx === activeIndex ? '700' : '500'"
          font-size="11.5"
        >
          {{ p.shortLabel }}
        </text>
      </g>
    </svg>

    <!-- 动态交互解说与快速直达栏（修复底边留白，无截断） -->
    <div class="jb-concept-detail">
      <div class="jb-concept-pills" role="tablist" aria-label="切换榜单依据维度">
        <button
          v-for="(p, idx) in pillars"
          :key="p.id"
          type="button"
          role="tab"
          :aria-selected="idx === activeIndex"
          class="jb-concept-pill"
          :class="{ active: idx === activeIndex }"
          @click="selectPillar(idx)"
        >
          {{ p.code }}
        </button>
      </div>
      <div class="jb-concept-info">
        <p class="jb-concept-desc">
          <strong>{{ activePillar.code }} · {{ activePillar.shortLabel }}：</strong>{{ activePillar.desc }}
        </p>
        <a :href="activePillar.href" class="jb-concept-link">进入该专题 →</a>
      </div>
      <div class="jb-concept-foot">
        <span>机场榜 · jichangb.homes</span>
        <span>仅作栏目结构动态视觉表达</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.jb-concept-card {
  position: relative;
  background: #FFFFFF;
  border: 1px solid var(--jb-border);
  border-radius: 6px;
  overflow: hidden;
  box-shadow: 0 10px 26px rgba(35, 52, 77, 0.06);
}
.jb-concept-top-accent {
  height: 4px;
  background: linear-gradient(90deg, #23344D 0%, #C4A16B 100%);
}
.jb-concept-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 14px 18px 4px;
}
.jb-concept-title {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--jb-ink);
}
.jb-concept-note {
  font-size: 11.5px;
  color: var(--jb-muted);
}
.jb-concept-svg {
  display: block;
  width: 100%;
  height: auto;
}
.jb-bar-group {
  cursor: pointer;
  outline: none;
}
.jb-bar-rise {
  transform-box: fill-box;
  transform-origin: bottom center;
  animation: jbBarRise 0.72s cubic-bezier(0.22, 1, 0.36, 1) var(--bar-delay, 0ms) both;
}
.jb-bar-rect {
  transition: opacity 0.2s ease, transform 0.25s ease;
}
.jb-bar-group:hover .jb-bar-rect {
  opacity: 0.9;
}
.jb-bar-glow {
  animation: jbBarGlow 2.4s ease-in-out infinite;
}
.jb-line-flow {
  stroke-dashoffset: 0;
  animation: jbDashFlow 2.6s linear infinite;
}
.jb-node-pulse {
  transform-box: fill-box;
  transform-origin: center;
  animation: jbNodePulse 2s ease-out infinite;
}
.jb-concept-detail {
  border-top: 1px solid var(--jb-border);
  background: #FAF9F6;
  padding: 12px 16px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.jb-concept-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.jb-concept-pill {
  padding: 3px 9px;
  font-size: 11.5px;
  font-weight: 600;
  border: 1px solid var(--jb-border);
  border-radius: 3px;
  background: #FFFFFF;
  color: var(--jb-muted);
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}
.jb-concept-pill.active {
  background: var(--jb-ink);
  color: #FFFFFF;
  border-color: var(--jb-ink);
}
.jb-concept-info {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  min-height: 40px;
}
.jb-concept-desc {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--jb-ink);
  flex: 1 1 240px;
}
.jb-concept-link {
  font-size: 12.5px;
  font-weight: 700;
  white-space: nowrap;
}
.jb-concept-foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  color: var(--jb-muted);
  padding-top: 6px;
  border-top: 1px dashed var(--jb-border);
}

@keyframes jbBarRise {
  from {
    opacity: 0;
    transform: scaleY(0.08);
  }
  to {
    opacity: 1;
    transform: scaleY(1);
  }
}

@keyframes jbDashFlow {
  to {
    stroke-dashoffset: -22;
  }
}

@keyframes jbNodePulse {
  0% {
    opacity: 0.85;
    transform: scale(0.72);
  }
  100% {
    opacity: 0;
    transform: scale(1.65);
  }
}

@keyframes jbBarGlow {
  0%, 100% {
    opacity: 0.25;
  }
  50% {
    opacity: 0.78;
  }
}

@media (prefers-reduced-motion: reduce) {
  .jb-bar-rise,
  .jb-line-flow,
  .jb-node-pulse,
  .jb-bar-glow {
    animation: none !important;
  }
}
</style>
