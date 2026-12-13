import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type HeadConfig } from 'vitepress';

const SITE_URL = 'https://jichangb.homes';
const SITE_NAME = '机场榜';
const IS_INDEXABLE = process.env.INDEXABLE !== 'false';

// Load affiliate hosts from data/affiliate-links.json
const affPath = path.resolve(process.cwd(), 'data/affiliate-links.json');
const affiliateHosts = new Set<string>();
if (fs.existsSync(affPath)) {
  const affList = JSON.parse(fs.readFileSync(affPath, 'utf-8')) as Array<{ url: string }>;
  for (const item of affList) {
    try {
      if (item.url) affiliateHosts.add(new URL(item.url).hostname.toLowerCase());
    } catch {
      // ignore invalid
    }
  }
}

function toCanonicalPath(relativePath: string): string {
  if (relativePath === 'index.md') return '/';
  if (relativePath.endsWith('/index.md')) {
    return `/${relativePath.slice(0, -'index.md'.length)}`;
  }
  return `/${relativePath.replace(/\.md$/, '/')}`;
}

const SEGMENT_LABELS: Record<string, string> = {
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
  'clash-verge-rev': 'Clash Verge Rev 指南',
  shadowrocket: 'Shadowrocket 指南',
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

function stripMarkdownToPlain(str: string): string {
  return String(str || '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatYmd(val: unknown): string {
  if (!val) return '2026-12-13';
  const s = val instanceof Date ? val.toISOString() : String(val);
  const m = s.match(/^(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : '2026-12-13';
}

const verificationHead: HeadConfig[] = [];
const verifyEnvs: Array<[string, string]> = [
  ['SITE_VERIFY_GOOGLE', 'google-site-verification'],
  ['SITE_VERIFY_BING', 'msvalidate.01'],
  ['SITE_VERIFY_BAIDU', 'baidu-site-verification'],
  ['SITE_VERIFY_SHENMA', 'shenma-site-verification'],
];
for (const [envKey, metaName] of verifyEnvs) {
  const val = process.env[envKey];
  if (val && val.trim()) {
    verificationHead.push(['meta', { name: metaName, content: val.trim() }]);
  }
}

export default defineConfig({
  lang: 'zh-CN',
  title: '机场榜',
  titleTemplate: ':title',
  description: '机场榜提供中文机场推荐、机场排行榜、套餐价格榜、品牌深度评测、线路协议、客户端知识、AI与流媒体使用指南及消费比较工具。',
  cleanUrls: true,
  lastUpdated: false,
  appearance: false,
  sitemap: undefined, // Handled cleanly by scripts/postbuild.mjs with per-URL lastmod & exclusions

  vite: {
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            const norm = id.replace(/\\/g, '/');
            if (norm.includes('/data/plans.json') || norm.includes('/data/price-history.json')) {
              return 'data-plans';
            }
            if (norm.includes('/data/brands.json') || norm.includes('/data/affiliate-links.json') || norm.includes('/data/rankings.json')) {
              return 'data-brands';
            }
            if (norm.includes('/data/ai-tools.json') || norm.includes('/data/short-drama.json') || norm.includes('/data/resources.json')) {
              return 'data-creator';
            }
            if (norm.includes('/data/clients.json') || norm.includes('/data/evidence.json')) {
              return 'data-tech';
            }
          },
        },
      },
    },
  },

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/brand/favicon.svg' }],
    ['link', { rel: 'alternate', type: 'application/rss+xml', title: '机场榜 RSS 订阅', href: `${SITE_URL}/rss.xml` }],
    ['meta', { name: 'theme-color', content: '#23344D' }],
    ...verificationHead,
  ],

  markdown: {
    config(md) {
      const defaultRender =
        md.renderer.rules.link_open ||
        ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options));

      md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
        const hrefIdx = tokens[idx].attrIndex('href');
        if (hrefIdx >= 0) {
          const href = tokens[idx].attrs![hrefIdx][1];
          if (/^https?:\/\//i.test(href)) {
            let isAff = false;
            try {
              const host = new URL(href).hostname.toLowerCase();
              if (affiliateHosts.has(host)) isAff = true;
            } catch {
              // ignore
            }
            tokens[idx].attrSet('target', '_blank');
            tokens[idx].attrSet(
              'rel',
              isAff ? 'nofollow sponsored noopener' : 'noopener noreferrer'
            );
          }
        }
        return defaultRender(tokens, idx, options, env, self);
      };
    },
  },

  transformHead({ pageData }) {
    const heads: HeadConfig[] = [];
    const relPath = pageData.relativePath;
    const is404 = pageData.isNotFound || relPath === '404.md';
    const fm = pageData.frontmatter || {};
    const isNoindex = is404 || fm.noindex === true || !IS_INDEXABLE;

    heads.push([
      'meta',
      {
        name: 'robots',
        content: isNoindex ? 'noindex, nofollow' : 'index, follow',
      },
    ]);

    if (is404) {
      return heads;
    }

    const canonPath = toCanonicalPath(relPath);
    const canonUrl = `${SITE_URL}${canonPath}`;
    const pageTitle = fm.title ? String(fm.title) : pageData.title || SITE_NAME;
    const pageDesc = fm.description ? String(fm.description) : pageData.description || '';
    const datePub = formatYmd(fm.datePublished);
    const dateMod = formatYmd(fm.dateModified);

    heads.push(['link', { rel: 'canonical', href: canonUrl }]);
    let ogImagePath = '/brand/og-default.png';
    if (canonPath.startsWith('/ranking/')) ogImagePath = '/brand/og-ranking.png';
    else if (canonPath.startsWith('/prices/') || canonPath.startsWith('/offers/')) ogImagePath = '/brand/og-prices.png';
    else if (canonPath.startsWith('/brands/') || canonPath.startsWith('/recommend/') || canonPath.startsWith('/compare/')) ogImagePath = '/brand/og-brands.png';
    else if (canonPath.startsWith('/ai/')) ogImagePath = '/brand/og-ai-drama.png';
    const ogImageUrl = `${SITE_URL}${ogImagePath}`;

    heads.push(['meta', { property: 'og:type', content: canonPath === '/' ? 'website' : 'article' }]);
    heads.push(['meta', { property: 'og:site_name', content: SITE_NAME }]);
    heads.push(['meta', { property: 'og:locale', content: 'zh_CN' }]);
    heads.push(['meta', { property: 'og:title', content: pageTitle }]);
    heads.push(['meta', { property: 'og:description', content: pageDesc }]);
    heads.push(['meta', { property: 'og:url', content: canonUrl }]);
    heads.push(['meta', { property: 'og:image', content: ogImageUrl }]);
    heads.push(['meta', { property: 'og:image:width', content: '1200' }]);
    heads.push(['meta', { property: 'og:image:height', content: '630' }]);
    heads.push(['meta', { property: 'og:image:type', content: 'image/png' }]);
    heads.push(['meta', { name: 'twitter:card', content: 'summary_large_image' }]);
    heads.push(['meta', { name: 'twitter:title', content: pageTitle }]);
    heads.push(['meta', { name: 'twitter:description', content: pageDesc }]);
    heads.push(['meta', { name: 'twitter:image', content: ogImageUrl }]);

    const graphNodes: Array<Record<string, unknown>> = [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_URL}/brand/mark.svg`,
          width: 64,
          height: 64,
        },
        sameAs: ['https://t.me/XXFF555333'],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        inLanguage: 'zh-CN',
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
    ];

    const pageType = fm.pageType ? String(fm.pageType) : 'WebPage';
    if (canonPath !== '/') {
      const mainEntity: Record<string, unknown> = {
        '@type': pageType,
        '@id': `${canonUrl}#webpage`,
        url: canonUrl,
        name: pageTitle,
        headline: pageTitle,
        description: pageDesc,
        inLanguage: 'zh-CN',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        publisher: { '@id': `${SITE_URL}/#organization` },
        datePublished: datePub,
        dateModified: dateMod,
      };
      graphNodes.push(mainEntity);

      // BreadcrumbList
      const segs = canonPath.split('/').filter(Boolean);
      const itemListElement = [
        { '@type': 'ListItem', position: 1, name: '首页', item: `${SITE_URL}/` },
      ];
      let acc = '';
      for (let i = 0; i < segs.length; i++) {
        acc += `/${segs[i]}`;
        const isLast = i === segs.length - 1;
        itemListElement.push({
          '@type': 'ListItem',
          position: i + 2,
          name: isLast ? pageTitle.split('｜')[0] : SEGMENT_LABELS[segs[i]] || segs[i],
          item: `${SITE_URL}${acc}/`,
        });
      }
      graphNodes.push({
        '@type': 'BreadcrumbList',
        itemListElement,
      });
    }

    // Verbatim FAQPage from frontmatter.faq (plain text stripped of raw Markdown links to match visible DOM)
    if (Array.isArray(fm.faq) && fm.faq.length > 0) {
      graphNodes.push({
        '@type': 'FAQPage',
        mainEntity: fm.faq.map((item: { q: string; a: string }) => ({
          '@type': 'Question',
          name: stripMarkdownToPlain(item.q),
          acceptedAnswer: {
            '@type': 'Answer',
            text: stripMarkdownToPlain(item.a),
          },
        })),
      });
    }

    heads.push([
      'script',
      { type: 'application/ld+json' },
      JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': graphNodes,
      }),
    ]);

    return heads;
  },
});
