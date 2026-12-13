<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { useData, useRoute } from 'vitepress';
import SearchDialog from './components/SearchDialog.vue';
import HomeEditorial from './components/HomeEditorial.vue';
import { formatIsoDateYmd } from './utils/calc';

const { frontmatter, page } = useData();
const route = useRoute();

const searchOpen = ref(false);
const mobileNavOpen = ref(false);
const tocHeaders = ref<Array<{ slug: string; title: string }>>([]);

function syncTocFromDom() {
  if (typeof document === 'undefined') return;
  const vpHeaders = page.value.headers || [];
  if (vpHeaders.length > 0) {
    tocHeaders.value = vpHeaders.map((h) => ({ slug: h.slug, title: h.title }));
    return;
  }
  const nodes = document.querySelectorAll('.jb-article-card h2[id]');
  tocHeaders.value = Array.from(nodes).map((el) => ({
    slug: el.id,
    title: (el.textContent || '').replace(/\u200b/g, '').trim(),
  }));
}

onMounted(() => {
  nextTick(syncTocFromDom);
});

watch(
  () => route.path,
  () => {
    mobileNavOpen.value = false;
    nextTick(() => setTimeout(syncTocFromDom, 60));
  }
);

const isHome = computed(() => frontmatter.value.layout === 'home' || route.path === '/' || route.path === '/index.html');
const isNotFound = computed(() => page.value.isNotFound);
const shouldIndexBody = computed(() => !isNotFound.value && !route.path.startsWith('/search'));
const pagefindCategory = computed(() => {
  const p = route.path;
  if (p.includes('/ranking/')) return '机场榜单';
  if (p.includes('/brands/') || p.includes('/recommend/') || p.includes('/compare/')) return '品牌评测';
  if (p.includes('/prices/') || p.includes('/offers/')) return '套餐价格';
  if (p.includes('/benchmark/') || p.includes('/evidence/')) return '性能证据';
  if (p.includes('/clients/')) return '客户端';
  if (p.includes('/network/') || p.includes('/knowledge/') || p.includes('/guides/') || p.includes('/scenarios/')) return '网络知识';
  if (p.includes('/ai/short-drama/')) return 'AI短剧';
  if (p.includes('/ai/')) return 'AI工具';
  if (p.includes('/resources/')) return '免费资源';
  if (p.includes('/diagnostics/') || p.includes('/intel/')) return '故障与风险';
  return '可信度与方法';
});

const navGroups = [
  {
    text: '机场排行榜',
    link: '/ranking/',
    items: [
      { text: '多维排行榜中心', link: '/ranking/' },
      { text: '固定商业精选 (15 家)', link: '/ranking/featured/' },
      { text: '月付实际价格榜', link: '/ranking/monthly/' },
      { text: '年付实际付款榜', link: '/ranking/yearly/' },
      { text: '一次性不限时榜', link: '/ranking/one-time/' },
      { text: '大流量与单位成本榜', link: '/ranking/traffic-cost/' },
      { text: '榜单方法与版本历史', link: '/ranking/methodology/' },
    ],
  },
  {
    text: '套餐价格',
    link: '/prices/',
    items: [
      { text: '231 条价格全库', link: '/prices/' },
      { text: '历史价格档案', link: '/prices/history/' },
      { text: '优惠码与官方入口', link: '/offers/' },
    ],
  },
  {
    text: '品牌评测',
    link: '/brands/',
    items: [
      { text: '全部 34 家品牌档案', link: '/brands/' },
      { text: '光速云旗舰深评', link: '/brands/guangsuyun/' },
      { text: '机场推荐决策指南', link: '/recommend/' },
      { text: '品牌横向比较台', link: '/compare/' },
    ],
  },
  {
    text: '性能研究',
    link: '/benchmark/',
    items: [
      { text: '24 张实测证据观测台', link: '/benchmark/' },
      { text: '事实来源与证据库', link: '/evidence/' },
      { text: '历史榜单更新记录', link: '/ranking/history/' },
    ],
  },
  {
    text: '客户端中心',
    link: '/clients/',
    items: [
      { text: '28 款客户端大全', link: '/clients/' },
      { text: 'Windows 客户端 (10 款)', link: '/clients/windows/' },
      { text: 'macOS 客户端 (11 款)', link: '/clients/macos/' },
      { text: 'Android 客户端 (8 款)', link: '/clients/android/' },
      { text: 'iOS / iPadOS 客户端 (11 款)', link: '/clients/ios/' },
      { text: 'Linux 客户端 (10 款)', link: '/clients/linux/' },
      { text: 'OpenWrt 软路由 (4 款)', link: '/clients/openwrt/' },
      { text: 'Clash Verge Rev 指南', link: '/clients/clash-verge-rev/' },
      { text: 'Shadowrocket 指南', link: '/clients/shadowrocket/' },
      { text: '兼容性查询矩阵', link: '/tools/compatibility/' },
    ],
  },
  {
    text: '网络知识',
    link: '/knowledge/',
    items: [
      { text: '线路与协议百科', link: '/network/' },
      { text: '新手使用教程', link: '/guides/' },
      { text: '多场景应用研究', link: '/scenarios/' },
      { text: '故障排查诊断', link: '/diagnostics/' },
      { text: '风险情报与避坑', link: '/intel/' },
    ],
  },
  {
    text: 'AI与资源',
    link: '/ai/',
    items: [
      { text: '通用 AI 工具库 (45 款)', link: '/ai/' },
      { text: 'AI 短剧与漫剧制作', link: '/ai/short-drama/' },
      { text: 'AI 短剧成本计算', link: '/ai/short-drama/cost/' },
      { text: 'AI 短剧版权核查', link: '/ai/short-drama/rights/' },
      { text: '免费资源分享中心 (48 项)', link: '/resources/' },
    ],
  },
  {
    text: '消费工具',
    link: '/tools/',
    items: [
      { text: '消费工具中心', link: '/tools/' },
      { text: '品牌横向比较', link: '/compare/' },
      { text: '预算与流量计算', link: '/tools/budget/' },
      { text: '每 GB 成本核算', link: '/tools/cost/' },
      { text: '一次性流量估算', link: '/tools/traffic/' },
    ],
  },
];

const breadcrumbs = computed(() => {
  const p = route.path.replace(/\.html$/, '').replace(/\/+$/, '') || '/';
  if (p === '/') return [];
  const segs = p.split('/').filter(Boolean);
  const labelMap: Record<string, string> = {
    ranking: '机场排行榜',
    featured: '固定商业精选',
    monthly: '月付价格榜',
    yearly: '年付价格榜',
    'one-time': '一次性套餐榜',
    traffic: '大流量榜',
    'traffic-cost': '单位流量成本榜',
    'low-budget': '低预算专题',
    dedicated: '专线机场研究',
    clash: 'Clash 订阅专题',
    ai: 'AI 与资源',
    streaming: '流媒体专题',
    methodology: '榜单依据与方法',
    history: '历史版本记录',
    prices: '套餐价格库',
    brands: '品牌评测目录',
    guangsuyun: '光速云评测',
    benchmark: '性能研究观测台',
    evidence: '事实证据中心',
    clients: '客户端中心',
    windows: 'Windows 客户端',
    macos: 'macOS 客户端',
    android: 'Android 客户端',
    ios: 'iOS 客户端',
    linux: 'Linux 客户端',
    openwrt: 'OpenWrt 软路由',
    network: '线路协议百科',
    knowledge: '网络知识',
    guides: '使用教程',
    scenarios: '应用场景',
    diagnostics: '故障诊断',
    intel: '风险情报',
    'short-drama': 'AI短剧与漫剧',
    cost: '制作成本',
    rights: '版权核查',
    resources: '免费资源中心',
    tools: '消费工具',
    compare: '品牌比较',
    budget: '预算计算',
    compatibility: '客户端兼容',
    recommend: '机场推荐指南',
    offers: '优惠与入口',
    search: '全站搜索',
    about: '关于机场榜',
    'editorial-policy': '编辑原则',
    disclosure: '商业披露',
    privacy: '隐私政策',
    terms: '服务条款',
    disclaimer: '免责声明',
    corrections: '内容纠错',
    changelog: '全站更新日志',
    contact: '联系方式',
    sitemap: '网站地图',
  };
  const out = [{ text: '首页', link: '/' }];
  let acc = '';
  for (let i = 0; i < segs.length; i++) {
    acc += `/${segs[i]}`;
    const isLast = i === segs.length - 1;
    out.push({
      text: isLast && frontmatter.value.title ? String(frontmatter.value.title).split('｜')[0] : (labelMap[segs[i]] || segs[i]),
      link: `${acc}/`,
    });
  }
  return out;
});

const headers = computed(() => {
  if (tocHeaders.value.length > 0) return tocHeaders.value;
  return page.value.headers || [];
});
</script>

<template>
  <div class="jb-app">
    <!-- 顶部编辑部导航 -->
    <header class="jb-header" data-pagefind-ignore>
      <div class="jb-container jb-header-inner">
        <a href="/" class="jb-brand-link" aria-label="机场榜首页">
          <img src="/brand/logo.svg" alt="机场榜" width="176" height="40" />
        </a>

        <nav class="jb-nav" aria-label="主导航">
          <div v-for="group in navGroups" :key="group.link" class="jb-nav-item">
            <a
              :href="group.link"
              class="jb-nav-link"
              :class="{ 'is-active': route.path.startsWith(group.link) }"
            >
              {{ group.text }}
            </a>
            <div class="jb-nav-dropdown">
              <a v-for="sub in group.items" :key="sub.link" :href="sub.link">
                {{ sub.text }}
              </a>
            </div>
          </div>
        </nav>

        <div class="jb-header-actions">
          <button
            type="button"
            class="jb-search-trigger"
            aria-label="打开全站搜索"
            @click="searchOpen = true"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <span>搜索</span>
          </button>
          <button
            type="button"
            class="jb-mobile-toggle"
            :aria-expanded="mobileNavOpen"
            aria-label="切换导航菜单"
            @click="mobileNavOpen = !mobileNavOpen"
          >
            {{ mobileNavOpen ? '关闭' : '菜单' }}
          </button>
        </div>
      </div>

      <!-- 移动端折叠菜单 -->
      <div v-if="mobileNavOpen" class="jb-mobile-drawer">
        <div class="jb-container jb-mobile-grid">
          <div v-for="group in navGroups" :key="group.link">
            <a :href="group.link" class="jb-mobile-group-title">{{ group.text }}</a>
            <div class="jb-mobile-sublinks">
              <a v-for="sub in group.items" :key="sub.link" :href="sub.link">{{ sub.text }}</a>
            </div>
          </div>
        </div>
      </div>
    </header>

    <!-- 主内容区 -->
    <main id="main-content" :data-pagefind-body="shouldIndexBody ? '' : undefined">
      <span v-if="shouldIndexBody" class="jb-sr-only" :data-pagefind-filter="`category:${pagefindCategory}`">
        {{ pagefindCategory }}
      </span>
      <div v-if="isNotFound" class="jb-container jb-page-shell" data-pagefind-ignore>
        <div class="jb-article-card">
          <h1>404｜未找到对应研究页面</h1>
          <p>您访问的地址不存在或已迁移至规范路径。您可以通过以下核心入口继续浏览，或打开全站中文搜索：</p>
          <p>
            <a href="/">返回机场榜首页</a> ｜
            <a href="/ranking/">多维排行榜中心</a> ｜
            <a href="/brands/">34 家品牌档案</a> ｜
            <a href="/search/">站内全文搜索</a> ｜
            <a href="/sitemap/">HTML 网站地图</a>
          </p>
        </div>
      </div>

      <HomeEditorial v-else-if="isHome" />

      <div v-else class="jb-container jb-page-shell">
        <nav v-if="breadcrumbs.length" class="jb-breadcrumb" aria-label="面包屑导航" data-pagefind-ignore>
          <template v-for="(bc, idx) in breadcrumbs" :key="bc.link">
            <span v-if="idx > 0">/</span>
            <a v-if="idx < breadcrumbs.length - 1" :href="bc.link">{{ bc.text }}</a>
            <span v-else aria-current="page">{{ bc.text }}</span>
          </template>
        </nav>

        <div class="jb-article-layout">
          <article class="jb-article-card vp-doc jb-prose">
            <Content />
          </article>

          <aside class="jb-aside-rail" aria-label="页面信息与目录" data-pagefind-ignore>
            <div class="jb-aside-box">
              <h2 class="jb-aside-title">页面研究信息</h2>
              <p><strong>站点：</strong>机场榜（jichangb.homes）</p>
              <p v-if="frontmatter.dateModified">
                <strong>资料整理：</strong><span class="tabular-nums">{{ formatIsoDateYmd(frontmatter.dateModified) }}</span>
              </p>
              <p v-if="frontmatter.dataBadge">
                <strong>口径状态：</strong><span class="jb-badge jb-badge-slate">{{ frontmatter.dataBadge }}</span>
              </p>
              <p>
                <a href="/disclosure/">查看商业利益披露与规则 →</a>
              </p>
            </div>

            <div v-if="headers.length" class="jb-aside-box">
              <h2 class="jb-aside-title">本文目录</h2>
              <ul class="jb-toc-list">
                <li v-for="h in headers" :key="h.slug">
                  <a :href="`#${h.slug}`">{{ h.title }}</a>
                </li>
              </ul>
            </div>

            <div class="jb-aside-box">
              <h2 class="jb-aside-title">常用研究工具</h2>
              <ul class="jb-toc-list">
                <li><a href="/ranking/">多维机场排行榜</a></li>
                <li><a href="/brands/guangsuyun/">光速云旗舰深评</a></li>
                <li><a href="/compare/">2–4 品牌横向对比</a></li>
                <li><a href="/tools/budget/">预算与每 GB 成本计算</a></li>
                <li><a href="/benchmark/">24 张实测快照图集</a></li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </main>

    <!-- 三栏式可信度 Footer -->
    <footer class="jb-footer" data-pagefind-ignore>
      <div class="jb-container">
        <div class="jb-footer-grid">
          <div>
            <img src="/brand/logo-dark.svg" alt="机场榜" width="176" height="40" />
            <p style="margin: 12px 0 6px; font-size: 14px; font-weight: 700; color: #FFFFFF;">
              不止看排名，更要看依据。
            </p>
            <p style="margin: 0 0 10px; font-size: 13px; color: #CBD5E1; line-height: 1.65;">
              机场榜（jichangb.homes）定位为中文机场排行榜与网络消费研究门户，聚焦多维分类榜单、34 家品牌档案、231 条价格快照研究、客户端兼容性、网络技术与 AI 应用知识。商业精选与客观数据榜严格分栏，绝不虚构综合评分或实时在售状态。
            </p>
            <p style="margin: 0; font-size: 13px;">
              联系 Telegram：<a href="https://t.me/XXFF555333" target="_blank" rel="noopener noreferrer">@XXFF555333</a>
            </p>
          </div>

          <div>
            <h2 class="jb-footer-col-title">核心研究导航</h2>
            <ul class="jb-footer-links">
              <li><a href="/ranking/">机场排行榜</a></li>
              <li><a href="/prices/">套餐价格库</a></li>
              <li><a href="/brands/">品牌评测目录</a></li>
              <li><a href="/benchmark/">性能证据研究</a></li>
              <li><a href="/clients/">客户端中心</a></li>
              <li><a href="/network/">网络技术百科</a></li>
              <li><a href="/ai/">AI 与短剧专题</a></li>
              <li><a href="/tools/">消费比较工具</a></li>
              <li><a href="/resources/">免费资源中心</a></li>
              <li><a href="/recommend/">机场推荐指南</a></li>
            </ul>
          </div>

          <div>
            <h2 class="jb-footer-col-title">可信度与方法论中心</h2>
            <ul class="jb-footer-links">
              <li><a href="/ranking/methodology/">榜单上榜规则</a></li>
              <li><a href="/evidence/">事实与证据库</a></li>
              <li><a href="/ranking/history/">历史榜单版本</a></li>
              <li><a href="/editorial-policy/">编辑审查原则</a></li>
              <li><a href="/disclosure/">商业推广披露</a></li>
              <li><a href="/intel/">风险与避坑情报</a></li>
              <li><a href="/corrections/">内容纠错机制</a></li>
              <li><a href="/contact/">联系编辑部</a></li>
            </ul>
          </div>
        </div>

        <div class="jb-footer-bottom">
          <div>
            © 2026 机场榜（https://jichangb.homes）· 图表整理与研究仅供参考，消费前请核对商家实时条款。
          </div>
          <nav class="jb-footer-legal-links" aria-label="底部合规链接">
            <a href="/about/">关于我们</a>
            <a href="/privacy/">隐私政策</a>
            <a href="/terms/">服务条款</a>
            <a href="/disclaimer/">免责声明</a>
            <a href="/corrections/">内容纠错</a>
            <a href="/changelog/">更新记录</a>
            <a href="/sitemap/">Sitemap</a>
          </nav>
        </div>
      </div>
    </footer>

    <SearchDialog v-model="searchOpen" />
  </div>
</template>
