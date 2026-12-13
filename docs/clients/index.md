---
title: "全平台代理客户端大全与安装兼容白皮书（28 款软件 × 6 大系统）｜机场榜"
description: "完整导入 28 款代理客户端官方档案（Clash Verge Rev、v2rayN、FlClash、Hiddify、Karing、Shadowrocket、Stash、OpenClash 等），涵盖六大系统安全校验、内核对比与兼容矩阵。"
pageType: CollectionPage
dataBadge: "28 款客户端大全"
datePublished: 2026-12-13
dateModified: 2026-12-13
faq:
  - q: "代理客户端、代理内核和机场订阅之间是什么关系？"
    a: "三者是完全独立的层：内核（Mihomo、Xray、sing-box）负责加解密和网络路由；客户端（Clash Verge Rev、v2rayN、Shadowrocket 等）是内核的图形外壳；机场订阅则是服务商提供的服务器节点列表。买机场不送付费客户端，装好客户端也不自带任何可用节点。"
  - q: "为什么不能从搜索引擎广告或陌生网盘下载代理软件安装包？"
    a: "因为网络代理软件会接管您的系统全部网络流量与 HTTPS 请求，第三方篡改打包的盗版或木马安装器极易窃取您的订阅地址、Cookie 或数字资产。必须通过官方 GitHub Release 或正规应用商店安装。"
  - q: "Windows 电脑还能继续用老牌的 Clash for Windows 吗？"
    a: "不建议。原 Clash for Windows 项目早已停止维护并归档。新装用户应选择仍在持续维护更新的 Clash Verge Rev（基于 Mihomo 内核）、FlClash、Clash Nyanpasu 或 v2rayN。"
  - q: "iOS 设备上没有外区 Apple ID，可以网上借一个免费共享账号下载小火箭吗？"
    a: "严禁且极具风险。使用陌生人提供的共享 Apple ID 登录 iCloud 或商店存在被远程锁机勒索或隐私泄露隐患，请务必使用个人合法合规账号购买正版工具。"
  - q: "跨平台工具 Hiddify 和 Karing 适合哪类用户？"
    a: "它们均基于新一代 sing-box 核心设计，同时支持 Windows、macOS、Linux、Android 与 iOS五大平台（具体各端商店状态需以官方说明为准），适合希望在手机和电脑保持高度一致界面体验的跨端用户。"
  - q: "OpenWrt 软路由装客户端前为什么强调要看闪存和 firewall4？"
    a: "许多家用路由器闪存仅 16MB–32MB，装不下完整的 Mihomo 或 sing-box 二进制核心；而新版 OpenWrt 22.03+ 全面切换至 nftables（firewall4），若强行装老版基于 iptables 的插件脚本会直接导致路由器断网失联。"
  - q: "客户端显示支持 VLESS 或 Trojan，为什么导入某机场订阅时报错格式不支持？"
    a: "因为机场后端可能只输出特定加密格式（如只支持专属客户端，或只提供 Base64 节点 URI 而未提供 Clash YAML）。购买机场前必须通过品牌评测页确认它支持您手上软件对应的订阅类型。"
  - q: "如何确认安卓手机上下载的 v2rayNG 或 FlClash 是原版？"
    a: "只从本文索引的 GitHub 官方仓库 Release 页面下载 APK，并核对自己的手机 CPU 架构（当前绝大多数安卓机为 arm64-v8a）与仓库公布的校验信息。"
---

# 全平台代理客户端大全与安全安装兼容白皮书（28 款档案）

**核心定位（Answer-First）：** 代理客户端软件本身是本地网络连接与规则调度工具，与机场节点订阅服务是两套独立实体。本知识库完整收载客户端知识库 V2.0 的 **28 份独立软件档案**，覆盖 **Windows、macOS、Android、iOS/iPadOS、Linux 与 OpenWrt** 六大系统。本站仅引导至合法官方仓库与正规应用商店，**严禁提供破解版、盗版安装包或共享商店账号**。

- 重点桌面客户端教程：[Clash Verge Rev 下载与 Mihomo TUN 指南](/clients/clash-verge-rev/)
- 重点苹果客户端教程：[Shadowrocket（小火箭）iOS 正版订阅指南](/clients/shadowrocket/)
- 按操作系统分类分册：[Windows (10 款)](/clients/windows/) · [macOS (11 款)](/clients/macos/) · [Android (8 款)](/clients/android/) · [iOS/iPadOS (11 款)](/clients/ios/) · [Linux (10 款)](/clients/linux/) · [OpenWrt (4 款)](/clients/openwrt/)
- 交互过滤工具：[客户端兼容性快速查询矩阵](/tools/compatibility/)

## 一、六大系统平台覆盖数量与主流客户端分布总览

| 操作系统平台 | 收录兼容款数 | 代表性官方/开源客户端清单 |
|---|---:|---|
| **Windows** | 10 款 | Clash Verge Rev、v2rayN、FlClash、Clash Nyanpasu、Hiddify、Hiddify App、Karing、Clash Mi、Mihomo Party、Clash Party、v2rayA、sing-box for Desktop、SFW、SFL（名称按发行版核实） |
| **macOS** | 11 款 | Clash Verge Rev、v2rayN、FlClash、Clash Nyanpasu、Hiddify、Hiddify App、Karing、Clash Mi、Mihomo Party、Clash Party、Surge Mac、SFM、sing-box for macOS、v2rayA |
| **Android** | 8 款 | FlClash、Hiddify、Hiddify App、Karing、Clash Mi、v2rayNG、Clash Meta for Android、CMFA、NekoBox for Android、NekoBox、SFA、sing-box for Android |
| **iOS/iPadOS** | 11 款 | Hiddify、Hiddify App、Karing、Clash Mi、Shadowrocket、小火箭、Stash、Quantumult X、圈X、圈 X、Surge 5、Surge iOS、SFI、sing-box（SFI）、Streisand、Potatso、OneClick |
| **Linux** | 10 款 | Clash Verge Rev、v2rayN、FlClash、Clash Nyanpasu、Hiddify、Hiddify App、Karing、Clash Mi、Mihomo Party、Clash Party、v2rayA、sing-box for Desktop、SFW、SFL（名称按发行版核实） |
| **OpenWrt** | 4 款 | OpenClash、PassWall2、luci-app-passwall2、Nikki、luci-app-nikki、HomeProxy |

## 二、四大核心代理内核与图形端选型对比

挑选客户端的本质其实是选择背后驱动它的 **网络内核** 与规则习惯：

| 底层核心 / 阵营 | 核心优势与生态特点 | 对应客户端代表 | 更适合的用户类型 |
|---|---|---|---|
| **Mihomo (Clash Meta)** | 社区规则生态最丰富，支持标准 Clash YAML 与 Rule Providers | Clash Verge Rev、FlClash、Clash Nyanpasu、Clash Mi、Clash Party、OpenClash、Nikki | 习惯精细化国内外分流与策略组测速的大多数用户 |
| **Xray-core / V2Ray** | 轻量直接、连接调试透明，支持多核自由切换与参数微调 | v2rayN、v2rayNG、v2rayA、PassWall2 | 偏爱简洁节点列表或自行微调传输协议参数的进阶用户 |
| **sing-box 统一平台** | 新一代高性能全能跨端内核，统一支持 Hysteria 2、VLESS、TUIC | Hiddify、Karing、NekoBox、sing-box 官方系列、HomeProxy | 希望全平台用统一底层架构、追求新传输协议效率的用户 |
| **苹果生态原生商业引擎** | 深度集成 iOS/macOS Network Extension，省电稳定且脚本强 | Shadowrocket、Stash、Quantumult X、Surge 5 / Surge Mac | 对苹果生态后台稳定、iCloud 同步或网络抓包调试有高要求者 |

## 三、六大操作系统安装前防伪与系统架构核对指南

### 1. Windows（x64 vs ARM64）
安装 Clash Verge Rev 或 v2rayN 前，先按下 `Win + Pause` 确认系统是主流 `x86_64 (x64)` 还是高通骁龙 `ARM64`。若使用便携压缩包版（Portable），请解压到非系统保护路径（避免放到 `C:\Program Files` 下导致规则配置无法写入保存），开启 TUN 模式时请确认以管理员或服务模式授权安装虚拟网卡驱动。

### 2. macOS（Apple Silicon M 系列 vs Intel）
M1/M2/M3/M4 系列芯片 Mac 应下载 `arm64` 或 `Universal` 通用 DMG 包，避免用 Rosetta 2 转译运行网络底层核心导致额外功耗。首次开启系统代理或 TUN（Enhanced Mode）时，macOS 会弹出系统扩展与本地网络权限确认窗，须在系统设置中手动放行。

### 3. Android（ABI 架构与后台保活）
现代安卓手机绝大多数适配 `arm64-v8a` APK。安装官方原版 v2rayNG 或 FlClash 后，务必在系统电池优化设置中将其设为「允许后台高耗电 / 不受限制」并锁定近期任务卡片，否则切屏几分钟后 VPN 通道就会被系统杀后台导致断网。

### 4. iOS / iPadOS（合法商店与订阅导入）
苹果端软件（Shadowrocket、Stash、Quantumult X、Surge 5）均通过 App Store 分发。不同区服上架状态与定价以苹果商店实时页面为准；购买后导入机场订阅时优先使用「URL 订阅更新」而非手动复制单条节点，方便后续机场更换域名或节点扩充时一键同步。

### 5. Linux（桌面 GUI vs 网关 WebUI）
Ubuntu/Debian/Arch 桌面端可直接在 GitHub Release 下载 `.deb`、`.rpm` 或 `.AppImage` 运行 Clash Verge Rev 或 sing-box Desktop；如果是无显示器服务器或开发机，使用 `v2rayA` 提供的 Web 控制台浏览器管理更加高效。

### 6. OpenWrt 软路由（硬件瓶颈与防火墙架构）
刷入软路由插件前务必检查三项指标：**路由器剩余 Overlay 可用空间（建议至少 30MB+）**、**CPU 加解密算力**，以及 **是否已从 iptables 迁移到 nftables (firewall4)**。同时不要盲目在终端运行来源不明的一键远程安装脚本。

## 四、28 款全平台代理客户端完整档案检索总表

| 序 | 客户端名称 | 支持平台范围 | 独立研究焦点 | 资料核验与版本事实概要 | 官方合法入口 |
|---:|---|---|---|---|---|
| 01 | **Clash Verge Rev** | Windows、macOS、Linux | Mihomo、Clash YAML、系统代理与TUN | 桌面图形客户端，项目说明支持Windows、macOS与Linux；原资料记录Mihomo、规则及TUN。 | [官方项目/商店](https://github.com/clash-verge-rev/clash-verge-rev) |
| 02 | **v2rayN** | Windows、macOS、Linux | 多核心、节点管理与配置格式 | 项目说明支持Xray、sing-box等核心及三大桌面平台；具体协议按选用核心与版本核对。 | [官方项目/商店](https://github.com/2dust/v2rayN) |
| 03 | **FlClash** | Windows、Android、macOS、Linux | 跨平台规则管理与Clash配置 | 原仓库chen08209/FlClash本次访问跳转至concord-net/FlClash；保留原地址供历史教程识别。项目基于ClashMeta。 | [官方项目/商店](https://github.com/concord-net/FlClash) |
| 04 | **Clash Nyanpasu** | Windows、macOS、Linux | 桌面配置增强、内核与迁移 | 原资料记录桌面配置管理及多内核；各核心与平台的具体发行资产以项目版本为准。 | [官方项目/商店](https://github.com/LibNyanpasu/clash-nyanpasu) |
| 05 | **Hiddify、Hiddify App** | Windows、Android、iOS/iPadOS、macOS、Linux | 跨平台多协议及配置导入 | 项目资料列出sing-box、Xray及多种协议支持；具体功能以平台发行版为准。 | [官方项目/商店](https://github.com/hiddify/hiddify-app) |
| 06 | **Karing** | Windows、Android、iOS/iPadOS、macOS、Linux | 多订阅、路由规则与sing-box生态 | 项目说明支持Clash/sing-box路由规则；原资料将其列为sing-box系跨平台客户端。 | [官方项目/商店](https://github.com/KaringX/karing) |
| 07 | **Clash Mi** | Windows、Android、iOS/iPadOS、macOS、Linux | 跨平台Mihomo与YAML配置 | 项目名称及说明明确覆盖上述五类系统；具体发布包和系统要求以版本为准。 | [官方项目/商店](https://github.com/KaringX/clashmi) |
| 08 | **Mihomo Party、Clash Party** | Windows（原资料）；macOS、Linux安装包需按发行版核对 | 项目更名、配置迁移及覆写 | 本次核验项目已使用Clash Party名称，官方发布页仍可见发布记录。旧名称保留为别名。 | [官方项目/商店](https://github.com/mihomo-party-org/clash-party) |
| 09 | **v2rayNG** | Android | Android节点管理、Xray与v2fly | 项目说明为Android客户端，支持Xray及v2fly核心；不要与桌面v2rayN混同。 | [官方项目/商店](https://github.com/2dust/v2rayNG) |
| 10 | **Clash Meta for Android、CMFA** | Android | Android规则配置、VPN权限及订阅 | 官方仓库说明为Android规则隧道应用；包名com.github.metacubex.clash.meta。 | [官方项目/商店](https://github.com/MetaCubeX/ClashMetaForAndroid) |
| 11 | **NekoBox for Android、NekoBox** | Android | 历史客户端、维护归档及迁移 | 原项目于2026-11-21归档；原资料亦记录其同名Google Play版本被第三方控制的警告。 | [官方项目/商店](https://github.com/MatsuriDayo/NekoBoxForAndroid) |
| 12 | **SFA、sing-box for Android** | Android | 官方图形客户端与原生配置 | 官方客户端目录确认Android入口；配置与协议应按sing-box文档及实际版本核对。 | [官方项目/商店](https://sing-box.sagernet.org/clients/) |
| 13 | **Shadowrocket、小火箭** | iOS/iPadOS（原资料）；其他Apple设备以商店为准 | Apple设备规则代理、订阅及购买条件 | App Store产品页已核对；软件是网络工具，不附送机场服务或节点。 | [官方项目/商店](https://apps.apple.com/us/app/shadowrocket/id932747118) |
| 14 | **Stash** | iOS/iPadOS（原资料）；Apple TV等以商店为准 | Clash风格规则、策略组与覆写 | App Store产品页已核对；具体协议、覆写及平台支持参考对应版本。 | [官方项目/商店](https://apps.apple.com/us/app/stash-rule-based-proxy/id1596063349) |
| 15 | **Quantumult X、圈X、圈 X** | iOS/iPadOS（原资料）；其他Apple设备以商店为准 | 规则、请求重写、脚本与DNS | App Store产品页已核对；原资料记录高级规则、重写、脚本功能。 | [官方项目/商店](https://apps.apple.com/us/app/quantumult-x/id1443988620) |
| 16 | **Surge 5、Surge iOS** | iOS/iPadOS | 移动端网络诊断、规则与授权 | App Store产品页已核对；原资料记录应用内购买，具体授权和功能按地区与版本核对。 | [官方项目/商店](https://apps.apple.com/us/app/surge-5/id1442620678) |
| 17 | **SFI、sing-box（SFI）** | iOS/iPadOS | Apple官方客户端、配置及分发状态 | 官方Apple平台文档确认SFI/SFM/SFT命名体系；App Store名称与分发渠道可能变化，实际入口需从该文档复核。 | [官方项目/商店](https://sing-box.sagernet.org/clients/apple/) |
| 18 | **Streisand** | iOS/iPadOS | 多协议节点及Apple端版本条件 | App Store产品页已核对；原资料列举VLESS、VMess、Trojan及Hysteria等，具体版本支持需确认。 | [官方项目/商店](https://apps.apple.com/us/app/streisand/id6450534064) |
| 19 | **Potatso** | iOS/iPadOS（原资料） | 协议兼容、产品变化及软件付费 | 本次商店资料称其兼容Mihomo(Clash)，并列出月订阅、年订阅或一次性购买；原旧协议描述作为历史资料。 | [官方项目/商店](https://apps.apple.com/us/app/potatso/id1239860606) |
| 20 | **OneClick** | iOS/iPadOS（原资料）；其他Apple设备以商店为准 | 轻量客户端与软件身份辨别 | 商店资料列出Shadowsocks、Trojan、VMess等；原资料还记录订阅链接能力，须按版本核对。 | [官方项目/商店](https://apps.apple.com/us/app/oneclick-safe-easy-fast/id1545555197) |
| 21 | **Surge Mac** | macOS | 桌面网络调试、授权及版本迁移 | 官方网站提供Mac版本发布说明，官方购买FAQ明确Mac版并非Mac App Store分发。 | [官方项目/商店](https://nssurge.com/support/mac/release-notes/) |
| 22 | **SFM、sing-box for macOS** | macOS | Apple原生配置与独立安装包 | 官方Apple平台文档列出SFM，具体安装方式与CPU架构以官方文档和发布资产为准。 | [官方项目/商店](https://sing-box.sagernet.org/clients/apple/) |
| 23 | **v2rayA** | Linux、部分路由与网关（原资料）；项目亦列Windows、macOS | Web管理、Linux主机及透明代理 | 项目说明为Web客户端，涉及Xray系核心及Linux、Windows、macOS；各平台透明代理能力需按文档确认。 | [官方项目/商店](https://github.com/v2rayA/v2rayA) |
| 24 | **sing-box for Desktop、SFW、SFL（名称按发行版核实）** | Linux（原资料）；官方目录另列Windows | 官方桌面客户端与核心程序区分 | 本次官方图形客户端目录已明确列出Windows及Linux的Desktop入口。 | [官方项目/商店](https://sing-box.sagernet.org/clients/) |
| 25 | **OpenClash** | OpenWrt | 路由器规则代理与依赖核查 | 项目说明为OpenWrt的Clash客户端；原资料记录Mihomo/Clash规则代理及透明代理。 | [官方项目/商店](https://github.com/vernesong/OpenClash) |
| 26 | **PassWall2、luci-app-passwall2** | OpenWrt | LuCI、多核心及访问控制 | 项目说明为OpenWrt LuCI代理应用；原资料记录Xray、sing-box及访问控制。 | [官方项目/商店](https://github.com/Openwrt-Passwall/openwrt-passwall2) |
| 27 | **Nikki、luci-app-nikki** | OpenWrt | Mihomo透明代理与固件前置条件 | 本次项目README列出OpenWrt不低于24.10、Linux内核不低于5.13及firewall4。 | [官方项目/商店](https://github.com/nikkinikki-org/OpenWrt-nikki) |
| 28 | **HomeProxy** | OpenWrt/ImmortalWrt环境（具体固件需核实） | sing-box路由代理、固件与架构 | 项目说明定位ImmortalWrt，明确ARM64/AMD64；不能将其描述为适配全部OpenWrt设备。 | [官方项目/商店](https://github.com/immortalwrt/homeproxy) |

## 五、交互筛选与兼容状态自查面板

<CompatibilityMatrix />

## 常见问题深度解答（FAQ）

### 代理客户端、代理内核和机场订阅之间是什么关系？
三者是完全独立的层：内核（Mihomo、Xray、sing-box）负责加解密和网络路由；客户端（Clash Verge Rev、v2rayN、Shadowrocket 等）是内核的图形外壳；机场订阅则是服务商提供的服务器节点列表。买机场不送付费客户端，装好客户端也不自带任何可用节点。

### 为什么不能从搜索引擎广告或陌生网盘下载代理软件安装包？
因为网络代理软件会接管您的系统全部网络流量与 HTTPS 请求，第三方篡改打包的盗版或木马安装器极易窃取您的订阅地址、Cookie 或数字资产。必须通过官方 GitHub Release 或正规应用商店安装。

### Windows 电脑还能继续用老牌的 Clash for Windows 吗？
不建议。原 Clash for Windows 项目早已停止维护并归档。新装用户应选择仍在持续维护更新的 Clash Verge Rev（基于 Mihomo 内核）、FlClash、Clash Nyanpasu 或 v2rayN。

### iOS 设备上没有外区 Apple ID，可以网上借一个免费共享账号下载小火箭吗？
严禁且极具风险。使用陌生人提供的共享 Apple ID 登录 iCloud 或商店存在被远程锁机勒索或隐私泄露隐患，请务必使用个人合法合规账号购买正版工具。

### 跨平台工具 Hiddify 和 Karing 适合哪类用户？
它们均基于新一代 sing-box 核心设计，同时支持 Windows、macOS、Linux、Android 与 iOS五大平台（具体各端商店状态需以官方说明为准），适合希望在手机和电脑保持高度一致界面体验的跨端用户。

### OpenWrt 软路由装客户端前为什么强调要看闪存和 firewall4？
许多家用路由器闪存仅 16MB–32MB，装不下完整的 Mihomo 或 sing-box 二进制核心；而新版 OpenWrt 22.03+ 全面切换至 nftables（firewall4），若强行装老版基于 iptables 的插件脚本会直接导致路由器断网失联。

### 客户端显示支持 VLESS 或 Trojan，为什么导入某机场订阅时报错格式不支持？
因为机场后端可能只输出特定加密格式（如只支持专属客户端，或只提供 Base64 节点 URI 而未提供 Clash YAML）。购买机场前必须通过品牌评测页确认它支持您手上软件对应的订阅类型。

### 如何确认安卓手机上下载的 v2rayNG 或 FlClash 是原版？
只从本文索引的 GitHub 官方仓库 Release 页面下载 APK，并核对自己的手机 CPU 架构（当前绝大多数安卓机为 arm64-v8a）与仓库公布的校验信息。
