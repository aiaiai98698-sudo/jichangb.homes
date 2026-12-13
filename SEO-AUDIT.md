# SEO-AUDIT｜机场榜技术 SEO / GEO / AEO 全站审计报告

- **审计对象**：`docs/.vitepress/dist/`（**95 个**构建 HTML 页面，**93 条** `sitemap.xml` 收录 URL；含 19 个 S 级专题 + 22 个 A 级专题 + 6 个操作系统客户端专题 + 15 个深评商业精选品牌 + 19 个普通收录品牌）
- **索引策略**：默认生产开启 `indexable: true`（由 `process.env.INDEXABLE !== 'false'` 控制，支持随时切 `INDEXABLE=false`）
- **Pagefind 索引规模**：`zh-cn` 中文索引已启用 `data-pagefind-body` 精准正文隔离与 `category` 分面过滤，收录 **93 页 / 36,225 词**（`404.html` 与 `/search/` 已排除）
- **脚本依据**：`scripts/audit-seo.mjs` 及 V2.0 全站防呆回归审计（非公开 `reports/Preventive_SEO_Audit_Report.md`，27 项检查中 **22 PASS / 1 WARN / 0 FAIL / 3 BLOCKED / 1 NOT_RUN**，已评估覆盖率 86.1% 下暂定得分 **97.7 / 100**）

## 1. 审计结果总览
| 风险等级 | 检出数量 | 状态 |
|---|---:|---|
| P0（发布阻塞） | 0 | PASS |
| P1（高影响 / 外部上线前阻塞） | 本地 0 / 外部 2 (`BLOCKED`) | PASS（本地）/ BLOCKED（外部核验） |
| P2（优化项） | `audit:seo` 为 0；V2.0 原 7 项中 **6 项已 `FIXED_VERIFIED`**，余 1 项残余观察 | PASS |
| P3（长期建议） | 0 | PASS |

## 2. 核心规则核查明细
| 检查项 | 实测结果 | 状态 |
|---|---|---|
| 项目身份一致性（`jichangb.homes` / `机场榜` / 无英文自造品牌） | 全部页面匹配 | PASS |
| `robots.txt`、`_headers` 与 `.htaccess`（含 `image/webp` 缓存） | 正常输出 `Allow: /` 与 Sitemap | PASS |
| `sitemap.xml` 与 HTML 网站地图对账（93 条 URL 100% 匹配，含 `/brands/`） | 0 遗漏、0 差集 | PASS |
| `<meta name="robots">`（93 页 `index, follow`；`404.html` 与 `/search/` `noindex, nofollow`） | 95 页全检通过 | PASS |
| `og:image` 位图 PNG 与中文 `BreadcrumbList`（65 处已全部本地化） | 93 个非 404 页全检通过 | PASS |
| 唯一 `<h1>`、0 重复 `<h2>`、0 标题跳级 | 95 页大纲连续无跳级 | PASS |
| 0 未解析 `**` 字符、0 裸 URL 贴中文标点、0 失效 `#hash` | 0 处残留（已修复 `/intel/` 锚点） | PASS |
| 0 `/Users/` 本机绝对路径、0 `T00:00:00.000Z`、0 未汉化英文状态枚举 | 全仓与全部 HTML 为 0 | PASS |
| `FAQPage` JSON-LD 纯文本清洗与可见 `<h3>` 逐字一致性 | 95 页 0 错位、0 原始 Markdown 括号 | PASS |
| 显式 `width` / `height` 属性与 `AggregateRating` 零虚构 | 全检通过 | PASS |
| 站内链接完整性与 0 孤立页 | 0 死链、0 孤立页（含 `/evidence/`） | PASS |

## 3. 跨站原创性检查说明（限制说明）
- 当前本地运行环境无权访问外部站点或第三方对比站点的在线目录，因此未运行跨站自动查重比对（状态：`NOT_RUN`，原因：无外部对比目标访问权限）。机场榜独立维护 `SITE-DNA.md`、原创主题布局、B-Ranking/B-Edition 方法论、6 大操作系统客户端指南及 15 家商业精选深度评测。
