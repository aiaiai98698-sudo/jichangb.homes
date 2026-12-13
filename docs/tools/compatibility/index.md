---
title: "全平台代理客户端兼容性查询矩阵（28 款客户端 × 6 大系统）｜机场榜"
description: "支持按 Windows、macOS、Android、iOS/iPadOS、Linux、OpenWrt 筛选 28 款代理客户端，直达官方开源仓库与商店正版入口，严格区分软件能力与机场订阅兼容。"
pageType: WebApplication
dataBadge: "交互工具 · 28 款客户端"
datePublished: 2026-12-13
dateModified: 2026-12-13
faq:
  - q: "为什么这个矩阵不直接列出「某某客户端支持全部 34 家机场」？"
    a: "因为客户端兼容取决于两件事：软件本身的内核协议支持，以及机场服务端是否开放标准第三方订阅导出。只因客户端支持 VLESS，绝不能自动推定某家强绑定自研端的小众机场就能导入。"
  - q: "Windows 电脑上选 Clash Verge Rev、v2rayN 还是 FlClash 比较好？"
    a: "三者均支持 Windows。习惯规则分流和现代界面可选 Clash Verge Rev（Mihomo 内核）；习惯轻量手动切核心或测试多节点可用 v2rayN（支持 Xray/sing-box）；需要跨手机电脑同操作体验可关注 FlClash 或 Hiddify。"
  - q: "安卓手机怎么避开搜索出来的假冒或带广告的代理软件？"
    a: "务必从本矩阵提供的官方 GitHub 仓库或 Google Play 官方发布页面下载（如 2dust/v2rayNG、MetaCubeX/ClashMetaForAndroid），并在下载前核对仓库发布者名称与包签名。"
  - q: "苹果手机端 Shadowrocket、Stash、Quantumult X 和 Surge 5 怎么选？"
    a: "Shadowrocket 门槛相对轻量且广泛兼容各类机场导出格式；Stash 擅长直接兼容 Clash YAML 配置逻辑；Quantumult X 与 Surge 5 拥有极强的重写脚本与网络调试能力但价格与上手复杂度也更高。"
  - q: "OpenWrt 软路由的四个客户端（OpenClash / PassWall2 / Nikki / HomeProxy）区别在哪？"
    a: "OpenClash 围绕 Clash/Mihomo 生态、界面直观但对老旧路由闪存与内存有一定要求；Nikki 同样面向 Mihomo 且原生更契合新一代 firewall4；PassWall2 与 HomeProxy 分别侧重 Xray 与 sing-box 生态。"
---

# 全平台代理客户端兼容性查询矩阵（28 款档案）

**核心界定（Answer-First）：** 本矩阵完整收载客户端知识库 V2.0 的 **28 份客户端实体**，覆盖桌面端、移动端与路由器六大系统。请牢记两条边界：**第一，客户端开源仓库不内置任何代理节点；第二，客户端支持某协议不代表每家机场套餐都开放该客户端所需的订阅导出权限。**

<CompatibilityMatrix />

## 一、六大系统快速选型与官方安全校验清单

| 系统平台 | 本矩阵收录重点软件 | 下载校验核心注意事项 |
|---|---|---|
| **Windows** | Clash Verge Rev、v2rayN、FlClash、Clash Nyanpasu、Hiddify、Karing、Clash Mi、Clash Party | 区分 x64 与 ARM64 处理器；勿把已归档停更的旧 Clash for Windows 当作 Clash Verge Rev |
| **macOS** | Clash Verge Rev、v2rayN、FlClash、Surge Mac、sing-box for macOS 等 | 区分 Apple Silicon (arm64) 与 Intel (x86_64) DMG 安装包 |
| **Android** | v2rayNG、FlClash、Clash Meta for Android、NekoBox、sing-box、Hiddify、Karing | 核对官方 GitHub Release 或正规商店包名，拒绝陌生网盘 APK |
| **iOS / iPadOS** | Shadowrocket、Stash、Quantumult X、Surge 5、sing-box、Streisand、Potatso、OneClick | 严格通过本人合规区 App Store 购买或下载，拒绝共享账号或企业签名破解版 |
| **Linux** | v2rayA、sing-box for Desktop、Clash Verge Rev、v2rayN | 核对发行版打包格式（AppImage / DEB / RPM）及服务后台运行权限 |
| **OpenWrt** | OpenClash、PassWall2、Nikki、HomeProxy | 安装前核实剩余闪存、CPU 架构及 firewall4 依赖并导出备份 |

深入阅读教程：[Clash Verge Rev 深度指南](/clients/clash-verge-rev/) · [Shadowrocket iOS 指南](/clients/shadowrocket/) · [全客户端知识大全](/clients/)

<!-- CMP_PROTO -->

## 二、四大底层代理内核（Mihomo / Xray / sing-box / Surge）与客户端对应关系

很多新手看到客户端列表里几十个名字会觉得头晕，其实它们大多围绕着三大开源核心（外加商业专属核心）构建图形界面：

1. **Mihomo（原 Clash Meta）系**：Clash Verge Rev、FlClash、Clash Nyanpasu、Clash Mi、Clash Party、Clash Meta for Android、OpenClash、Nikki。生态特点是支持成熟的 Clash YAML 规则集（Rule Providers）与丰富的策略组（url-test / fallback）。
2. **Xray / V2Ray 系**：v2rayN、v2rayNG、v2rayA、PassWall2。生态特点是轻量直接、对 VLESS Reality 与底层传输参数控制精细，适合单节点调试与多核切换。
3. **sing-box 系**：Hiddify、Karing、NekoBox for Android、sing-box 官方全平台客户端、HomeProxy。作为新一代全能跨平台统一内核，原生支持 Hysteria 2、VLESS、Trojan、TUIC 等前沿协议与现代 JSON 分流规则。
4. **iOS 商业独立核系**：Shadowrocket、Stash（兼容 Clash 规则）、Quantumult X、Surge 5 / Surge Mac。各自拥有独立维护的高性能网络引擎与 iOS Network Extension 深度优化。


<!-- CMP_EXTRA -->

## 三、28 款主流代理客户端核心档案与官方源快速索引表

下表补充呈现全部 28 款收录软件的名称、支持平台及官方项目或商店定位（安装前请先确认您当前设备的架构与系统最低要求）：

| 客户端名称 | 适用系统平台 | 核心技术焦点与说明 | 官方入口地址 |
|---|---|---|---|
| Clash Verge Rev | Windows、macOS、Linux | Mihomo、Clash YAML、系统代理与TUN | [前往官方项目/商店](https://github.com/clash-verge-rev/clash-verge-rev) |
| v2rayN | Windows、macOS、Linux | 多核心、节点管理与配置格式 | [前往官方项目/商店](https://github.com/2dust/v2rayN) |
| FlClash | Windows、Android、macOS、Linux | 跨平台规则管理与Clash配置 | [前往官方项目/商店](https://github.com/concord-net/FlClash) |
| Clash Nyanpasu | Windows、macOS、Linux | 桌面配置增强、内核与迁移 | [前往官方项目/商店](https://github.com/LibNyanpasu/clash-nyanpasu) |
| Hiddify、Hiddify App | Windows、Android、iOS/iPadOS、macOS、Linux | 跨平台多协议及配置导入 | [前往官方项目/商店](https://github.com/hiddify/hiddify-app) |
| Karing | Windows、Android、iOS/iPadOS、macOS、Linux | 多订阅、路由规则与sing-box生态 | [前往官方项目/商店](https://github.com/KaringX/karing) |
| Clash Mi | Windows、Android、iOS/iPadOS、macOS、Linux | 跨平台Mihomo与YAML配置 | [前往官方项目/商店](https://github.com/KaringX/clashmi) |
| Mihomo Party、Clash Party | Windows（原资料）；macOS、Linux安装包需按发行版核对 | 项目更名、配置迁移及覆写 | [前往官方项目/商店](https://github.com/mihomo-party-org/clash-party) |
| v2rayNG | Android | Android节点管理、Xray与v2fly | [前往官方项目/商店](https://github.com/2dust/v2rayNG) |
| Clash Meta for Android、CMFA | Android | Android规则配置、VPN权限及订阅 | [前往官方项目/商店](https://github.com/MetaCubeX/ClashMetaForAndroid) |
| NekoBox for Android、NekoBox | Android | 历史客户端、维护归档及迁移 | [前往官方项目/商店](https://github.com/MatsuriDayo/NekoBoxForAndroid) |
| SFA、sing-box for Android | Android | 官方图形客户端与原生配置 | [前往官方项目/商店](https://sing-box.sagernet.org/clients/) |
| Shadowrocket、小火箭 | iOS/iPadOS（原资料）；其他Apple设备以商店为准 | Apple设备规则代理、订阅及购买条件 | [前往官方项目/商店](https://apps.apple.com/us/app/shadowrocket/id932747118) |
| Stash | iOS/iPadOS（原资料）；Apple TV等以商店为准 | Clash风格规则、策略组与覆写 | [前往官方项目/商店](https://apps.apple.com/us/app/stash-rule-based-proxy/id1596063349) |
| Quantumult X、圈X、圈 X | iOS/iPadOS（原资料）；其他Apple设备以商店为准 | 规则、请求重写、脚本与DNS | [前往官方项目/商店](https://apps.apple.com/us/app/quantumult-x/id1443988620) |
| Surge 5、Surge iOS | iOS/iPadOS | 移动端网络诊断、规则与授权 | [前往官方项目/商店](https://apps.apple.com/us/app/surge-5/id1442620678) |
| SFI、sing-box（SFI） | iOS/iPadOS | Apple官方客户端、配置及分发状态 | [前往官方项目/商店](https://sing-box.sagernet.org/clients/apple/) |
| Streisand | iOS/iPadOS | 多协议节点及Apple端版本条件 | [前往官方项目/商店](https://apps.apple.com/us/app/streisand/id6450534064) |
| Potatso | iOS/iPadOS（原资料） | 协议兼容、产品变化及软件付费 | [前往官方项目/商店](https://apps.apple.com/us/app/potatso/id1239860606) |
| OneClick | iOS/iPadOS（原资料）；其他Apple设备以商店为准 | 轻量客户端与软件身份辨别 | [前往官方项目/商店](https://apps.apple.com/us/app/oneclick-safe-easy-fast/id1545555197) |
| Surge Mac | macOS | 桌面网络调试、授权及版本迁移 | [前往官方项目/商店](https://nssurge.com/support/mac/release-notes/) |
| SFM、sing-box for macOS | macOS | Apple原生配置与独立安装包 | [前往官方项目/商店](https://sing-box.sagernet.org/clients/apple/) |
| v2rayA | Linux、部分路由与网关（原资料）；项目亦列Windows、macOS | Web管理、Linux主机及透明代理 | [前往官方项目/商店](https://github.com/v2rayA/v2rayA) |
| sing-box for Desktop、SFW、SFL（名称按发行版核实） | Linux（原资料）；官方目录另列Windows | 官方桌面客户端与核心程序区分 | [前往官方项目/商店](https://sing-box.sagernet.org/clients/) |
| OpenClash | OpenWrt | 路由器规则代理与依赖核查 | [前往官方项目/商店](https://github.com/vernesong/OpenClash) |
| PassWall2、luci-app-passwall2 | OpenWrt | LuCI、多核心及访问控制 | [前往官方项目/商店](https://github.com/Openwrt-Passwall/openwrt-passwall2) |
| Nikki、luci-app-nikki | OpenWrt | Mihomo透明代理与固件前置条件 | [前往官方项目/商店](https://github.com/nikkinikki-org/OpenWrt-nikki) |
| HomeProxy | OpenWrt/ImmortalWrt环境（具体固件需核实） | sing-box路由代理、固件与架构 | [前往官方项目/商店](https://github.com/immortalwrt/homeproxy) |


## 常见问题深度解答（FAQ）

### 为什么这个矩阵不直接列出「某某客户端支持全部 34 家机场」？
因为客户端兼容取决于两件事：软件本身的内核协议支持，以及机场服务端是否开放标准第三方订阅导出。只因客户端支持 VLESS，绝不能自动推定某家强绑定自研端的小众机场就能导入。

### Windows 电脑上选 Clash Verge Rev、v2rayN 还是 FlClash 比较好？
三者均支持 Windows。习惯规则分流和现代界面可选 Clash Verge Rev（Mihomo 内核）；习惯轻量手动切核心或测试多节点可用 v2rayN（支持 Xray/sing-box）；需要跨手机电脑同操作体验可关注 FlClash 或 Hiddify。

### 安卓手机怎么避开搜索出来的假冒或带广告的代理软件？
务必从本矩阵提供的官方 GitHub 仓库或 Google Play 官方发布页面下载（如 2dust/v2rayNG、MetaCubeX/ClashMetaForAndroid），并在下载前核对仓库发布者名称与包签名。

### 苹果手机端 Shadowrocket、Stash、Quantumult X 和 Surge 5 怎么选？
Shadowrocket 门槛相对轻量且广泛兼容各类机场导出格式；Stash 擅长直接兼容 Clash YAML 配置逻辑；Quantumult X 与 Surge 5 拥有极强的重写脚本与网络调试能力但价格与上手复杂度也更高。

### OpenWrt 软路由的四个客户端（OpenClash / PassWall2 / Nikki / HomeProxy）区别在哪？
OpenClash 围绕 Clash/Mihomo 生态、界面直观但对老旧路由闪存与内存有一定要求；Nikki 同样面向 Mihomo 且原生更契合新一代 firewall4；PassWall2 与 HomeProxy 分别侧重 Xray 与 sing-box 生态。
