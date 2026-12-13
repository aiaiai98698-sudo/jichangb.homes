# KEYWORD-RESEARCH｜SEO/GEO/AEO 关键词与规范 URL 映射说明

## 1. 规划原则
- 全部 2,748 组候选关键词均保留于 `data/knowledge-graph.json`，作为内容聚类与内部锚文本参考，**未执行第三方商业 API 批量查词前，搜索量与难度一律标为未知（`null`），绝不虚构月搜索量或预估点击率**。
- 严格执行「一主意图一规范 URL」，不为近义词或问答批量拆分低价值重复页。

## 2. 核心栏目关键词归属表
| 核心集群 | 规范 URL | 主覆盖搜索意图 |
|---|---|---|
| 机场排行榜总枢 | `/ranking/` | 机场排行、机场排行榜、机场排名依据 |
| 固定商业精选 | `/ranking/featured/` | 机场推荐榜、商业精选机场 |
| 月付价格榜 | `/ranking/monthly/` | 月付机场、低价月付机场价格对比 |
| 年付价格榜 | `/ranking/yearly/` | 年付机场、年付实际付款与折合月价 |
| 一次性不限时榜 | `/ranking/one-time/` | 不限时机场、一次性流量套餐排行 |
| 大流量与单位成本 | `/ranking/traffic/`、`/ranking/traffic-cost/` | 大流量机场、机场每 GB 价格对比 |
| 榜单方法与历史 | `/ranking/methodology/`、`/ranking/history/` | 机场排行榜怎么排、上榜依据、历史榜单 |
| 套餐价格中心 | `/prices/`、`/prices/history/` | 机场套餐价格、历史价格档案 |
| 34 家品牌档案深评 | `/brands/{slug}/` | 品牌评测、套餐价格、优惠码、注册链接、客户端与节点资料 |
| 光速云旗舰评测 | `/brands/guangsuyun/` | 光速云评测、99 元年付、147 元不限时、极速版、AMM 优惠码 |
| 性能证据观测台 | `/benchmark/`、`/evidence/` | 机场测速报告、节点延迟、AI 与流媒体解锁快照 |
| 品牌比较与消费工具 | `/compare/`、`/tools/` | 机场对比、预算计算、流量消耗估算、客户端兼容查询 |
| 客户端中心 | `/clients/` 等 | Clash Verge Rev、Shadowrocket、v2rayN、v2rayNG、sing-box 下载与配置 |
| 网络知识与教程 | `/network/`、`/knowledge/`、`/guides/` | IEPL 与 IPLC 区别、VLESS、Trojan、TUN 模式与分流教程 |
| 故障与风险情报 | `/diagnostics/`、`/intel/` | 节点超时、订阅失败、DNS 异常、跑路预警与虚假测速识别 |
| AI 工具、短剧与免费资源 | `/ai/`、`/ai/short-drama/`、`/resources/` | 通用 AI 工具、AI 短剧制作工作流、短剧成本、免费开源与在线工具 |
