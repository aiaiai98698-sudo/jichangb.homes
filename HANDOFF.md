# HANDOFF｜机场榜（jichangb.homes）交付、部署与上线前核验清单

## 1. 当前工程与仓库同步状态
- 全部本地开发、性能优化（`app.js` 81 KB、24 张 WebP 缩略图、5 套 PNG OG 图、Pagefind `data-pagefind-body` 隔离与分页）、6 大操作系统客户端分册、商业精选定制深评、静态构建配置以及 V2.0/V6.0 自动化验收门禁已全部完成。
- 仓库默认已启用公网生产索引（`indexable: true`，`docs/public/robots.txt` 输出 `Allow: /` + `Sitemap: https://jichangb.homes/sitemap.xml`，`docs/public/_headers` 不包含 `X-Robots-Tag: noindex`）；测试隔离分支可通过构建环境变量 `INDEXABLE=false` 一键切换。
- GitHub 目标仓库：`https://github.com/aiaiai98698-sudo/jichangb.homes`（`reports/` 与 `tmp/` 保持本地留存，不纳入公开源码仓库）。

## 2. 上线运营前仍需人工复核的外部事项
1. **34 家商业推广入口在线归属与可达性**：所有原始链接已按文档原样保留在 `data/affiliate-links.json`，当前标记为「待在线核验」。
2. **231 条价格快照的实时在售状态与折扣**：当前页面均标注「资料记录（在售待核验）」或「历史价格资料」，建议上线运营后逐品牌人工确认官网最新定价。
3. **2026-08-11 测速截图批次完整性**：特别是「可信云」截图底栏完整年月日尚待原始记录核对，微风与无忧链接 3 张补充截图待补充完整测试参数。
4. **站长工具验证与 IndexNow 增量提交**：完成域名 DNS 与 HTTPS 绑定后，可在构建环境变量按需注入 `SITE_VERIFY_GOOGLE` / `SITE_VERIFY_BING` / `SITE_VERIFY_BAIDU` 验证所有权，提交 `https://jichangb.homes/sitemap.xml`；如需启用 IndexNow，投放公钥文件至 `docs/public/${INDEXNOW_KEY}.txt` 后运行 `INDEXNOW_KEY=... node scripts/indexnow.mjs --since=2026-12-13 --live`。

## 3. 本地运行与双轨部署说明
- 本地预览与完整验证：`npm run build && npm run verify && npm run audit:prelaunch`（本地预览 `npm run preview` 端口 `4173`）。
- **Cloudflare Pages 部署**：关联 `aiaiai98698-sudo/jichangb.homes`，构建命令 `npm run build`、输出目录 `docs/.vitepress/dist`，`.node-version` (`22`) 与 `_headers` 已就绪。
- **Apache 部署**：上传 `npm run build` 生成的 `docs/.vitepress/dist/` 至服务器根目录并启用 `deployment/apache/.htaccess`。
