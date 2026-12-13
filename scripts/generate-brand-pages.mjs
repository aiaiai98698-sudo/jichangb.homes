#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const brands = JSON.parse(fs.readFileSync('data/brands.json', 'utf-8'));
const plansData = JSON.parse(fs.readFileSync('data/plans.json', 'utf-8'));
const evidenceData = JSON.parse(fs.readFileSync('data/evidence.json', 'utf-8'));

function escapeYaml(str) {
  return String(str || '')
    .replace(/\r?\n/g, ' ')
    .replace(/"/g, '\\"')
    .trim();
}

function formatPeerLinks(text) {
  if (!text) return '可在横向比较台自由选择同类产品。';
  let out = text;
  for (const b of brands) {
    if (out.includes(b.name)) {
      out = out.replaceAll(b.name, `[${b.name}](/brands/${b.brandId}/)`);
    }
  }
  return out;
}

function extractPeerBrands(brand) {
  const peers = [];
  const text = brand.comparePeersText || '';
  for (const b of brands) {
    if (b.brandId !== brand.brandId && text.includes(b.name)) {
      peers.push(b);
    }
  }
  if (!peers.some((p) => p.brandId === 'guangsuyun') && brand.brandId !== 'guangsuyun') {
    const gsy = brands.find((b) => b.brandId === 'guangsuyun');
    if (gsy) peers.push(gsy);
  }
  return peers.slice(0, 3);
}

function summarizeBrandSnapshot(b) {
  const ps = plansData.plans.filter((p) => p.brandId === b.brandId);
  const monthly = ps.filter((p) => p.billingCycle === 'monthly' && p.price !== null).sort((a, c) => a.price - c.price);
  const yearly = ps.filter((p) => p.billingCycle === 'yearly' && p.price !== null).sort((a, c) => a.price - c.price);
  const onetime = ps.filter((p) => p.billingCycle === 'one-time' && p.price !== null).sort((a, c) => a.price - c.price);
  const evCount = evidenceData.items.filter((e) => e.brandId === b.brandId).length;
  return {
    monthlyEntry: monthly[0] ? `¥${monthly[0].price}/月 (${monthly[0].trafficGB}GB)` : '未列完整月付表',
    yearlyEntry: yearly[0] ? `¥${yearly[0].price}/年 (${yearly[0].trafficGB}GB/${yearly[0].trafficCycle === 'yearly' ? '年总' : '月'})` : '未列年付表',
    onetimeEntry: onetime[0] ? `¥${onetime[0].price}/次 (${onetime[0].trafficGB}GB总额)` : '无或未列',
    evLabel: evCount > 0 ? `${evCount} 张历史快照` : b.historicalTextSpeedtest ? '仅历史文字记录' : '暂无测试图',
  };
}

// Bespoke analytical profiles grounded strictly in brands.json / plans.json / evidence.json for #02-#15
const BRAND_BESPOKE_NOTES = {
  twilight: {
    positioningNote: '暮光加速把计费梯次切分成 5 档月付、1 档年付和 3 档不限时一次性包，核心看点在于「¥20 入门月付（120GB）与 ¥109 年付轻量（70GB/月）」之间形成明显的弹性分层，另有面向政企或固定 IP 需求的高价定制月付（¥600/500GB）。',
    pricingInsight: '按 9 档录入数值核算：月付从 20 元到 180 元的单 GB 名义成本由 ¥0.167 递降至 ¥0.120；年付轻量版折合 ¥9.08/月且每 GB 约 ¥0.130，与连续购买 6 个月基础版支出接近；三档不限时包（150GB/400GB/800GB）单价在 ¥1.20–¥1.46/GB，明显更适合低频冷备用而非主力消耗。',
    clientInsight: '档案虽然罗列了 Windows、macOS、iOS、Android 与 Linux 五大桌面与移动系统及多设备在线描述，但原始清单尚未逐一明确第三方 Clash YAML 或 Shadowrocket 通用订阅兼容范围，因此如果打算配合路由器 OpenClash 或桌面端 Clash Verge Rev，下单前必须首先核实面板后台是否放出独立订阅 URL。',
    riskNote: '优惠码 muguang5555 在原资料未附具体折扣百分比与适用周期条件，且「7×24 真人客服」属品牌公开说明、尚未附加在线响应工单实测；2026-10-19 文字测速涵盖亚太与美区 5 地（香港 26ms/509Mbps、美国 160ms/19Mbps），无截图底栏佐证且非晚高峰记录。',
  },
  flycat: {
    positioningNote: '飞猫云在 15 家商业推荐中以「降低工具配置门槛」见长，明确采用专属登录客户端策略，同时配合 ¥84 年付学生版（50GB/月）与 ¥680/1000GB 一次性大包构成双端互补。',
    pricingInsight: '结构化 7 档方案中，月付星耀版 ¥25/150GB 到宇宙版 ¥150/1000GB 单价均稳定在 ¥0.142–¥0.167/GB 区间；学生版 ¥84/年折合 ¥7.00/月（相当于 3.4 个月星耀版的总费用），但原始档案未交代购买学生版是否需要学校邮箱等额外身份验证条件；¥680 一次性 1TB 包合 ¥0.680/GB，适合极长间隔低速留存。',
    clientInsight: '核心差异限制在于「专属客户端下载登录、不默认兼容第三方 Clash 订阅」。对于不愿折腾 YAML 配置文件的新手电脑/手机用户，这类开箱即用体系能跳过导入报错；但如果您正在使用 OpenWrt 软路由（OpenClash/Nikki/HomeProxy）、Linux 终端或已有正版 Shadowrocket/Stash，购买飞猫云之前务必要求客服确认能否拿到通用订阅格式。',
    riskNote: '站内已归档 1 张飞猫云 2026-08-11 08:52 CST 晨间 Shadowsocks 测速快照原图，晨间节点波动与 20:00–23:00 晚高峰并发环境存在客观差异；优惠码 flycat888 实际折扣率与学生版退换规则待下单页面实时确认。',
  },
  breezenet: {
    positioningNote: '微风网络（风系命名体系：乘风、破风、御风、清风、信风、长风）聚焦 IEPL 专线与 VLESS 协议组合，主力月付门槛从 ¥27/200GB 起步，在大流量月包领域给出了较低的名义单价（最低档已低于 ¥0.14/GB）。',
    pricingInsight: '在可核查的 6 档详表中：乘风 ¥27/200GB 合 ¥0.135/GB，破风 ¥57/500GB 降至 ¥0.114/GB，御风 ¥127/1200GB 进一步压低到 ¥0.106/GB；清风年付 ¥137 对应每月 100GB（合 ¥11.42/月）；信风 ¥200/270GB 与长风 ¥370/570GB 为不限时一次性总额包。需要重点提示：旧资料摘要曾提及「7 元/月 50GB」，但与当前 6 档完整详表无法对齐，已依规不把旧数字当作现行价。',
    clientInsight: '微风网络清单明确声明支持 VLESS 与 IEPL 架构，不过原表尚未逐条列举全平台客户端兼容清单。如果计划在 Windows 跑 Clash Verge Rev 或苹果端用 Shadowrocket、Surge、Stash，需提前查验官网是否提供带 VLESS Reality 参数的通用订阅链接。',
    riskNote: '本站证据库收录有 1 张微风网络补充测速历史截图（归类于 supplementary 批次，因原图测试客户端与完整日期参数缺失，仅留存历史快照不作排序用途），叠加 2026-10-19 文字记录参照（香港/新加坡/日本/台湾/美国）；优惠码 flat888 与夜间 AI 值守边界需在官网条款复核。',
  },
  dalaoyun: {
    positioningNote: '大佬云是 2024 年资料起录品牌中较为典型的高性价比定向推广代表，技术标签集中于「IEPL 专线 + VLESS 协议 + 自研与第三方双模式订阅」，原档案主要在摘要区流传「年付折合约 5.6 元/月 60GB」和「季付及以上 7 折」描述。',
    pricingInsight: '严格依据机场榜数据治理规则：大佬云在 V2.2 原始表格中没有逐档拆分的标准价格矩阵，仅在推广摘要给出年付折算与折扣口号，因此 **在 5 张客观资料快照榜中被明确留空并排除出低价排序**。消费者在实际前往官网时，需以官方结算页真正标明的 CNY 总金额计算 `总付款 ÷ (周期月数 × 月度流量)`，确认 5.6 元折合价究竟需一次性预付 12 个月、24 个月还是需叠加优惠码 `dly888`。',
    clientInsight: '档案显示其兼顾自研客户端与第三方订阅导入能力，具体支持 Clash YAML 还是 V2Ray Base64 未一一列出。按 VLESS 传输特性，在桌面端配合支持 Mihomo 或 Xray 内核的现代开源客户端（如 Clash Verge Rev、v2rayN、Hiddify 或苹果端 Shadowrocket）核验时，需注意客户端核心版本不要过旧以免缺损流控参数。',
    riskNote: '由于大佬云既没有完整的多档价格表、也无 2026-08-11/08-19 实测截图与历史文字测速数据，当前全站事实库将其列为「未提供完整价表且尚未实测」状态，务必秉持「先月付或最短周期自验本地宽带兼容性」的原则，避免直接锁入未知长周期折扣。',
  },
  xingdaomeng: {
    positioningNote: '星岛梦自 2020 年资料记载至今，与光速云同属老运营年份梯队，产品线同时涵盖 IEPL 专线、全节点 1 倍流量与不限设备策略，并且以高饱和覆盖 9 档完整套餐（含 ¥680 月付企业定制及三档 100GB–1TB 永久包）。',
    pricingInsight: '对比各档数字可见，星岛梦超量 ¥25/150GB、进阶 ¥50/300GB、闪光 ¥70/500GB 与旗舰 ¥130/1000GB 构成规律的阶梯降本路径（¥0.167 -> ¥0.130/GB）；年付贴心小包 ¥96 对应每月 60GB（合 ¥8.00/月，单 GB 约 ¥0.133）；永久不限时 100G/300G/1TB 分别定价 ¥100、¥300、¥600（1TB 大包把不限时单价下探至 ¥0.600/GB，在同类一次性大包中极具对比价值）。',
    clientInsight: '虽然资料说明支持「不限设备连接」以及覆盖美亚韩东南亚等多区节点，但并未直接列出所有允许导入的第三方客户端软件清单与具体底层加密协议（未统一写明 VLESS 或 Shadowsocks）。下单后建议先核查后台订阅按钮支持 Clash、Shadowrocket 还是仅限特定加密客户端。',
    riskNote: '证据库中存有星岛梦 2026-08-11 01:48 CST 凌晨批次的 Shadowsocks 实测截图，叠加 2026-10-19 非晚高峰文字测速；深夜低并发通道通常测得较好数值，绝不等同晚高峰拥堵期表现；优惠码 nmw888 及全部套餐的不限设备条款是否有并发 IP 防滥用触发线需向客服核对。',
  },
  jilianyun: {
    positioningNote: '极连云录入资料主打 IEPL 专线与入门低门槛体验，档案主要围绕「18 元/月 100GB」以及「覆盖常见 AI 工具使用场景」展开定位，并与同价位的光年梯构成极易对照的参考坐标。',
    pricingInsight: '与大佬云类似，极连云在 V2.2 清单中未提供含月付全部梯次、年付或一次性档的完整表格，仅有单档摘要信息，故而未列入依赖全表比对的客观月付榜。以摘要中 18 元 100GB 计算，该单档折合名义每 GB 成本为 ¥0.180/GB；如果打算配合优惠码 `ji8888` 结算，需在下单页实测输入后看该代码是全周期 88 折还是仅限季/年付起用。',
    clientInsight: '文档写明兼顾自研客户端与第三方客户端导入，但未给出具体底层协议（未声明是 VLESS 还是 Trojan/SS）或系统版本需求。建议多终端用户在购买后首先测试订阅能否直接一键接入日常主力电脑端（如 Windows/macOS 工具）或苹果小火箭。',
    riskNote: '极连云于 2026-08-11 22:46 CST（晚间典型高峰时段后半段）留有 1 张 Shadowsocks 实测截图，为研判历史晚间节点连通性提供了一手快照佐证，不过仅凭单次截图无法覆盖不同运营商与全天波动；设备数上限与多区域流媒体具体解锁情况尚待逐项验证。',
  },
  speedworld: {
    positioningNote: '速界在 V2.2 清单中标注自 2024 年起运营，产品技术重点明确落在 IEPL 专线与 VLESS 传输协议搭配，并在品牌推广方向中重点强调面向 AI 工具与多客户端订阅的兼容性。',
    pricingInsight: '速界原清单暂缺完整的多档价目表格记录，因此机场榜在客观数字榜单里保留空白、不以主观估计填补空白栏。实际访问官网挑选时，可将页面最基础月付档位与飞猫云（¥25/150GB）、星岛梦（¥25/150GB）及可信云同价位周期并列对照，并自行核对优惠码 `sss1111` 能否在首月生效或仅限半年/年付抵扣。',
    clientInsight: '因档案明确记载支持 VLESS 协议且同时支持自研与第三方客户端，理论上与现行更新至 Mihomo / Xray / sing-box 内核的主流桌面和手机端契合度更高；但具体官网是否将 VLESS 参数打包进 Clash YAML 或单独下发 V2Ray URI，依然取决于服务商后台的实际导出格式。',
    riskNote: '截至本次归档日，速界未在 2026-08-11 或 08-19 实测截图批中留下图片档案，亦无逐地域文字测速列表；资料里提及的 AI 可用性会受地区节点 IP 风控及用户自身账号状态共同影响，建议首笔下单选择短周期亲测本地宽带延迟与抖动。',
  },
  invisible: {
    positioningNote: '隐形人是商业精选中路线特征极鲜明的品牌：采用 IPLC 专线并拥有「专属定制客户端（官方不放出通用第三方订阅 URL）」与跨越 9 档的大跨度价格分层（月付 144GB 至 1.6TB 钻石穹顶、年付、三档一次性包）。',
    pricingInsight: '隐形人详表数据极其细密：白银纪元 ¥24/144GB、黄金序列 ¥48/360GB、铂金至臻 ¥105/750GB、钻石穹顶 ¥185/1638.4GB（名义成本下探至 ¥0.113/GB），另有王者定制 ¥680；年付「星耀风暴 365天」¥109 享 80GB/月（折合 ¥9.08/月，性价比密度略高于 70GB/月 的同价竞品）；一次性包则从 ¥229/160GB 延伸至 ¥1199/1024GB。需特别留心历史摘要冲突：旧文曾提「100GB 入门」，与详表「144GB」不完全重合，以详表及官网现价为准。',
    clientInsight: '选型最硬的判断门槛在于「原清单明确指出使用专属客户端、不提供第三方订阅链接」。这对桌面和常见移动端日常登录而言免去一切手动导订阅烦恼，但对于需要 Clash Meta、Shadowrocket、OpenWrt 软路由透明代理，或在服务器 SSH 无头终端挂载代理的用户则构成直接排斥条件。',
    riskNote: '原资料中「隐形人测速表留空」且无历史截图证据，不能把 IPLC 专线名词直接推断为实测速度或低延迟保障；页面同时记录了 `yxr888` 与 `moon80` 两枚折扣代码，两者的有效期与适用周期边界务必在结账页面实测核查。',
  },
  u1s1: {
    positioningNote: 'U1S1（2025 年资料记载）定位直白生动（「普通人真够了包」「你以为用不到包」「瘾大就拉满包」「我全都要包」），聚焦 IPLC 专线、2000Mbps 标称端口与不限设备数量，属于主打常规月付和大流量吞吐的新锐梯队。',
    pricingInsight: '结构化 5 档中：月付四档依次为 ¥20/120GB、¥40/300GB、¥100/700GB、¥180/1500GB（单 GB 名义单价由 ¥0.167 递减至 ¥0.120），另有年付「就是好用包」¥96/60GB 每月（折合 ¥8.00/月）。关键的数据审计提醒：早期介绍材料提过「1000GB 一次性流量包」，但正式详细价表中并无该记录，依机场榜数据治理规则不将其作为在售一次性选项纳入榜单。',
    clientInsight: 'U1S1 虽宣布支持不限设备同时在线，但清单中未写明具体底层传输协议与第三方客户端推荐清单。若需配合 Clash Verge Rev / OpenClash 或手机小火箭接入，购买前需留意官方后台提供的导入协议文档，且注意 2000Mbps 标称速率指的是物理服务器端口能力而非用户实测单线程极限下载。',
    riskNote: 'U1S1 在 2026-08-11 22:33 CST（晚间）留有 1 张 Shadowsocks 实测截图，并在 2026-10-19 附带 5 区域非晚高峰文字记录（香港 26ms/新加坡 43ms 等参考），提供了较好的实证参考密度；优惠码 `akaka` 具体扣减条件及实际退换规则尚待官方页面确认。',
  },
  weitu: {
    positioningNote: '唯兔云主打「IPLC 专线 + Trojan 加密协议 + 全节点 1 倍率 + 不限设备数」，全线录入 10 档完整套餐，在门槛处特别设计了 ¥14.9 节假日限时月付（100GB）与 ¥79.9 限量年付（45GB/月）两枚差异化锚点。',
    pricingInsight: '除两个限时限量款外，常规月付自 ¥19.9/150GB（¥0.133/GB）逐级增至 ¥119.9/1000GB（¥0.120/GB），在 20 元档和 60 元（500GB）档具备明显的名义流量竞争力；常规年付加强专线 ¥120 享每月 75GB（合 ¥10.00/月）；永久不限时三档为 ¥100/100GB、¥160/200GB 与 ¥340/500GB（¥0.68–¥1.00/GB）。务必警惕「14.9 元节假日款与 79.9 元限量年付」并非保证全年 365 天开放购买。',
    clientInsight: 'Trojan 传输协议长期在主流代理内核中兼容率极高——无论是桌面 Clash Verge Rev / v2rayN、安卓 FlClash / v2rayNG，还是苹果 Shadowrocket / Stash 与 OpenWrt 软路由几乎全线原生支持 Trojan，但依然要先核实唯兔云官网是否直接释放通用订阅链接给全套软件。',
    riskNote: '本站档案存有唯兔云 2026-08-11 13:55 CST 午后 Shadowsocks 实测快照图，加上 2026-10-19 非晚高峰文字记录；需分清截图对应协议、时段条件与日常晚高峰的差别；优惠码 `weitu666` 使用范围以官网实测结算页为准。',
  },
  guangnianti: {
    positioningNote: '光年梯从 2025 年档期进入资料库，与第 07 位的极连云在 18 元档形成了极度紧凑的对比关系——极连云摘要为「18 元/月 100GB」，光年梯则是「18 元/月 110GB」，并明确标明采用 IEPL 专线与 VLESS 协议。',
    pricingInsight: '光年梯目前同样缺乏覆盖全季、年及不限时的多档价格表，因此在机场榜中只作文本参考并排除于客观总表排名之外。仅对比摘要数据，18 元 110GB 折合名义每 GB 为 ¥0.164/GB，虽然名义流量多出 10GB，但这仅代表计费账面参数差异，绝不能据此推断其链路质量或晚高峰表现必然优于同价位竞品；优惠码 `gnt6666` 适用门槛亦需自行核查。',
    clientInsight: '资料记载同时拥有自研客户端与第三方订阅导入支持，结合 VLESS 协议定位，只要商家正常放开标准 Clash Meta YAML 或 VLESS URI 订阅链接，便可较平滑地对接当前主流 Windows、macOS、Android 与 iOS 开源或商店工具，但未测试之前不预先对全部小众客户端担保。',
    riskNote: '光年梯已收录 1 张 2026-08-11 14:38 CST 午后批次 Shadowsocks 测速原图，可对照核验过往单次样本节点的吞吐结果；AI 工具与流媒体场景支持均来源于品牌公开宣传声明，用户在使用 Claude/ChatGPT 时仍需结合落地区域与账号本身风控表现理性对待。',
  },
  kuaili: {
    positioningNote: '快狸定位为「内网穿透专线 + VLESS 协议 + 三网优化」，套餐架构围绕常规月付 5 档（¥15/50GB 至 ¥180/1TB）和 1 档年付（¥120/年 30GB）布局，品牌特色重点强调 4K 视频、晚高峰体验与差异化的客户端授权边界。',
    pricingInsight: '按录入 6 档统计：月付门槛低至 ¥15/50GB（合 ¥0.30/GB），¥35/250GB 档将单 GB 压低至 ¥0.140/GB（为该品牌月付单位成本最低档），¥95/500GB 与 ¥180/1024GB 分别对应 ¥0.190/GB 与 ¥0.176/GB。重要核对提醒：年付 ¥120 档配额是 30GB（按表格统一折算规则若计每月 30GB 合 ¥0.333/GB，若按部分用户理解的年总包口径则单价截然不同，结账前务必看清页面周期定义），且 `kl888` 八折、`kuaili101` 三年六折门槛极高。',
    clientInsight: '快狸最具辨识度的使用红线在于「常规周期主要依赖自研客户端，原用户原文条件明确标注 Clash 与 Shadowrocket 第三方订阅仅限一次性套餐使用」——然而本次 V2.2 价表恰恰未录入任何快狸一次性包报价！因此如果您非 Clash 或小火箭不用，购前务必要向客服确认现行第三方订阅政策是否已更改。',
    riskNote: '证据库藏有 2026-08-11 19:52 CST 晚高峰前夕 **VLESS 协议** 实测快照原图（同批截图中少数直接使用 VLESS 测试的样本）；原档案记载涵盖日、台、美、港、新、马、泰、德等多区，但具体每个区有多少可用节点并未给出精确数目，不可臆测节点数量规模。',
  },
  ermaoyun: {
    positioningNote: '二猫云（白猫、橘猫、牛奶猫、黑猫系套餐矩阵）自 2023 年资料运营，路线定位于全线 IEPL 专线与不限设备数量，配合独家定制客户端服务多端家庭或中轻度重度用户，不主打极端一元低价走量竞争。',
    pricingInsight: '6 档清晰公开价中：白猫 ¥20/130GB（¥0.154/GB）处于入门低单价舒适区；橘猫 ¥40/230GB、牛奶猫 ¥80/430GB 与黑猫 ¥160/850GB 呈现近似线性但单 GB 微升（¥0.174–¥0.188/GB）的价格斜率；年付小包 ¥89/60GB 每月（折合 ¥7.42/月，单 GB ¥0.124，年付单价优势很突出）；不限时一次性 ¥99/100GB 则正好合 ¥0.99/GB。',
    clientInsight: '原档案记载为「海外技术团队主理、配备独家定制客户端」，未写明全面开放全部第三方通用订阅格式。与飞猫云、隐形人相似，这降低了小白装软件配 YAML 的心理负担，但在 OpenWrt 软路由或定制脚本分流场景下缺少第三方导入弹性；虽然品牌介绍提及其不限设备数，仍应注意不要跨多人多 IP 混用触发并发拦截。',
    riskNote: '二猫云于 2026-08-11 10:45 CST 上午留有 Shadowsocks 测速原图一张，另附 2026-10-19 非晚高峰 5 地区文字测速参考；对于 AI 工具访问，原档案专门区分标注了 ChatGPT 为资料记载支持，而 Claude 与 Gemini 均标明「视具体节点而定」，购买时不应误以为所有节点都能无差别解锁。',
  },
  roxi: {
    positioningNote: 'Roxi 在 15 家商业推荐末端呈现完全不同于常规国内机场卡片的体例：产品简化为 免费1台（无表格标价）+ VIP（3设备，500M 标称，20+地区 IEPL）+ SVIP（5设备，1000M 标称与住宅家宽标签），且清晰按月付、季付、年付计价，提供 48 小时退款宣称与 `https://www.roxi123.us/leon` 专属推广入口。',
    pricingInsight: '对比数字必须极其谨慎两处核心口径：第一，VIP 月付 ¥18.75（300GB/月，单价 ¥0.0625/GB）与季付 ¥51（月均 ¥17，单价 ¥0.0567/GB）属于每月重置大流量低单价方案；但 VIP 年付 ¥180 与 SVIP 年付 ¥360 在原资料表格中录入的是 **300GB / 800GB「年度总流量」**，而非每月重置 300GB/800GB！两者单位流量成本相差超过十倍，下单年付前务必在结账界面确认年度流量结算细则；第二，页面优惠为官网记录现价，年付原价基数未详，且推广入口后缀 `leon` 属于邀请识别码而非额外打折优惠码。',
    clientInsight: 'Roxi 的强约束在设备并发限制与套餐权限分层：VIP 严控同时 3 台在线、SVIP 严控 5 台在线、免费档仅 1 台；更关键的是原始资料并未明确具体提供哪种订阅格式或是否支持 Clash/Shadowrocket，且明确区分 VIP 页仅宣传 Netflix/ChatGPT、SVIP 页宣传 4K 与全区 AI、免费档不含这些流媒体/AI 权益。',
    riskNote: 'Roxi 暂无 2026-08-11 测速截图也无文字测速表；所谓「48 小时退款」缺少免责门槛与流量耗损扣减条款原文，千万不要把宣传标语等同无条件全额退款保证。此外 VIP 的 500M 标称与 SVIP 的 1000M / 家宽权益属于规格宣传与产品分类，不等同任意宽带终端都能跑满该速率。',
  },
};

function buildDeepFeaturedMarkdown(brand, brandPlans, brandEvidence, faqList) {
  const peerBrands = extractPeerBrands(brand);
  const monthlyPlans = brandPlans.filter((p) => p.billingCycle === 'monthly' && p.price !== null).sort((a, b) => a.price - b.price);
  const quarterlyPlans = brandPlans.filter((p) => p.billingCycle === 'quarterly' && p.price !== null).sort((a, b) => a.price - b.price);
  const yearlyPlans = brandPlans.filter((p) => p.billingCycle === 'yearly' && p.price !== null).sort((a, b) => a.price - b.price);
  const onetimePlans = brandPlans.filter((p) => p.billingCycle === 'one-time' && p.price !== null).sort((a, b) => a.price - b.price);
  const note = BRAND_BESPOKE_NOTES[brand.brandId] || {};

  // Keep only original concise brand QAs + 1 concise brand-specific cost/evidence QA to maximize originality
  const existingQs = new Set(faqList.map((f) => f.q));
  const extraFaqs = [];
  if (yearlyPlans.length > 0 && monthlyPlans.length > 0) {
    const lowM = monthlyPlans[0];
    const lowY = yearlyPlans[0];
    const breakEven = Math.ceil(lowY.price / lowM.price);
    extraFaqs.push({
      q: `${brand.name} 入门月付（¥${lowM.price}）与年付（¥${lowY.price}）如何换算回本？`,
      a: `以录入数据对比，${brand.name} 最低月付 ¥${lowM.price} 连续缴满约 ${breakEven} 个月即接近年付 ¥${lowY.price} 实付总额（折合月均 ¥${(lowY.price / 12).toFixed(2)}），但年付需一次性预付且受运营与退款条款制约，初次体验建议短周期先行试水。`,
    });
  } else if (brandPlans.length === 0) {
    extraFaqs.push({
      q: `为什么 ${brand.name} 未进入机场榜的客观低价快照排序？`,
      a: `${brand.name} 在 V2.2 原始表格暂缺多周期完整价目行（仅摘要文本参考），按本站「不补造未知套餐总价」规定暂从客观排价列表排除，仅保留本深度研究档案。`,
    });
  }

  const mergedFaqs = [...faqList];
  for (const ef of extraFaqs) {
    if (!existingQs.has(ef.q)) {
      mergedFaqs.push(ef);
      existingQs.add(ef.q);
    }
  }

  const fm = [
    '---',
    `title: "${escapeYaml(brand.seoTitle)}"`,
    `description: "${escapeYaml(brand.metaDescription || brand.answerFirst)}"`,
    `pageType: Article`,
    `dataBadge: "${escapeYaml(brand.tierLabel + ' · ' + brand.dataStatus)}"`,
    `datePublished: 2026-12-13`,
    `dateModified: 2026-12-13`,
    `brandId: ${brand.brandId}`,
    ...(mergedFaqs.length
      ? [
          'faq:',
          ...mergedFaqs.flatMap((item) => [
            `  - q: "${escapeYaml(item.q)}"`,
            `    a: "${escapeYaml(item.a)}"`,
          ]),
        ]
      : []),
    '---',
  ].join('\n');

  const lines = [];
  lines.push(fm, '');
  lines.push(`# ${brand.h1 || `${brand.name}机场评测与套餐深度研究`}`, '');
  lines.push(`**核心结论（Answer-First）：** ${brand.answerFirst}`, '');
  if (note.positioningNote) {
    lines.push(`**编辑部研究研判：** ${note.positioningNote}`, '');
  }
  lines.push(
    `<AffiliateCTA brand-id="${brand.brandId}" label="前往${brand.name}注册入口${brand.couponCode ? `（优惠码 ${brand.couponCode}）` : ''}" variant="primary" />`,
    ''
  );

  // Section 1: Bespoke profile
  lines.push(`## 一、${brand.name} 品牌档案与特征边界`, '');
  lines.push('| 核心档案项目 | 资料原始记载（2026-12-09 快照） | 事实来源与研究界定 |');
  lines.push('|---|---|---|');
  lines.push(`| 规范品牌名 / ID | ${brand.name}（\`${brand.brandId}\`） | 商业精选顺位第 ${String(brand.commercialRank).padStart(2, '0')} 位（固定展示顺序，不充当速度/安全打分） |`);
  lines.push(`| 运营历史记载 | ${brand.foundedYear ? `${brand.foundedYear} 年起运营（资料记载）` : '原始清单未注明成立年份'} | 来源于厂商/资料自述，未经第三方企业信用或域名 Whois 连续审计 |`);
  lines.push(`| 研究关注主线 | ${brand.focusTopic || '多周期套餐与客户端条件'} | 仅按可核查字段比对，不套用综合评分模板 |`);
  lines.push(`| 线路与协议标称 | ${brand.networkSummary || '未统一给出'} | 线路架构标签不等价于实际链路吞吐与晚高峰稳定性 |`);
  lines.push(`| 客户端与并发约束 | ${brand.clientSummary || '待核实'} | 需明确区分自研客户端专属登录与第三方通用订阅兼容 |`);
  lines.push(`| 优惠与代码记录 | ${brand.couponCode ? `记录代码 \`${brand.couponCode}\`` : '无公开优惠码'} | 具体折扣率与适用周期以官网结算界面实时验证为准 |`);
  lines.push(`| 节点实测历史存档 | ${brandEvidence.length ? `${brandEvidence.length} 张只读实测截图` : brand.historicalTextSpeedtest ? '1 份 2026-10-19 文字测速记录' : '尚未归档截图或文字测速'} | 无测量依据或仅历史单次截图时，严禁推断为当前常驻表现 |`);
  lines.push('');

  // Section 2: Pricing & Cost Math
  lines.push(`## 二、${brand.name} 套餐价格拆解与单位成本核算`, '');
  if (note.pricingInsight) {
    lines.push(note.pricingInsight, '');
  }

  if (brandPlans.length > 0) {
    lines.push(`<PlanPriceTable brand-id="${brand.brandId}" />`, '');
    lines.push(`### ${brand.name} 周期回本与每 GB 名义单价对照`, '');
    lines.push('| 套餐名称 | 周期实付 | 流量配额说明 | 名义单价 | 周期消耗换算参照 |');
    lines.push('|---|---:|---|---:|---|');
    for (const p of brandPlans) {
      const cycleNote =
        p.billingCycle === 'monthly'
          ? `连续按月购 12 个月总预算 ¥${(p.price * 12).toFixed(2)}`
          : p.billingCycle === 'quarterly'
            ? `月均摊约 ¥${(p.price / 3).toFixed(2)}/月`
            : p.billingCycle === 'yearly'
              ? p.trafficCycle === 'yearly'
                ? `月均支出 ¥${(p.price / 12).toFixed(2)}（按年度总额配额结算）`
                : `年付月均约 ¥${(p.price / 12).toFixed(2)}/月`
              : `按月耗 20GB 计约撑 ${(p.trafficGB / 20).toFixed(1)} 个月 / 月耗 50GB 约 ${(p.trafficGB / 50).toFixed(1)} 个月`;
      lines.push(
        `| ${p.name} | ${p.billingCycleLabel} ¥${p.price} | ${p.trafficGB}GB（${p.trafficCycleLabel}） | ¥${p.nominalCostPerGB !== null ? p.nominalCostPerGB.toFixed(4) : '待核'}/GB | ${cycleNote} |`
      );
    }
    lines.push('');
    lines.push(
      `需要针对个人每月真实消耗（如 30GB 轻度办公或 200GB 影音 AI）模拟总成本时，可使用交互式 [预算与流量计算器](/tools/budget/) 或 [每 GB 成本核算工具](/tools/cost/) 自行代入核验（不同周期套餐也可通过 [月付榜](/ranking/monthly/)、[年付榜](/ranking/yearly/)、[一次性榜](/ranking/one-time/) 单独对照）。`,
      ''
    );
  } else {
    lines.push(
      `因为 ${brand.name} 在本次 V2.2 原始表格中缺少全档位实付金额与配额结构，本站将其归入「文本线索档案」而不编排进客观排价表。登录官网结账前请务必用 [预算与流量计算器](/tools/budget/) 手动套用公式：\`实付含手续费总额 ÷ (计费月数 × 每月有效额度)\`，尤其注意查看核对折扣码（如 \`${brand.couponCode || '结账优惠'}\`）是否真正叠加减免、流量是否按月重置以及节点倍率扣费规则。`,
      ''
    );
  }

  // Section 3: Peer comparisons
  lines.push(`## 三、${brand.name} 同类可比品牌参比分析`, '');
  lines.push(`围绕研究建议参比对象（${formatPeerLinks(brand.comparePeersText)}），下表并列提取自统一数据库快照：`, '');
  const compList = [brand, ...peerBrands];
  lines.push('| 品牌 | 商业顺位 | 月付入门 | 年付快照 | 一次性档 | 线路声明 | 历史图片证据 |');
  lines.push('|---|---|---|---|---|---|---|');
  for (const cb of compList) {
    const s = summarizeBrandSnapshot(cb);
    const nameCell = cb.brandId === brand.brandId ? `**${cb.name}**` : `[${cb.name}](/brands/${cb.brandId}/)`;
    lines.push(
      `| ${nameCell} | ${cb.tierLabel}${cb.commercialRank ? ` #${String(cb.commercialRank).padStart(2, '0')}` : ''} | ${s.monthlyEntry} | ${s.yearlyEntry} | ${s.onetimeEntry} | ${(cb.networkSummary || '待核').slice(0, 26)} | ${s.evLabel} |`
    );
  }
  lines.push('');
  lines.push(
    `若需将 ${brand.name} 与站内任意 2–4 个品牌并排对比优惠码、客户端约束及价格细节，可前往交互工具 [品牌横向比较台](/compare/) 启用「仅显示差异项」。`,
    ''
  );

  // Section 4: Clients & Network
  lines.push(`## 四、${brand.name} 客户端兼容边界与终端部署重点`, '');
  if (note.clientInsight) {
    lines.push(note.clientInsight, '');
  }
  if (brand.features && brand.features.length) {
    lines.push('原始档案记载的重点特征摘录如下：', '');
    for (const f of brand.features) lines.push(`- ${f}`);
    lines.push('');
  }
  lines.push(
    `如需核对自身设备适配哪类开源或官方工具，可直接查阅对应的分系统教程：[Windows 指南](/clients/windows/)、[macOS 指南](/clients/macos/)、[Android 指南](/clients/android/)、[iOS 指南](/clients/ios/)、[Linux 指南](/clients/linux/) 或 [OpenWrt 软路由指南](/clients/openwrt/)，协议基础原理请阅 [线路协议百科](/network/)。`,
    ''
  );

  // Section 5: Evidence, AI/Streaming & Risk Boundaries
  lines.push(`## 五、${brand.name} 历史测试快照、AI/流媒体与消费避坑`, '');
  if (brandEvidence.length > 0) {
    lines.push(
      `本站保留 ${brand.name} 相关只读历史测试截图 **${brandEvidence.length} 张**（默认显示轻量化 WebP 网格图，点击可调阅原图链接），仅记录当时单点环境瞬时吞吐，不外推为长期体验承诺：`,
      ''
    );
    lines.push(`<EvidenceGallery brand-id="${brand.brandId}" />`, '');
  }

  if (brand.historicalTextSpeedtest && brand.historicalTextSpeedtest.records && brand.historicalTextSpeedtest.records.length) {
    lines.push(`### ${brand.historicalTextSpeedtest.observedDate} 用户历史文字测速摘要（非晚高峰）`, '');
    lines.push('| 地区 | 记录延迟 | 记录下载速率 |');
    lines.push('|---|---:|---:|');
    for (const r of brand.historicalTextSpeedtest.records) {
      lines.push(`| ${r.region} | ${r.latency} | ${r.download} |`);
    }
    lines.push('');
  }

  if (note.riskNote) {
    lines.push(`- **专项核查与风险备注**：${note.riskNote}`);
  }
  if (brand.limitsSummary) {
    lines.push(`- **档案已知限制边界**：${brand.limitsSummary}`);
  }
  if (brand.availabilitySummary) {
    lines.push(`- **AI 与流媒体支持口径**：${brand.availabilitySummary}`);
  }
  lines.push(
    '- **通用理性购买建议**：任何尚未完成本地宽带多日实测的新购渠道，切勿首单直冲超长多年付；退款细则、防多 IP 审计规则与常见虚假测速辨别请参阅 [风险情报与避坑指南](/intel/)。',
    ''
  );

  if (mergedFaqs.length) {
    lines.push(`## 六、${brand.name} 常见问题（FAQ）`, '');
    for (const item of mergedFaqs) {
      lines.push(`### ${item.q}`, item.a, '');
    }
  }

  lines.push('---', '');
  lines.push(
    `*来源：推广机场品牌清单 V2.2${brandEvidence.length ? ' 及只读截图档案' : ''} · 更新日期：2026-12-13 · 查看 [商业推广披露](/disclosure/) 或提交 [内容纠错](/corrections/)。*`,
    ''
  );

  return lines.join('\n');
}

function buildStandardBrandMarkdown(brand, brandPlans, brandEvidence, faqList) {
  const fm = [
    '---',
    `title: "${escapeYaml(brand.seoTitle)}"`,
    `description: "${escapeYaml(brand.metaDescription || brand.answerFirst)}"`,
    `pageType: Article`,
    `dataBadge: "${escapeYaml(brand.tierLabel + ' · ' + brand.dataStatus)}"`,
    `datePublished: 2026-12-13`,
    `dateModified: ${brand.sourceDate || '2026-12-09'}`,
    `brandId: ${brand.brandId}`,
    ...(faqList.length
      ? [
          'faq:',
          ...faqList.flatMap((item) => [
            `  - q: "${escapeYaml(item.q)}"`,
            `    a: "${escapeYaml(item.a)}"`,
          ]),
        ]
      : []),
    '---',
  ].join('\n');

  const lines = [];
  lines.push(fm, '');
  lines.push(`# ${brand.h1 || `${brand.name}品牌档案与套餐评测`}`, '');
  lines.push(`**核心结论（Answer-First）：** ${brand.answerFirst}`, '');

  if (brand.isHistoricalBrand) {
    lines.push(
      `> **历史档案说明：** ${brand.name} 在 V2.2 资料中被记录为历史停售/历史价格档案，已从现行客观价格榜隔离排除，仅供历史比对参考。`,
      ''
    );
  }

  lines.push(
    `<AffiliateCTA brand-id="${brand.brandId}" label="前往${brand.name}注册入口${brand.couponCode ? `（优惠码 ${brand.couponCode}）` : ''}" variant="outline" />`,
    ''
  );

  lines.push(`## 一、${brand.name} 基础档案与核查口径`, '');
  lines.push('| 档案项 | 资料记录内容 | 边界注释 |');
  lines.push('|---|---|---|');
  lines.push(`| 品牌及规范 ID | ${brand.name}（\`${brand.brandId}\`） | ${brand.tierLabel}（顺位 #${String(brand.orderIndex).padStart(2, '0')}） |`);
  lines.push(`| 运营年份资料 | ${brand.foundedYear ? `${brand.foundedYear} 年` : '未注明'} | 原始清单记载，未做域名或主体存续审计 |`);
  lines.push(`| 核心研究要点 | ${brand.focusTopic || '基础套餐条件'} | 客观陈述收录信息 |`);
  lines.push(`| 线路与协议记载 | ${brand.networkSummary || '未详'} | 线路名词非速度保证 |`);
  lines.push(`| 客户端支持条件 | ${brand.clientSummary || '未详'} | 需核对实际支持格式 |`);
  lines.push(`| 已知优惠代码 | ${brand.couponCode || '无'} | 以官方结账页实时规则为准 |`);
  lines.push('');

  lines.push(`## 二、${brand.name} 套餐价格记录与成本说明`, '');
  if (brandPlans.length > 0) {
    lines.push(`${brand.name} 在清单中共保留 **${brandPlans.length} 档** 结构化快照，严禁混淆年付折算月价与实际付款金额：`, '');
    lines.push(`<PlanPriceTable brand-id="${brand.brandId}" />`, '');
    const calcCandidates = brandPlans.filter((p) => p.price !== null && p.trafficGB !== null && p.nominalCostPerGB !== null);
    if (calcCandidates.length) {
      lines.push(`### ${brand.name} 档位名义每 GB 单价摘要`, '');
      for (const p of calcCandidates.slice(0, 6)) {
        const unitLabel = p.billingCycle === 'one-time' ? '一次性总额' : '月重置额度';
        lines.push(
          `- **${p.name}**（${p.billingCycleLabel} ¥${p.price}）：${unitLabel} ${p.trafficGB}GB，名义单价约 **¥${p.nominalCostPerGB.toFixed(3)}/GB**${p.yearlyEquivalentMonthly ? `（折合月均 ¥${p.yearlyEquivalentMonthly}/月）` : ''}。`
        );
      }
      lines.push('');
    }
  } else {
    lines.push(
      `V2.2 原始表格未收录 ${brand.name} 的分档完整价格明细${brand.limitsSummary ? `（原资料备注：${brand.limitsSummary}）` : ''}。在尚未核查官方现行价表前，该品牌不列入需要明确实付总额与月度流量的客观排序，可先前往 [预算与成本计算器](/tools/budget/) 按结账页真实数字自测单价。`,
      ''
    );
  }

  lines.push(`## 三、${brand.name} 技术特征、实测证据与对比参考`, '');
  if (brand.features && brand.features.length) {
    for (const f of brand.features) lines.push(`- ${f}`);
    lines.push('');
  }
  if (brandEvidence.length) {
    lines.push(`本页附带 **${brandEvidence.length} 张** ${brand.name} 历史测速截图快照，仅供参考不能代表当前稳定性：`, '');
    lines.push(`<EvidenceGallery brand-id="${brand.brandId}" />`, '');
  }
  if (brand.historicalTextSpeedtest && brand.historicalTextSpeedtest.records && brand.historicalTextSpeedtest.records.length) {
    lines.push(`### ${brand.name}（${brand.historicalTextSpeedtest.observedDate} 非晚高峰文字测速）`, '');
    lines.push('| 地区 | 记录延迟 | 记录速度 |');
    lines.push('|---|---:|---:|');
    for (const r of brand.historicalTextSpeedtest.records) {
      lines.push(`| ${r.region} | ${r.latency} | ${r.download} |`);
    }
    lines.push('');
  }
  if (!brandEvidence.length && !brand.historicalTextSpeedtest) {
    lines.push(`截至归档日，${brand.name} 尚无节点测试截图或分地域文字测速记录（状态：待测），请以短周期实际试用体验为依据。`, '');
  }
  if (brand.availabilitySummary) {
    lines.push(`- **AI 与流媒体边界**：${brand.availabilitySummary}`);
  }
  lines.push(`- **参比对象与核验指引**：可对比 ${formatPeerLinks(brand.comparePeersText)}；多端软件匹配可参阅 [全平台客户端大全](/clients/) 与 [协议百科](/network/)，买前对比使用 [品牌横向比较台](/compare/)。`, '');

  if (faqList.length) {
    lines.push(`## 四、${brand.name} 常见问题（FAQ）`, '');
    for (const item of faqList) {
      lines.push(`### ${item.q}`, item.a, '');
    }
  }

  lines.push('---', '');
  lines.push(`*数据来源：推广机场品牌清单 V2.2${brandEvidence.length ? ' 及只读实测快照档案' : ''} · 整理日期：${brand.sourceDate || '2026-12-09'} · 更多信息请见 [商业披露](/disclosure/) 或 [纠错反馈](/corrections/)。*`, '');

  return lines.join('\n');
}

let generatedFeatured = 0;
let generatedStandard = 0;

for (const brand of brands) {
  if (brand.brandId === 'guangsuyun') continue;

  const brandPlans = plansData.plans.filter((p) => p.brandId === brand.brandId);
  const brandEvidence = evidenceData.items.filter((e) => e.brandId === brand.brandId);
  const faqList = (brand.qas || []).map((q) => ({
    q: q.question.replace(/\*\*/g, '').trim(),
    a: q.answer.replace(/\*\*/g, '').trim(),
  }));

  const isFeaturedDeep = brand.tier === 'featured' && brand.orderIndex >= 2;
  const content = isFeaturedDeep
    ? buildDeepFeaturedMarkdown(brand, brandPlans, brandEvidence, faqList)
    : buildStandardBrandMarkdown(brand, brandPlans, brandEvidence, faqList);

  const outDir = path.join('docs', 'brands', brand.brandId);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.md'), content, 'utf-8');
  if (isFeaturedDeep) generatedFeatured++;
  else generatedStandard++;
}

console.log(`Generated ${generatedFeatured} bespoke featured A-tier brand pages + ${generatedStandard} streamlined regular brand pages.`);
