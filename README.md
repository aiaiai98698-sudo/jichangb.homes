<div align="center">
  <img src="docs/public/brand/logo.svg" alt="机场榜" width="240" height="54" />
  <h1>机场榜 · 中文机场排行榜与网络消费研究门户</h1>
  <p><strong>不止看排名，更要看依据。</strong></p>
  <p>
    <a href="https://jichangb.homes" target="_blank" rel="noopener noreferrer">
      <img src="https://img.shields.io/badge/Domain-jichangb.homes-23344D?style=flat-square" alt="Domain" />
    </a>
    <img src="https://img.shields.io/badge/Stack-VitePress%201.6%20%2B%20Vue%203%20%2B%20TS-947443?style=flat-square" alt="Stack" />
    <img src="https://img.shields.io/badge/Pages-95%20HTML%20%2F%2093%20Sitemap-23344D?style=flat-square" alt="Pages" />
    <img src="https://img.shields.io/badge/Indexable-true%20(Production%20Ready)-176148?style=flat-square" alt="Indexable" />
    <img src="https://img.shields.io/badge/Node-%3E%3D20%20(CF%20Pages%20v22)-23344D?style=flat-square" alt="Node" />
    <img src="https://img.shields.io/badge/SEO%20Gate-V6.0%204%2F4%20PASS-176148?style=flat-square" alt="SEO Gate" />
  </p>
  <p>
    <a href="#核心定位与九大原创工程">核心架构</a> ·
    <a href="#实核数据与页面规模">规模实测</a> ·
    <a href="#目录结构">目录说明</a> ·
    <a href="#本地开发与自动化验收">命令验收</a> ·
    <a href="#部署与公网索引开启说明">部署上线</a>
  </p>
</div>

---

## 核心定位与九大原创工程

**机场榜**（`https://jichangb.homes`）是定位为多维机场榜单、品牌深度评测、客观套餐价格研究、网络性能证据与技术知识百科的独立中文网络科技研究门户。全站采用原创 **「榜单编辑部 · 现代数据媒体风」** 浅色设计语言（`#FAF9F6` / `#23344D` / `#C4A16B`）搭配 **「Dark Network Observatory」** 深蓝研究图表面板（`#101827`），严守 **商业精选与客观资料快照物理分栏**、**实际付款与折算月价分列**、**未知字段保留 `null` 不补零** 三项铁律。

| 原创工程代号 | 模块定位 | 核心路由 |
|---|---|---|
| **B-Ranking** | 多维分类排行榜中心（商业精选 / 月付 / 年付 / 一次性 / 大流量 / 每 GB 成本 / 专线 / AI / 流媒体） | `/ranking/` |
| **B-Select** | 15 家固定商业精选推荐 + 光速云旗舰 7 档档案（首页固定 4 档月→年→一次性） | `/ranking/featured/` · `/brands/guangsuyun/` |
| **B-Price** | 231 条原始价格行与 229 组去重套餐数据库、历史停售分离与优惠码核算 | `/prices/` · `/prices/history/` |
| **B-Benchmark** | 24 张只读实测与解锁截图观测台（WebP 预览提速 + 原图 SHA-256 零修改校验） | `/benchmark/` · `/evidence/` |
| **B-Compare** | 2–4 品牌横向参数并排比较、预算计算、一次性寿命估算与兼容矩阵 | `/compare/` · `/tools/` |
| **B-Edition** | 榜单公开纳入/排除准则、同值并列规则与历史版本变更可追溯日志 | `/ranking/methodology/` · `/ranking/history/` |
| **B-Review** | 34 家机场品牌独立深度评测（含光速云 S 级万字深评与商业精选定制研判） | `/brands/` |
| **B-Knowledge** | 28 款代理客户端 + 6 大 OS 分册（Win/Mac/Android/iOS/Linux/OpenWrt）与协议/故障/避坑 | `/clients/` · `/network/` · `/intel/` |
| **B-Creator** | 中立扩展知识库（45 款通用 AI、40 款 AI 短剧工具、48 项免费资源，0 推广插入） | `/ai/` · `/ai/short-drama/` · `/resources/` |

---

## 实核数据与页面规模

| 工程 / 数据维度 | 实际核实规模 | 质量与边界指标 |
|---|---|---|
| **静态页面与 Sitemap** | **95 份 HTML**（`sitemap.xml` 收录 **93 URL**） | 93 个规范公开可索引页 100% 一一对应，`/search/` 与 `404.html` 合法 `noindex` |
| **机场品牌数据库** | **34 家**（15 家商业精选 + 19 家普通收录） | 保留全部原始推广入口、参数与 `rel="nofollow sponsored noopener"` 披露 |
| **套餐与客观榜快照** | **231 条原始行 / 229 组去重** · **5 维客观快照** | 月付 74 / 年付 21 / 一次性 29 / 大流量 74 / 单位成本 74；含 4 家缺表品牌排除记录 |
| **只读实测与 WebP 优化** | **24 张原图（38.74 MB）+ 24 张 WebP（3.14 MB）** | 网格负载降低 **91.9%**；全部原图 SHA-256 校验零改动并支持灯箱直看无损原图 |
| **扩展实体与知识库** | **28 客户端 / 45 AI / 40 短剧 / 48 免费资源** | 短剧库 16 项实体跨库复用；严格分离 即梦/Seedance、Flow/Veo、剪映/CapCut |
| **GEO/AEO 事实与检索** | **374 条事实 / 687 条实提取问答 / 2,748 候选词** | Pagefind `zh-cn` 精准隔离正文索引 **93 页 / 36,225 词**，支持分类分面与 12 条分页 |
| **构建分包与实验室指标** | 公共入口 `app.js` **81 KB** / 最大分包 **269.5 KB** | `vitepress build` **0 警告**；实验室首页采样 `LCP: 105ms`、`CLS: 0` |
| **SEO / GEO / AEO 门禁** | V6.0 Gate A–D 全 **PASS** · V2.0 **97.7 / 100** | 95 页 `P0/P1/P2/P3 = 0`、0 死链、0 孤立页、0 标题跳级、5 套 PNG OG 图就位 |

---

## 目录结构

```text
.
├── PROJECT_IDENTITY.json        # 项目唯一域名、中文品牌、主推及固定商业顺位基准
├── .node-version                # Cloudflare Pages 自动识别 Node 22
├── data/                        # 统一 JSON 数据底座与轻量 site-counts.json (422 B)
├── docs/
│   ├── .vitepress/              # VitePress 配置（中文面包屑、纯文本 FAQPage、手动拆包）与原创 Vue 主题
│   ├── public/brand/            # 原创 SVG Logo、Favicon 与 5 张 1200×630 PNG OG 封面图
│   ├── public/evidence/         # 24 张只读历史实测原图（严禁改动）
│   ├── public/evidence-thumbs/  # 24 张 ≤720px WebP 轻量化网格预览图
│   ├── public/_headers          # Cloudflare Pages 安全与缓存头（无 X-Robots-Tag: noindex）
│   ├── ranking/ brands/ prices/ benchmark/ evidence/ compare/ tools/
│   ├── clients/                 # 28 款客户端总库 + 6 大操作系统分册（Win/Mac/Android/iOS/Linux/OpenWrt）
│   └── network/ guides/ scenarios/ diagnostics/ intel/ ai/ resources/
├── deployment/apache/           # Apache 静态部署配置（.htaccess & jichangb.homes.conf）
└── scripts/                     # 媒体生成、构建后处理、数据单元测试、SEO 审计、十视口浏览器验收与 V6.0 门禁
```

---

## 本地开发与自动化验收

要求：`Node.js >= 20`（推荐 Node 22）。

```bash
npm install
npm run dev              # 启动本地热更新开发服务器
npm run build            # 静态构建 + 生成 sitemap.xml/rss.xml/robots.txt/_headers + Pagefind 中文索引
npm run preview          # 启动本地静态产物预览（默认端口 4173）
npm run verify           # 执行数据/计算测试 + 95 页 SEO/HTML 审计 + 10 视口 Chrome 浏览器与 Pagefind 验证
npm run audit:prelaunch  # 执行 V6.0 四维上线前验收门（含 Google/Bing/百度/神马 UA 本地模拟）
npm run indexnow         # 安全预览 IndexNow 增量提交清单（默认 --dry-run，支持 --since=YYYY-MM-DD）
```

---

## 部署与公网索引开启说明

仓库当前默认以 **`indexable: true`**（由 `process.env.INDEXABLE !== 'false'` 动态控制）为生产构建状态：`docs/public/robots.txt` 与构建产物直接输出 `User-agent: *`、`Allow: /` 与 `Sitemap: https://jichangb.homes/sitemap.xml`，93 个规范公开页输出 `index, follow`。如临时部署私密测试预览分支，只需在构建环境变量注入 `INDEXABLE=false`。

### 方式一：Cloudflare Pages（零配置托管）
1. 在 Cloudflare Pages 关联 GitHub 仓库：`aiaiai98698-sudo/jichangb.homes`（`main` 分支）。
2. 构建配置填写：
   - **构建命令**：`npm run build`
   - **构建输出目录**：`docs/.vitepress/dist`
   - **Node 版本**：仓库 `.node-version` (`22`) 与 `package.json` `engines` 会自动匹配，无需额外配置。
3. 绑定自定义域名 `jichangb.homes`（可按需配置 `www.jichangb.homes` 301 重定向至主域）。`docs/public/_headers` 会自动随静态产物生效。

### 方式二：Apache（独立主机静态部署）
1. 执行 `npm run build` 后，将 `docs/.vitepress/dist/` 下全部静态文件上传至服务器 `DocumentRoot`。
2. 启用 [deployment/apache/.htaccess](deployment/apache/.htaccess) 与参考虚拟主机模板 [deployment/apache/jichangb.homes.conf](deployment/apache/jichangb.homes.conf)（已内含 HTTPS/裸域 301 跳转、`cleanUrls`、真实 `ErrorDocument 404 /404.html` 及 WebP 长期缓存规则）。

### 站长平台与 IndexNow 上线接入（可选）
- 平台验证环境变量钩子已内置（未配置时不生成任何占位标签）：`SITE_VERIFY_GOOGLE`、`SITE_VERIFY_BING`、`SITE_VERIFY_BAIDU`、`SITE_VERIFY_SHENMA`。
- 推送大体积媒体仓库请使用缓冲 HTTPS 参数：
  ```bash
  git -c http.postBuffer=524288000 -c http.version=HTTP/1.1 push -u origin main
  ```
