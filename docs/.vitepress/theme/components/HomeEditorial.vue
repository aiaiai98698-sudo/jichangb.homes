<script setup lang="ts">
import { defineAsyncComponent } from 'vue';
import HeroConceptChart from './HeroConceptChart.vue';
import FeaturedBrand from './FeaturedBrand.vue';
import RankingBoard from './RankingBoard.vue';
import brandsData from '../../../../data/brands.json';
import siteCounts from '../../../../data/site-counts.json';

const RankingEdition = defineAsyncComponent(() => import('./RankingEdition.vue'));
const TrafficCostChart = defineAsyncComponent(() => import('./TrafficCostChart.vue'));
const EvidenceGallery = defineAsyncComponent(() => import('./EvidenceGallery.vue'));

const knowledgeData = siteCounts;

const quickRankings = [
  { href: '/ranking/featured/', tag: '商业精选', title: '固定 15 家商业精选榜', desc: '光速云第一，固定商业展示顺序与优惠核验' },
  { href: '/ranking/monthly/', tag: '客观快照', title: '月付实际付款价格榜', desc: '纳入 74 档月付套餐，按 CNY 实付低价升序' },
  { href: '/ranking/yearly/', tag: '客观快照', title: '年付实际付款价格榜', desc: '区分年付实付总额与折合月价，严禁混排' },
  { href: '/ranking/one-time/', tag: '客观快照', title: '一次性不限时流量榜', desc: '纳入 29 档一次性总额方案，算术估算可用月数' },
  { href: '/ranking/traffic/', tag: '客观快照', title: '同周期月付大流量榜', desc: '74 档月度重置大流量降序对照，剔除总流量' },
  { href: '/ranking/traffic-cost/', tag: '客观快照', title: '月付名义每 GB 成本榜', desc: '按实付 ÷ 月度名义额度核算，同值并列' },
];

const regularBrands = brandsData.filter((b) => b.tier === 'regular');
</script>

<template>
  <div class="jb-home">
    <!-- 01. 原创品牌 Hero（左文右原创柱形榜单概念图） -->
    <section class="jb-hero">
      <div class="jb-container jb-hero-grid">
        <div class="jb-hero-copy">
          <div class="jb-hero-kicker">
            <span class="jb-badge jb-badge-gold">榜单编辑部 · 中文网络消费研究门户</span>
            <span class="jb-badge jb-badge-slate tabular-nums">资料快照 {{ knowledgeData.counts.brands }} 家品牌 · {{ knowledgeData.counts.rawPriceRecords }} 条原始价格行</span>
          </div>
          <h1 class="jb-hero-h1">
            机场排行榜与机场推荐：品牌评测、套餐价格及网络线路指南
          </h1>
          <p class="jb-hero-slogan">不止看排名，更要看依据。</p>
          <p class="jb-hero-sub">
            从真实品牌资料、套餐价格、流量权益、客户端及性能证据出发，了解不同网络服务的特点与选择条件。商业精选与客观资料快照严格分离，拒绝虚假综合评分。
          </p>
          <div class="jb-hero-actions">
            <a href="/ranking/" class="jb-btn jb-btn-primary">查看完整多维榜单 →</a>
            <a href="/ranking/methodology/" class="jb-btn jb-btn-outline">了解上榜与排除规则</a>
          </div>
        </div>

        <div class="jb-hero-visual">
          <HeroConceptChart />
        </div>
      </div>
    </section>

    <div class="jb-container jb-home-stack">
      <!-- 02. 分类榜单快速入口 -->
      <section class="jb-home-sec">
        <div class="jb-sec-head">
          <h2>分类排行榜快速入口</h2>
          <a href="/ranking/">进入多维排行榜中心 →</a>
        </div>
        <div class="jb-quick-grid">
          <a v-for="q in quickRankings" :key="q.href" :href="q.href" class="jb-quick-card">
            <span class="jb-badge" :class="q.tag === '商业精选' ? 'jb-badge-gold' : 'jb-badge-ink'">{{ q.tag }}</span>
            <h3>{{ q.title }}</h3>
            <p>{{ q.desc }}</p>
          </a>
        </div>
      </section>

      <!-- 03. 光速云旗舰推荐（固定4档） -->
      <section class="jb-home-sec">
        <FeaturedBrand />
      </section>

      <!-- 04. 固定商业精选榜（15家） -->
      <section class="jb-home-sec">
        <div class="jb-sec-head">
          <h2>固定商业精选推荐（15 家）</h2>
          <a href="/ranking/featured/">查看完整商业披露与精选榜 →</a>
        </div>
        <RankingBoard mode="featured" :limit="15" />
      </section>

      <!-- 05. 客观价格榜单（月付价格快照 Top 12） -->
      <section class="jb-home-sec">
        <div class="jb-sec-head">
          <h2>客观资料快照榜：月付实际付款价格前 12 档</h2>
          <a href="/ranking/monthly/">查看全部 74 档月付对比 →</a>
        </div>
        <RankingBoard mode="objective" ranking-id="rank-monthly-price" :limit="12" />
      </section>

      <!-- 06. 套餐成本及权益研究（Dark Observatory SVG + 静态明细） -->
      <section class="jb-home-sec">
        <div class="jb-sec-head">
          <h2>套餐成本与名义每 GB 价格研究</h2>
          <a href="/prices/">进入 231 条原始套餐价格库 →</a>
        </div>
        <TrafficCostChart type="nominal-cost" :limit="10" />
      </section>

      <!-- 07. 全品牌原创深评索引（含19家普通收录摘要） -->
      <section class="jb-home-sec">
        <div class="jb-sec-head">
          <h2>全站 34 家机场品牌深度评测目录</h2>
          <a href="/brands/">筛选检索全部 34 家品牌 →</a>
        </div>
        <div class="jb-panel-white">
          <p class="jb-panel-lead">
            除上方 15 家商业精选品牌外，本站同步完整收录 19 家普通收录与历史资料品牌，均保留原始注册入口、套餐记录、限制说明与可读深评档案（以下按原始相对收录顺序排列）：
          </p>
          <div class="jb-regular-chips">
            <a v-for="b in regularBrands" :key="b.brandId" :href="b.canonicalUrl" class="jb-reg-link">
              {{ b.name }}
              <small v-if="b.isHistoricalBrand">（历史资料）</small>
            </a>
          </div>
        </div>
      </section>

      <!-- 08. 专线与线路研究 -->
      <section class="jb-home-sec">
        <div class="jb-sec-head">
          <h2>专线与网络传输路径研究</h2>
          <a href="/network/">查看 IEPL / IPLC / VLESS 技术百科 →</a>
        </div>
        <TrafficCostChart type="route-illustration" />
        <div class="jb-three-grid">
          <a href="/ranking/dedicated/" class="jb-mini-card">
            <h3>专线机场比较依据</h3>
            <p>拆解 IEPL、IPLC 与 BGP 调度概念，说明为何标称 2.5Gbps 不等于实测吞吐。</p>
          </a>
          <a href="/network/" class="jb-mini-card">
            <h3>传输协议与内核差异</h3>
            <p>分别建档 VLESS、Trojan、Shadowsocks、Hysteria 2 与 Mihomo/sing-box 内核。</p>
          </a>
          <a href="/clients/" class="jb-mini-card">
            <h3>6 大平台 28 款客户端</h3>
            <p>区分第三方通用订阅与品牌自研端，核对 Windows、macOS、iOS 与 Android 条件。</p>
          </a>
        </div>
      </section>

      <!-- 09. 性能证据及历史记录（24张只读实测快照摘要） -->
      <section class="jb-home-sec">
        <div class="jb-sec-head">
          <h2>网络性能证据观测台（24 张只读历史实测快照）</h2>
          <a href="/benchmark/">浏览全部 24 张实测与解锁原图 →</a>
        </div>
        <EvidenceGallery group="guangsuyun-2026-08-19" :limit="3" />
      </section>

      <!-- 10-14. 消费工具、客户端、AI短剧、免费资源、故障与风险 -->
      <section class="jb-home-sec">
        <div class="jb-sec-head">
          <h2>比较工具、知识百科与扩展研究专题</h2>
          <a href="/sitemap/">查看全站 HTML 网站地图 →</a>
        </div>
        <div class="jb-matrix-grid">
          <a href="/compare/" class="jb-matrix-card">
            <span class="jb-badge jb-badge-ink">B-Compare</span>
            <h3>2–4 品牌横向对比台</h3>
            <p>支持「仅看差异」、本地收藏与复制对比，绝不根据佣金自动输出「最佳品牌」。</p>
          </a>
          <a href="/tools/" class="jb-matrix-card">
            <span class="jb-badge jb-badge-ink">消费工具</span>
            <h3>预算、流量与兼容计算器</h3>
            <p>计算年付折合月价、名义每 GB 成本、一次性预计可用月数与客户端兼容矩阵。</p>
          </a>
          <a href="/clients/" class="jb-matrix-card">
            <span class="jb-badge jb-badge-slate">28 份客户端</span>
            <h3>全平台代理客户端知识库</h3>
            <p>覆盖 Clash Verge Rev、Shadowrocket、v2rayN、v2rayNG、sing-box 与 OpenWrt。</p>
          </a>
          <a href="/ai/" class="jb-matrix-card">
            <span class="jb-badge jb-badge-slate">45 款工具</span>
            <h3>通用 AI 工具使用条件库</h3>
            <p>区分网页会员、API 计费与地区账户资格，不将机场连接等同 AI 账号授权。</p>
          </a>
          <a href="/ai/short-drama/" class="jb-matrix-card">
            <span class="jb-badge jb-badge-gold">40 款短剧工具</span>
            <h3>AI 短剧与漫剧制作专题</h3>
            <p>6 大分类工具、9 步制作工作流、角色一致性测试方法、成本计算与商用版权核查。</p>
          </a>
          <a href="/resources/" class="jb-matrix-card">
            <span class="jb-badge jb-badge-slate">48 项资源</span>
            <h3>免费资源与测速检测工具</h3>
            <p>汇总 Cloudflare Speed Test、FAST、Google DNS、站长工具与开源软件，严禁盗版。</p>
          </a>
          <a href="/diagnostics/" class="jb-matrix-card">
            <span class="jb-badge jb-badge-warn">故障排查</span>
            <h3>节点超时与订阅异常诊断</h3>
            <p>按步骤排查订阅拉取失败、DNS 污染、TUN 权限冲突与系统代理残余设置。</p>
          </a>
          <a href="/intel/" class="jb-matrix-card">
            <span class="jb-badge jb-badge-warn">风险避坑</span>
            <h3>长期订阅风险与虚假测速识别</h3>
            <p>拆解跑路前兆特征、单次测速误导、无限流量文字游戏与退款条款核验要点。</p>
          </a>
        </div>
      </section>

      <!-- 15. 实际榜单更新记录 -->
      <section class="jb-home-sec">
        <div class="jb-sec-head">
          <h2>榜单版本与数据更新记录</h2>
          <a href="/ranking/history/">查看完整版本库 →</a>
        </div>
        <RankingEdition />
      </section>

      <!-- 16. 首页核心常见问题（与结构化数据一致） -->
      <section class="jb-home-sec jb-faq-panel">
        <h2>机场榜常见方法与选购问题</h2>
        <div class="jb-faq-grid">
          <div class="jb-faq-item">
            <h3>机场商业精选榜和客观价格榜有什么区别？</h3>
            <p>商业精选榜（15 家，光速云第一）按固定合作顺位展示，并在链接旁标注利益披露；客观价格榜（如月付价格榜、年付实付榜）仅按单一可比指标确定性排序，排除缺失关键字段或历史停售记录，不受商业佣金影响。</p>
          </div>
          <div class="jb-faq-item">
            <h3>为什么 99 元年付折合 8.25 元/月，却不放进月付价格榜？</h3>
            <p>因为购买时仍需一次性预付全年 99 元，资金锁定周期与月付完全不同。机场榜坚持「实际付款与折算月价分离」，年付折算仅作横向参考，绝不冒充月付售价。</p>
          </div>
          <div class="jb-faq-item">
            <h3>光速云 147 元永久套餐每月会重置 247GB 流量吗？</h3>
            <p>不会。依据原始品牌资料，致敬斯诺克 147 套餐为 147 元一次性支付、247GB 固定总流量，用完即止，不代表每月重置、无限流量或商家永久运营保证。</p>
          </div>
          <div class="jb-faq-item">
            <h3>站内 24 张节点测速和解锁截图能证明品牌长期稳定吗？</h3>
            <p>不能。这 24 张图片属于 2026-08-11 与 2026-08-19 特定测试环境下的历史只读快照，不同品牌测试时段并不完全一致，只能证明当次测试时刻出现过该结果，不可作为跨品牌速度排名依据。</p>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.jb-hero {
  background: var(--jb-surface);
  border-bottom: 1px solid var(--jb-border);
  padding: 36px 0 40px;
}
.jb-hero-grid {
  display: grid;
  grid-template-columns: 1.25fr 0.95fr;
  gap: 32px;
  align-items: center;
}
@media (max-width: 960px) {
  .jb-hero-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 22px;
  }
}
.jb-hero-kicker {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}
.jb-hero-h1 {
  margin: 0 0 12px;
  font-size: clamp(25px, 3.4vw, 38px);
  line-height: 1.26;
  font-weight: 800;
  color: var(--jb-ink);
}
.jb-hero-slogan {
  margin: 0 0 10px;
  font-size: 18px;
  font-weight: 700;
  color: var(--jb-gold-deep);
}
.jb-hero-sub {
  margin: 0 0 20px;
  font-size: 15px;
  color: var(--jb-muted);
  max-width: 620px;
}
.jb-hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.jb-hero-visual {
  min-width: 0;
}
.jb-home-stack {
  padding-top: 28px;
  padding-bottom: 24px;
  display: flex;
  flex-direction: column;
  gap: 38px;
}
.jb-sec-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 14px;
  padding-bottom: 8px;
  border-bottom: 2px solid var(--jb-ink);
}
.jb-sec-head h2 {
  margin: 0 !important;
  padding: 0 !important;
  border: none !important;
  font-size: 21px !important;
}
.jb-sec-head a {
  font-size: 13.5px;
  font-weight: 700;
  white-space: nowrap;
}
.jb-quick-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}
@media (max-width: 860px) {
  .jb-quick-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 540px) {
  .jb-quick-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
.jb-quick-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px;
  background: var(--jb-surface);
  border: 1px solid var(--jb-border);
  border-radius: var(--jb-radius-sm);
  text-decoration: none;
  transition: border-color 0.15s ease;
}
.jb-quick-card:hover {
  border-color: var(--jb-gold-deep);
}
.jb-quick-card h3 {
  margin: 0 !important;
  font-size: 16.5px !important;
  color: var(--jb-ink);
}
.jb-quick-card p {
  margin: 0;
  font-size: 13.5px;
  color: var(--jb-muted);
}
.jb-panel-white {
  background: var(--jb-surface);
  border: 1px solid var(--jb-border);
  padding: 18px;
  border-radius: var(--jb-radius-sm);
}
.jb-panel-lead {
  margin: 0 0 12px;
  font-size: 14px;
  color: var(--jb-muted);
}
.jb-regular-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.jb-reg-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  background: var(--jb-bg);
  border: 1px solid var(--jb-border);
  border-radius: 4px;
  font-size: 13.5px;
  font-weight: 600;
  text-decoration: none;
}
.jb-reg-link:hover {
  border-color: var(--jb-gold-deep);
  background: var(--jb-gold-soft);
}
.jb-reg-link small {
  color: var(--jb-muted);
  font-weight: 400;
}
.jb-three-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-top: 14px;
}
@media (max-width: 780px) {
  .jb-three-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
.jb-mini-card {
  background: var(--jb-surface);
  border: 1px solid var(--jb-border);
  padding: 16px;
  border-radius: var(--jb-radius-sm);
  text-decoration: none;
}
.jb-mini-card h3 {
  margin: 0 0 6px !important;
  font-size: 16px !important;
}
.jb-mini-card p {
  margin: 0;
  font-size: 13.5px;
  color: var(--jb-muted);
}
.jb-matrix-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}
@media (max-width: 1000px) {
  .jb-matrix-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 540px) {
  .jb-matrix-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
.jb-matrix-card {
  background: var(--jb-surface);
  border: 1px solid var(--jb-border);
  padding: 16px;
  border-radius: var(--jb-radius-sm);
  text-decoration: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.jb-matrix-card:hover {
  border-color: var(--jb-ink);
}
.jb-matrix-card h3 {
  margin: 0 !important;
  font-size: 16px !important;
}
.jb-matrix-card p {
  margin: 0;
  font-size: 13px;
  color: var(--jb-muted);
}
.jb-faq-panel {
  background: var(--jb-surface);
  border: 1px solid var(--jb-border);
  padding: 22px;
  border-radius: var(--jb-radius-sm);
}
.jb-faq-panel > h2 {
  margin: 0 0 14px !important;
  padding: 0 0 8px !important;
  border-bottom: 1px solid var(--jb-border) !important;
}
.jb-faq-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}
@media (max-width: 760px) {
  .jb-faq-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
.jb-faq-item h3 {
  margin: 0 0 6px !important;
  font-size: 15.5px !important;
}
.jb-faq-item p {
  margin: 0;
  font-size: 13.5px;
  color: var(--jb-muted);
}
</style>
