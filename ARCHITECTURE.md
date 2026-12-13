# ARCHITECTURE｜机场榜工程架构说明

## 1. 技术栈
- **静态生成框架**：VitePress 1.6.x + Vue 3 + TypeScript + Markdown
- **全文检索**：Pagefind（静态构建后生成 `zh-CN` 中文分词索引）
- **结构化数据底座**：`data/*.json`（构建时导入 + 页面直读）
- **部署目标**：
  - 首选：`deployment/apache/`（`.htaccess` + `jichangb.homes.conf`）
  - 备用零配置：Cloudflare Pages（`.node-version` = `22`、`package.json` `engines.node >= 20`、`docs/public/_headers`）

## 2. 目录结构
- `PROJECT_IDENTITY.json` — 项目唯一身份校验基准
- `data/` — 统一结构化数据底座（34 品牌、231 原始价格行、5 大客观快照榜、28 客户端、45 AI 工具、40 短剧工具、48 免费资源、24 证据图元数据、事实与问答图谱）
- `docs/.vitepress/` — VitePress 配置、Head/Schema 注入与原创「榜单编辑部」Vue 主题组件
- `docs/public/brand/` — 原创 SVG Logo（横版/方标/深浅色/Favicon/OG 分享图）
- `docs/public/evidence/` — 24 张只读实测/解锁截图（零篡改原图）
- `docs/ranking/`、`docs/prices/`、`docs/brands/`、`docs/benchmark/`、`docs/clients/`、`docs/network/`、`docs/ai/`、`docs/resources/`、`docs/tools/`、`docs/diagnostics/`、`docs/intel/` — 核心栏目与原创深度正文
- `scripts/` — 数据校验、计算器单元测试、SEO/HTML 审计、十视口 Playwright 浏览器验收、构建后处理（Sitemap/RSS/Robots/_headers/Pagefind）与 `--dry-run` IndexNow 工具

## 3. 安全与合规边界
- 仓库内全路径相对化，严禁出现本机绝对路径；
- 生产默认 `indexable: true`（由 `process.env.INDEXABLE !== 'false'` 控制，支持 `INDEXABLE=false` 随时切测试屏蔽）；
- `404.html` 与 `/search/` 永久输出 `noindex, nofollow` 并排除出 `sitemap.xml`；
- 商业推广链接统一带 `target="_blank" rel="nofollow sponsored noopener"` 并邻近显式利益披露。
