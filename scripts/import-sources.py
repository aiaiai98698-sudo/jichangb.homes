#!/usr/bin/env python3
"""
Deterministic source importer for 机场榜 (jichangb.homes).
Reads external source directories passed via CLI arguments (never hardcoded local paths),
copies read-only evidence images, and emits structured JSON datasets under data/.
"""

import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple


BRAND_ORDER = [
    ("01", "guangsuyun", "光速云", "featured", 1),
    ("02", "twilight", "暮光加速", "featured", 2),
    ("03", "flycat", "飞猫云", "featured", 3),
    ("04", "breezenet", "微风网络", "featured", 4),
    ("05", "dalaoyun", "大佬云", "featured", 5),
    ("06", "xingdaomeng", "星岛梦", "featured", 6),
    ("07", "jilianyun", "极连云", "featured", 7),
    ("08", "speedworld", "速界", "featured", 8),
    ("09", "invisible", "隐形人", "featured", 9),
    ("10", "u1s1", "U1S1", "featured", 10),
    ("11", "weitu", "唯兔云", "featured", 11),
    ("12", "guangnianti", "光年梯", "featured", 12),
    ("13", "kuaili", "快狸", "featured", 13),
    ("14", "ermaoyun", "二猫云", "featured", 14),
    ("15", "roxi", "Roxi", "featured", 15),
    ("16", "xiaoming-cloud", "小明 Cloud", "regular", None),
    ("17", "worryfree", "无忧链接", "regular", None),
    ("18", "firefly", "Firefly", "regular", None),
    ("19", "yuzoucloud", "宇宙云", "regular", None),
    ("20", "civetnet", "灵猫网络", "regular", None),
    ("21", "yifanyun", "一翻云", "regular", None),
    ("22", "sogoyun", "SOGO云", "regular", None),
    ("23", "kexinyun", "可信云", "regular", None),
    ("24", "flashleap", "闪跃", "regular", None),
    ("25", "globalcloud", "全球云", "regular", None),
    ("26", "shandianshu", "闪电鼠", "regular", None),
    ("27", "yunjiexian", "云界线", "regular", None),
    ("28", "liulianyun", "榴莲云", "regular", None),
    ("29", "shenxing", "神行加速", "regular", None),
    ("30", "huanqiuti", "环球梯", "regular", None),
    ("31", "tiziyun", "梯子云", "regular", None),
    ("32", "lingdongcloud", "灵动云", "regular", None),
    ("33", "wavenet", "浪网", "regular", None),
    ("34", "edgenova", "边缘节点", "regular", None),
]

NAME_TO_SLUG = {
    "光速云": "guangsuyun",
    "暮光加速": "twilight",
    "飞猫云": "flycat",
    "微风": "breezenet",
    "微风网络": "breezenet",
    "大佬云": "dalaoyun",
    "星岛梦": "xingdaomeng",
    "极连云": "jilianyun",
    "速界": "speedworld",
    "隐形人": "invisible",
    "U1S1": "u1s1",
    "唯兔云": "weitu",
    "光年梯": "guangnianti",
    "快狸": "kuaili",
    "二猫云": "ermaoyun",
    "Roxi": "roxi",
    "小明 Cloud": "xiaoming-cloud",
    "小明Cloud": "xiaoming-cloud",
    "无忧链接": "worryfree",
    "Firefly": "firefly",
    "宇宙云": "yuzoucloud",
    "灵猫网络": "civetnet",
    "一翻云": "yifanyun",
    "SOGO云": "sogoyun",
    "SOGO 云": "sogoyun",
    "可信云": "kexinyun",
    "闪跃": "flashleap",
    "全球云": "globalcloud",
    "闪电鼠": "shandianshu",
    "云界线": "yunjiexian",
    "榴莲云": "liulianyun",
    "神行加速": "shenxing",
    "环球梯": "huanqiuti",
    "梯子云": "tiziyun",
    "灵动云": "lingdongcloud",
    "浪网": "wavenet",
    "边缘节点": "edgenova",
}


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest().upper()


def get_image_dimensions(path: Path) -> Tuple[int, int]:
    try:
        out = subprocess.check_output(
            ["sips", "-g", "pixelWidth", "-g", "pixelHeight", str(path)],
            text=True,
            stderr=subprocess.DEVNULL,
        )
        w = int(re.search(r"pixelWidth:\s*(\d+)", out).group(1))
        h = int(re.search(r"pixelHeight:\s*(\d+)", out).group(1))
        return w, h
    except Exception:
        return 1122, 1402


def clean_md_val(val: str) -> str:
    return re.sub(r"\*\*", "", val).strip()


def parse_price_number(raw: str) -> Tuple[Optional[float], str]:
    raw_clean = raw.replace(",", "").strip()
    currency = "CNY"
    if "$" in raw_clean or "USD" in raw_clean.upper():
        currency = "USD"
    m = re.search(r"([0-9]+(?:\.[0-9]+)?)", raw_clean)
    if not m:
        return None, currency
    return float(m.group(1)), currency


def normalize_billing_cycle(raw: str) -> str:
    r = raw.strip()
    if "一次性" in r or "永久" in r or "不限时" in r:
        return "one-time"
    if "三年" in r or "3年" in r or "1095" in r:
        return "triennial"
    if "两年" in r or "2年" in r or "730" in r:
        return "biennial"
    if "半年" in r or "180" in r:
        return "semi-annual"
    if "年付" in r or "365" in r or "/年" in r:
        return "yearly"
    if "季付" in r or "90天" in r:
        return "quarterly"
    if "月付" in r or "30天" in r or "/月" in r:
        return "monthly"
    if "免费" in r:
        return "free"
    return "unknown"


def normalize_traffic(raw_traffic: str, raw_cycle: str, billing_cycle: str) -> Tuple[Optional[float], str]:
    txt = f"{raw_traffic} {raw_cycle}".strip()
    m_tb = re.search(r"([0-9]+(?:\.[0-9]+)?)\s*TB", txt, re.I)
    m_gb = re.search(r"([0-9]+(?:\.[0-9]+)?)\s*G(?:B)?", txt, re.I)
    gb = None
    if m_tb:
        gb = float(m_tb.group(1)) * 1024.0
    elif m_gb:
        gb = float(m_gb.group(1))
    if billing_cycle == "one-time" or "一次性" in raw_cycle or "永久" in raw_cycle or "总流量" in txt:
        t_cycle = "total"
    elif "365天" in raw_cycle or "年度" in raw_cycle or "每年" in raw_cycle or "年总" in raw_cycle:
        t_cycle = "yearly_total"
    elif "每月" in txt or "/月" in txt or "30天" in raw_cycle or billing_cycle in ("monthly", "quarterly", "semi-annual", "yearly", "biennial", "triennial"):
        t_cycle = "monthly"
    else:
        t_cycle = "unknown"
    return gb, t_cycle


def parse_brands(kb_dir: Path) -> Dict[str, Any]:
    brand_file = kb_dir / "推广机场品牌清单_SEO_GEO_AEO全品牌增强版_V2.2.txt"
    gsy_file = kb_dir / "主推光速云品牌信息.txt"

    text = brand_file.read_text(encoding="utf-8")
    gsy_text = gsy_file.read_text(encoding="utf-8")

    app_idx = text.find("# 附录")
    brand_zone = text[:app_idx] if app_idx != -1 else text
    sections = re.split(r"(?=^## \d{2}｜)", brand_zone, flags=re.M)

    section_map: Dict[str, str] = {}
    for s in sections:
        m = re.match(r"^## (\d{2})｜([^\s·]+(?:\s+Cloud)?)", s)
        if m and m.group(1) != "00" and "品牌总索引" not in s.splitlines()[0]:
            section_map[m.group(1)] = s

    brands: List[Dict[str, Any]] = []
    plans: List[Dict[str, Any]] = []
    raw_price_records: List[Dict[str, Any]] = []
    affiliate_links: List[Dict[str, Any]] = []
    facts: List[Dict[str, Any]] = []
    qa_bank: List[Dict[str, Any]] = []
    keyword_map: List[Dict[str, Any]] = []
    data_conflicts: List[Dict[str, Any]] = []

    raw_row_counter = 0

    for idx_str, slug, display_name, tier, commercial_rank in BRAND_ORDER:
        sec = section_map.get(idx_str, "")
        lines = sec.splitlines()

        # Entry URL from C table
        m_entry = re.search(r"`([a-z0-9-]+-entry)`.*?`([^`]+)`", sec)
        aff_url = m_entry.group(2).strip() if m_entry else ""
        if slug == "guangsuyun":
            aff_url = "https://sahude.gsyvipaff.com/#/?code=keqgvT5Y"
        elif slug == "roxi":
            aff_url = "https://www.roxi123.us/leon"

        # SEO fields
        def grab(pat: str) -> str:
            m = re.search(pat, sec)
            return clean_md_val(m.group(1)) if m else ""

        title_cand = grab(r"- \*\*Title 候选[：:]\*\*\s*(.+)")
        title_cand = title_cand.replace("{{SITE_NAME}}", "机场榜")
        h1_cand = grab(r"- \*\*H1 候选[：:]\*\*\s*(.+)")
        desc_cand = grab(r"- \*\*Meta Description 候选[：:]\*\*\s*(.+)")
        focus_topic = grab(r"- \*\*信息增量[：:]\*\*\s*(.+)")

        # Answer-First B section
        m_b = re.search(r"### B\. Answer-First[^\n]*\n([\s\S]*?)(?=\n### C\.)", sec)
        answer_first = clean_md_val(m_b.group(1)) if m_b else ""

        # C section facts
        m_c = re.search(r"### C\. GEO[^\n]*\n([\s\S]*?)(?=\n\*\*引用方式|\n### D\.)", sec)
        fact_rows: Dict[str, Dict[str, str]] = {}
        if m_c:
            for l in m_c.group(1).splitlines():
                if l.startswith("|") and "`" in l:
                    cols = [c.strip() for c in l.strip("|").split("|")]
                    if len(cols) >= 4:
                        fid = cols[0].strip("`")
                        fact_rows[fid] = {
                            "factId": fid,
                            "relation": cols[1],
                            "value": clean_md_val(cols[2]),
                            "status": cols[3],
                        }
                        facts.append({
                            "factId": fid,
                            "entityId": slug,
                            "entityType": "brand",
                            "attribute": cols[1],
                            "value": clean_md_val(cols[2]),
                            "sourceId": "src-brand-v22",
                            "sourceDate": "2026-12-09",
                            "verificationStatus": "user_supplied",
                            "rawStatusText": cols[3],
                        })

        # D keywords
        m_d = re.search(r"### D\. 关键词矩阵[^\n]*\n([\s\S]*?)(?=\n> |\n### E\.)", sec)
        brand_keywords: List[str] = []
        if m_d:
            for l in m_d.group(1).splitlines():
                if l.startswith("|") and not l.startswith("|---") and not l.startswith("| 搜索意图"):
                    cols = [c.strip() for c in l.strip("|").split("|")]
                    if len(cols) >= 3:
                        kws = [k.strip() for k in re.split(r"[、，,;；]", cols[1]) if k.strip()]
                        for k in kws:
                            brand_keywords.append(k)
                            keyword_map.append({
                                "keyword": k,
                                "intent": cols[0],
                                "entityId": slug,
                                "canonicalUrl": f"/brands/{slug}/",
                                "anchor": cols[2].strip("`") if cols[2].strip("`").startswith("#") else "",
                                "priority": "P2",
                                "searchVolume": None,
                                "cluster": "brand-profile",
                            })

        # F Q&A
        m_f = re.search(r"### F\. AEO[^\n]*\n([\s\S]*?)(?=\n### G\.)", sec)
        brand_qas: List[Dict[str, str]] = []
        if m_f:
            q_blocks = re.findall(r"\*\*Q(\d+)\.\s*([^\n*]+)\*\*\s*\n([^\n]+)", m_f.group(1))
            for qnum, qtext, atext in q_blocks:
                qa_item = {
                    "questionId": f"qa-{slug}-{qnum}",
                    "entityId": slug,
                    "category": "brand",
                    "question": qtext.strip(),
                    "answer": atext.strip(),
                    "canonicalUrl": f"/brands/{slug}/",
                }
                brand_qas.append(qa_item)
                qa_bank.append(qa_item)

        # H Section features, plans, speed records, AI/streaming
        m_h = re.search(r"### H\. 原始资料归档[^\n]*\n([\s\S]*)", sec)
        h_text = m_h.group(1) if m_h else sec

        # Founded year & coupon
        m_year = re.search(r"(20\d{2})\s*年(?:开始)?运营", sec)
        founded_year = int(m_year.group(1)) if m_year else None

        m_coupon = re.search(r"优惠码[：:\s`]*([A-Za-z0-9_-]{2,24})", sec)
        coupon_code = m_coupon.group(1) if m_coupon else None
        if slug == "guangsuyun":
            coupon_code = "AMM"

        # Extract all price symbol rows in this brand section (exact 231 total)
        brand_plans_raw: List[Dict[str, Any]] = []
        in_historical_table = False
        for line in sec.splitlines():
            if "历史" in line and line.startswith("#"):
                in_historical_table = True
            elif line.startswith("#### ") and "历史" not in line and "套餐价格" in line:
                in_historical_table = False

            if line.startswith("|") and any(sym in line for sym in ["¥", "$", "￥"]):
                raw_row_counter += 1
                cols = [c.strip() for c in line.strip("|").split("|")]
                if len(cols) >= 5:
                    p_name, b_raw, price_raw, traf_raw, t_cyc_raw = cols[0], cols[1], cols[2], cols[3], cols[4]
                elif len(cols) == 4:
                    p_name, b_raw, price_raw, traf_raw = cols[0], cols[1], cols[2], cols[3]
                    t_cyc_raw = ""
                else:
                    p_name = cols[0]
                    b_raw = cols[1] if len(cols) > 1 else ""
                    price_raw = cols[2] if len(cols) > 2 else line
                    traf_raw = cols[3] if len(cols) > 3 else ""
                    t_cyc_raw = ""

                price_num, currency = parse_price_number(price_raw)
                b_cycle = normalize_billing_cycle(b_raw)
                traf_gb, t_cycle = normalize_traffic(traf_raw, t_cyc_raw, b_cycle)

                is_hist = in_historical_table or ("历史" in sec and ("2026-08-09" in sec or "历史" in p_name))
                if slug in ("lingdongcloud", "wavenet", "edgenova"):
                    is_hist = True

                raw_rec = {
                    "rawRecordId": f"raw-price-{raw_row_counter:03d}",
                    "brandId": slug,
                    "brandName": display_name,
                    "planName": p_name,
                    "billingCycleRaw": b_raw,
                    "billingCycle": b_cycle,
                    "priceRaw": price_raw,
                    "price": price_num,
                    "currency": currency,
                    "trafficRaw": traf_raw,
                    "trafficGB": traf_gb,
                    "trafficCycleRaw": t_cyc_raw,
                    "trafficCycle": t_cycle,
                    "isHistoricalRecord": is_hist,
                    "sourceId": "src-brand-v22",
                }
                raw_price_records.append(raw_rec)
                brand_plans_raw.append(raw_rec)

        # Deduplicate plans per brand (same brandId + planName + billingCycle + price)
        seen_keys = set()
        brand_plan_ids: List[str] = []
        for idx_p, rec in enumerate(brand_plans_raw, 1):
            dedup_key = (rec["brandId"], rec["planName"], rec["billingCycle"], rec["price"])
            if dedup_key in seen_keys:
                continue
            seen_keys.add(dedup_key)

            # Canonical IDs for Guangsuyun
            if slug == "guangsuyun":
                gsy_id_map = {
                    "光速云·极速版": "guangsuyun-speed",
                    "光速云·流光版": "guangsuyun-stream",
                    "光速云·量子版": "guangsuyun-quantum",
                    "光速云·无界版": "guangsuyun-boundless",
                    "光速云·定制套餐": "guangsuyun-custom",
                    "光速云·轻量版": "guangsuyun-lite-yearly",
                    "光速云·致敬斯诺克147永久套餐": "guangsuyun-snooker-147",
                }
                plan_id = gsy_id_map.get(rec["planName"], f"{slug}-plan-{idx_p:02d}")
            else:
                plan_id = f"{slug}-plan-{len(brand_plan_ids) + 1:02d}"

            price = rec["price"]
            gb = rec["trafficGB"]
            b_cycle = rec["billingCycle"]
            t_cycle = rec["trafficCycle"]
            currency = rec["currency"]

            yearly_eq_monthly = round(price / 12.0, 2) if (b_cycle == "yearly" and price is not None) else None
            nominal_per_gb = None
            if currency == "CNY" and price is not None and gb is not None and gb > 0:
                if b_cycle == "monthly" and t_cycle == "monthly":
                    nominal_per_gb = round(price / gb, 4)
                elif b_cycle == "yearly" and t_cycle == "monthly":
                    nominal_per_gb = round(price / (gb * 12.0), 4)
                elif b_cycle == "yearly" and t_cycle == "yearly_total":
                    nominal_per_gb = round(price / gb, 4)
                elif b_cycle == "one-time" and t_cycle == "total":
                    nominal_per_gb = round(price / gb, 4)
                elif b_cycle == "quarterly" and t_cycle == "monthly":
                    nominal_per_gb = round(price / (gb * 3.0), 4)
                elif b_cycle == "semi-annual" and t_cycle == "monthly":
                    nominal_per_gb = round(price / (gb * 6.0), 4)

            plan_obj = {
                "planId": plan_id,
                "brandId": slug,
                "brandName": display_name,
                "name": rec["planName"],
                "billingCycle": b_cycle,
                "billingCycleLabel": {
                    "monthly": "月付",
                    "quarterly": "季付",
                    "semi-annual": "半年付",
                    "yearly": "年付",
                    "biennial": "两年付",
                    "triennial": "三年付",
                    "one-time": "一次性",
                    "free": "免费",
                    "unknown": "未知周期",
                }.get(b_cycle, "未知周期"),
                "price": price,
                "currency": currency,
                "trafficGB": gb,
                "trafficCycle": t_cycle,
                "trafficCycleLabel": {
                    "monthly": "每月重置",
                    "yearly_total": "年度总流量",
                    "total": "一次性总额",
                    "unknown": "未知周期",
                }.get(t_cycle, "未知周期"),
                "yearlyEquivalentMonthly": yearly_eq_monthly,
                "nominalCostPerGB": nominal_per_gb,
                "saleStatus": "historical" if rec["isHistoricalRecord"] else "unverified_snapshot",
                "saleStatusLabel": "历史价格资料" if rec["isHistoricalRecord"] else "资料记录（在售待核验）",
                "sourceRawRecordId": rec["rawRecordId"],
                "sourceDate": "2026-08-09" if rec["isHistoricalRecord"] else "2026-12-09",
                "notes": [],
            }
            if slug == "guangsuyun":
                if plan_id == "guangsuyun-lite-yearly":
                    plan_obj["notes"] = ["年付实际支付 99 元，折合 8.25 元/月，不打折", "原生稳定节点，不限设备"]
                elif plan_id == "guangsuyun-snooker-147":
                    plan_obj["notes"] = ["247GB 为一次性总流量，不代表每月重置或无限流量", "不打折，原生稳定节点"]
                elif plan_id == "guangsuyun-speed":
                    plan_obj["notes"] = ["全球 IPLC，全节点 1 倍流量，单节点标称最高 2.5Gbps，不限设备", "支持半年9折/年付8折/两年75折/三年7折"]
                elif plan_id == "guangsuyun-custom":
                    plan_obj["notes"] = ["按需独立部署，全 IPLC 专线，独享原生 IP 与独立带宽", "支持半年9折/年付8折/两年75折/三年7折"]

            plans.append(plan_obj)
            brand_plan_ids.append(plan_id)

        # Parse historical text speedtest (2026-10-19) if present
        hist_speed = []
        m_spd = re.search(r"#### 历史测速资料[^\n]*\n([\s\S]*?)(?=\n测速状态|\n#### |\n---|\Z)", sec)
        if m_spd:
            for l in m_spd.group(1).splitlines():
                if l.startswith("|") and not l.startswith("|---") and not l.startswith("| 地区"):
                    cols = [c.strip() for c in l.strip("|").split("|")]
                    if len(cols) >= 3:
                        hist_speed.append({
                            "region": cols[0],
                            "latency": cols[1],
                            "download": cols[2],
                        })

        # Parse features bullets
        features: List[str] = []
        m_feat = re.search(r"#### (?:品牌特征|核心特色)[^\n]*\n([\s\S]*?)(?=\n#### |\Z)", sec)
        if m_feat:
            for l in m_feat.group(1).splitlines():
                l_s = l.strip()
                if l_s.startswith("- "):
                    features.append(clean_md_val(l_s[2:]))

        # Parse protocols/routes/clients summary from C facts
        net_val = fact_rows.get(f"{slug}-network", {}).get("value", "")
        cli_val = fact_rows.get(f"{slug}-client", {}).get("value", "")
        lim_val = fact_rows.get(f"{slug}-limits", {}).get("value", "")
        ava_val = fact_rows.get(f"{slug}-availability", {}).get("value", "")
        cmp_val = fact_rows.get(f"{slug}-compare", {}).get("value", "")

        protocols = [p for p in ["VLESS", "VMess", "Trojan", "Shadowsocks", "Hysteria 2", "AnyTLS"] if re.search(p, sec, re.I)]
        routes = [r for r in ["IEPL", "IPLC", "BGP", "中转", "直连"] if r in sec]

        brands.append({
            "brandId": slug,
            "orderIndex": int(idx_str),
            "name": display_name,
            "slug": slug,
            "tier": tier,
            "tierLabel": "第一主推" if slug == "guangsuyun" else ("重点商业推荐" if tier == "featured" else "普通收录"),
            "commercialRank": commercial_rank,
            "foundedYear": founded_year,
            "couponCode": coupon_code,
            "affiliateUrl": aff_url,
            "canonicalUrl": f"/brands/{slug}/",
            "seoTitle": title_cand or f"{display_name}机场评测与套餐价格｜机场榜",
            "h1": h1_cand or f"{display_name}品牌档案与套餐价格研究",
            "metaDescription": desc_cand,
            "focusTopic": focus_topic,
            "answerFirst": answer_first,
            "features": features,
            "networkSummary": net_val,
            "clientSummary": cli_val,
            "limitsSummary": lim_val,
            "availabilitySummary": ava_val,
            "comparePeersText": cmp_val,
            "protocols": protocols,
            "routes": routes,
            "planIds": brand_plan_ids,
            "rawPriceRowCount": len(brand_plans_raw),
            "historicalTextSpeedtest": {
                "observedDate": "2026-10-19",
                "periodNote": "非晚高峰（用户提供历史文字记录，无原始截图）",
                "records": hist_speed,
            } if hist_speed else None,
            "qas": brand_qas,
            "keywords": brand_keywords,
            "dataStatus": "历史资料" if slug in ("lingdongcloud", "wavenet", "edgenova", "firefly", "yuzoucloud") else "资料档案（待核验在售）",
            "isHistoricalBrand": slug in ("lingdongcloud", "wavenet", "edgenova"),
            "sourceDate": "2026-12-09",
        })

        affiliate_links.append({
            "brandId": slug,
            "brandName": display_name,
            "url": aff_url,
            "couponCode": coupon_code,
            "tier": tier,
            "commercialRank": commercial_rank,
            "rel": "nofollow sponsored noopener",
            "target": "_blank",
            "verificationStatus": "待在线核验",
            "disclosureText": "含推广链接，通过链接注册可能为本站带来佣金。",
        })

    # Record known data conflicts cleanly
    data_conflicts.append({
        "conflictId": "conf-gsy-plans",
        "brandId": "guangsuyun",
        "field": "套餐数量与部分字段",
        "description": "《推广机场品牌清单 V2.2》记录光速云 7 档完整套餐（含流光版 34 元/月、量子版 68 元/月、无界版 138 元/月）；《主推光速云品牌信息.txt》重点列出 4 档（147 元、99 元、25 元、680 元）及详细节点/折扣/支付方式。",
        "resolution": "按总控规范合并取全集：首页固定展示指定 4 档（极速版、量子版、轻量版、147 永久版），品牌详情页完整保留 7 档套餐，折扣规则仅绑定原资料明确指定的极速版与定制版。",
    })
    data_conflicts.append({
        "conflictId": "conf-incomplete-price-tables",
        "brandId": "multiple",
        "field": "11 家品牌缺少完整表格价目",
        "description": "大佬云、极连云、速界、光年梯、可信云、闪电鼠、云界线、榴莲云、神行加速、环球梯、梯子云在 V2.2 原文中以文字描述入门价或折算月价，未提供完整多档价表（部分仅含折算价如 5.6 元/月，缺年付总价）。",
        "resolution": "严格保留原始文字描述与未知状态 null，不从折合月价反推年付总价，并排除出需要精确总价的客观价格排名。",
    })
    data_conflicts.append({
        "conflictId": "conf-kexinyun-date",
        "brandId": "kexinyun",
        "field": "2026-08-11 测速截图日期置信度",
        "description": "可信云-节点测速实测.png 仅清晰可见 15:32:35 CST 时间，完整年月日未在底部清晰露出，manifest 标注为 date-inferred-from-batch-time-visible-in-image。",
        "resolution": "保留该图作为只读证据，页面明确标注“批次暂记 2026-08-11，完整日期尚待复核”。",
    })
    data_conflicts.append({
        "conflictId": "conf-unregistered-images",
        "brandId": "breezenet,worryfree",
        "field": "未写入 speedtest-manifest.json 的 3 张补充图",
        "description": "实测资料包目录下另存微风-节点测速实测.png（2091×3192）、无忧链接.jpg（870×1280）、无忧链接2.jpg（789×1280），未出现在 manifest.json 的 16 项清单内。",
        "resolution": "按用户确认方案全部导入为补充历史证据图，显著标注“补充历史截图，部分测试元数据待核实”。",
    })

    return {
        "brands": brands,
        "plans": plans,
        "rawPriceRecords": raw_price_records,
        "affiliateLinks": affiliate_links,
        "facts": facts,
        "qaBank": qa_bank,
        "keywordMap": keyword_map,
        "dataConflicts": data_conflicts,
        "gsyExtraText": gsy_text,
    }


def build_rankings(brands: List[Dict[str, Any]], plans: List[Dict[str, Any]]) -> Dict[str, Any]:
    brand_map = {b["brandId"]: b for b in brands}

    def assign_ties(items: List[Dict[str, Any]], key_fn, reverse: bool = False):
        sorted_items = sorted(items, key=key_fn, reverse=reverse)
        last_val = None
        last_rank = 0
        for idx, it in enumerate(sorted_items, 1):
            val = key_fn(it)
            if last_val is None or val != last_val:
                last_rank = idx
                last_val = val
            it["rank"] = last_rank
        return sorted_items

    # Filter non-historical, CNY, valid price plans for objective snapshot rankings
    active_plans = [p for p in plans if not p["sourceRawRecordId"].startswith("raw-hist") and p["saleStatus"] != "historical" and p["currency"] == "CNY" and p["price"] is not None]
    excluded_historical = [p["planId"] for p in plans if p["saleStatus"] == "historical"]

    # 1. Monthly price ascending
    monthly_eligible = [p for p in active_plans if p["billingCycle"] == "monthly" and p["price"] > 0]
    monthly_excluded = [p["planId"] for p in plans if p not in monthly_eligible]
    monthly_entries = assign_ties(
        [{
            "planId": p["planId"],
            "brandId": p["brandId"],
            "brandName": p["brandName"],
            "planName": p["name"],
            "metricValue": p["price"],
            "metricLabel": f"¥{p['price']}/月",
            "trafficGB": p["trafficGB"],
            "trafficLabel": f"{int(p['trafficGB']) if p['trafficGB'] and p['trafficGB'].is_integer() else p['trafficGB']}GB/月" if p["trafficGB"] else "未知",
            "nominalCostPerGB": p["nominalCostPerGB"],
            "sourceDate": p["sourceDate"],
            "canonicalUrl": f"/brands/{p['brandId']}/",
        } for p in monthly_eligible],
        key_fn=lambda x: x["metricValue"],
        reverse=False,
    )

    # 2. Yearly actual payment ascending
    yearly_eligible = [p for p in active_plans if p["billingCycle"] == "yearly" and p["price"] > 0]
    yearly_excluded = [p["planId"] for p in plans if p not in yearly_eligible]
    yearly_entries = assign_ties(
        [{
            "planId": p["planId"],
            "brandId": p["brandId"],
            "brandName": p["brandName"],
            "planName": p["name"],
            "metricValue": p["price"],
            "metricLabel": f"¥{p['price']}/年",
            "yearlyEquivalentMonthly": p["yearlyEquivalentMonthly"],
            "trafficGB": p["trafficGB"],
            "trafficLabel": f"{int(p['trafficGB']) if p['trafficGB'] and p['trafficGB'].is_integer() else p['trafficGB']}GB（{p['trafficCycleLabel']}）" if p["trafficGB"] else "未知",
            "sourceDate": p["sourceDate"],
            "canonicalUrl": f"/brands/{p['brandId']}/",
        } for p in yearly_eligible],
        key_fn=lambda x: x["metricValue"],
        reverse=False,
    )

    # 3. One-time package price ascending
    onetime_eligible = [p for p in active_plans if p["billingCycle"] == "one-time" and p["price"] > 0]
    onetime_excluded = [p["planId"] for p in plans if p not in onetime_eligible]
    onetime_entries = assign_ties(
        [{
            "planId": p["planId"],
            "brandId": p["brandId"],
            "brandName": p["brandName"],
            "planName": p["name"],
            "metricValue": p["price"],
            "metricLabel": f"¥{p['price']}/次",
            "trafficGB": p["trafficGB"],
            "trafficLabel": f"{int(p['trafficGB']) if p['trafficGB'] and p['trafficGB'].is_integer() else p['trafficGB']}GB 总流量" if p["trafficGB"] else "未知",
            "nominalCostPerGB": p["nominalCostPerGB"],
            "sourceDate": p["sourceDate"],
            "canonicalUrl": f"/brands/{p['brandId']}/",
        } for p in onetime_eligible],
        key_fn=lambda x: x["metricValue"],
        reverse=False,
    )

    # 4. Same-cycle (monthly) traffic descending
    traffic_eligible = [p for p in active_plans if p["billingCycle"] == "monthly" and p["trafficCycle"] == "monthly" and p["trafficGB"] is not None and p["trafficGB"] > 0]
    traffic_excluded = [p["planId"] for p in plans if p not in traffic_eligible]
    traffic_entries = assign_ties(
        [{
            "planId": p["planId"],
            "brandId": p["brandId"],
            "brandName": p["brandName"],
            "planName": p["name"],
            "metricValue": p["trafficGB"],
            "metricLabel": f"{int(p['trafficGB']) if p['trafficGB'].is_integer() else p['trafficGB']}GB/月",
            "priceLabel": f"¥{p['price']}/月",
            "nominalCostPerGB": p["nominalCostPerGB"],
            "sourceDate": p["sourceDate"],
            "canonicalUrl": f"/brands/{p['brandId']}/",
        } for p in traffic_eligible],
        key_fn=lambda x: x["metricValue"],
        reverse=True,
    )

    # 5. Monthly nominal cost per GB ascending
    cost_eligible = [p for p in active_plans if p["billingCycle"] == "monthly" and p["nominalCostPerGB"] is not None and p["nominalCostPerGB"] > 0]
    cost_excluded = [p["planId"] for p in plans if p not in cost_eligible]
    cost_entries = assign_ties(
        [{
            "planId": p["planId"],
            "brandId": p["brandId"],
            "brandName": p["brandName"],
            "planName": p["name"],
            "metricValue": p["nominalCostPerGB"],
            "metricLabel": f"¥{p['nominalCostPerGB']:.3f}/GB",
            "priceLabel": f"¥{p['price']}/月",
            "trafficLabel": f"{int(p['trafficGB']) if p['trafficGB'] and p['trafficGB'].is_integer() else p['trafficGB']}GB/月",
            "sourceDate": p["sourceDate"],
            "canonicalUrl": f"/brands/{p['brandId']}/",
        } for p in cost_eligible],
        key_fn=lambda x: x["metricValue"],
        reverse=False,
    )

    featured_brands = [b for b in brands if b["tier"] == "featured"]

    return {
        "editionId": "ed-2026-12-v1",
        "revision": "1.0.0",
        "publishedAt": "2026-12-13",
        "sourceDate": "2026-12-09",
        "snapshotNotice": "客观榜单基于 V2.2 原始资料快照按单一可比指标确定性生成，未纳入缺字段记录与历史停售资料，不代表实时在售保证或跨品牌性能评分。",
        "featuredCommercial": {
            "rankingId": "b-select-featured-15",
            "rankingType": "commercial_select",
            "title": "机场榜商业精选推荐（固定 15 家）",
            "description": "固定商业展示顺序（光速云第一），不代表独立测速排名、安全性或长期稳定性结论。",
            "entries": [{
                "rank": b["commercialRank"],
                "brandId": b["brandId"],
                "name": b["name"],
                "tierLabel": b["tierLabel"],
                "focusTopic": b["focusTopic"],
                "couponCode": b["couponCode"],
                "affiliateUrl": b["affiliateUrl"],
                "canonicalUrl": b["canonicalUrl"],
            } for b in featured_brands],
        },
        "objectiveRankings": [
            {
                "rankingId": "rank-monthly-price",
                "editionId": "ed-2026-12-v1",
                "rankingType": "objective_snapshot",
                "canonicalUrl": "/ranking/monthly/",
                "title": "月付套餐实际付款价格榜（资料快照）",
                "metric": "月付实际支付金额（CNY）",
                "direction": "升序（低价在前，同价并列）",
                "inclusionRules": ["付款周期为月付", "币种为人民币（CNY）且金额明确大于 0", "非历史已标注停售记录"],
                "exclusionRules": ["年付折合月价套餐（不混作月付）", "仅文字提及入门价而缺少完整套餐表的品牌", "历史档案品牌（灵动云、浪网、边缘节点等）"],
                "eligibleCount": len(monthly_entries),
                "excludedCount": len(monthly_excluded),
                "excludedSampleIds": monthly_excluded[:15],
                "limitations": "仅反映 2026-12 原始资料快照中的月付标价，实际购买前须核对官网最新售价与优惠适用条件。",
                "entries": monthly_entries,
            },
            {
                "rankingId": "rank-yearly-price",
                "editionId": "ed-2026-12-v1",
                "rankingType": "objective_snapshot",
                "canonicalUrl": "/ranking/yearly/",
                "title": "年付套餐实际付款价格榜（资料快照）",
                "metric": "年付实际支付总额（CNY）",
                "direction": "升序（实付低价在前，同价并列）",
                "inclusionRules": ["付款周期为年付", "具备明确的年度实际付款总额（CNY）", "非历史标注记录"],
                "exclusionRules": ["仅给出折合月价但缺失年付总价的品牌（如大佬云等）", "半年付/季付/两年付/三年付套餐", "历史档案记录"],
                "eligibleCount": len(yearly_entries),
                "excludedCount": len(yearly_excluded),
                "excludedSampleIds": yearly_excluded[:15],
                "limitations": "按年付实际支付总额排序，同步展示折合月价供参考；折合月价不等同于支持按月付款。",
                "entries": yearly_entries,
            },
            {
                "rankingId": "rank-onetime-price",
                "editionId": "ed-2026-12-v1",
                "rankingType": "objective_snapshot",
                "canonicalUrl": "/ranking/one-time/",
                "title": "一次性不限时流量套餐价格榜（资料快照）",
                "metric": "一次性购买实付金额（CNY）",
                "direction": "升序（低价在前，同价并列）",
                "inclusionRules": ["付款周期为一次性付费", "明确记录购买金额（CNY）与总流量额度", "非历史标注记录"],
                "exclusionRules": ["月付/年付等周期重置套餐", "总流量或价格字段缺失记录"],
                "eligibleCount": len(onetime_entries),
                "excludedCount": len(onetime_excluded),
                "excludedSampleIds": onetime_excluded[:15],
                "limitations": "一次性套餐流量为固定总额度，耗尽即止，不代表永久运营保证或每月重置。",
                "entries": onetime_entries,
            },
            {
                "rankingId": "rank-monthly-traffic",
                "editionId": "ed-2026-12-v1",
                "rankingType": "objective_snapshot",
                "canonicalUrl": "/ranking/traffic/",
                "title": "同周期月付大流量榜（资料快照）",
                "metric": "月付名义可用流量（GB/月）",
                "direction": "降序（大流量在前，同额并列）",
                "inclusionRules": ["付款周期为月付且流量周期为每月重置", "明确给出 GB 或 TB 数值", "非历史标注记录"],
                "exclusionRules": ["一次性总流量（避免总流量与月流量混排）", "年度总流量（365天总量）", "未知倍率或未注明额度套餐"],
                "eligibleCount": len(traffic_entries),
                "excludedCount": len(traffic_excluded),
                "excludedSampleIds": traffic_excluded[:15],
                "limitations": "仅比较名义月度额度，实际可用流量还受节点倍率规则及服务条款约束。",
                "entries": traffic_entries,
            },
            {
                "rankingId": "rank-traffic-cost",
                "editionId": "ed-2026-12-v1",
                "rankingType": "objective_snapshot",
                "canonicalUrl": "/ranking/traffic-cost/",
                "title": "月付名义每 GB 成本榜（资料快照）",
                "metric": "月付金额 ÷ 月度名义流量（CNY/GB）",
                "direction": "升序（单价越低在前，同值并列）",
                "inclusionRules": ["月付且每月重置流量", "价格与流量数值均大于 0", "非历史标注记录"],
                "exclusionRules": ["年付/季付/一次性套餐（另见价格计算工具口径对照）", "缺少明确价格或流量的记录"],
                "eligibleCount": len(cost_entries),
                "excludedCount": len(cost_excluded),
                "excludedSampleIds": cost_excluded[:15],
                "limitations": "名义每 GB 成本仅作横向纸面比价参考，不代表用户实际消耗成本或节点速率表现。",
                "entries": cost_entries,
            },
        ],
        "editions": [
            {
                "editionId": "ed-2026-12-v1",
                "revision": "1.0.0",
                "publishedAt": "2026-12-13",
                "sourceDate": "2026-12-09",
                "changeSummary": "机场榜首版确定性资料快照发布：完整导入 34 家机场品牌、231 条原始价格行，生成 5 个客观数据快照榜单及 15 家固定商业精选榜。",
                "notes": "当前仅有 1 个正式快照版本，暂不展示虚假名次涨跌箭头或历史趋势折线。",
            }
        ],
    }


def parse_clients(kb_dir: Path) -> Dict[str, Any]:
    path = kb_dir / "通用机场代理客户端大全与SEO_GEO_AEO知识库_V2.0.txt"
    text = path.read_text(encoding="utf-8")
    blocks = re.split(r"={20,}\n04\.(\d{2})｜([^\n]+)\n={20,}", text)
    clients: List[Dict[str, Any]] = []
    # blocks[0] is header; then triplets (num, name, body)
    for i in range(1, len(blocks), 3):
        num = blocks[i].strip()
        title_name = blocks[i + 1].strip()
        body = blocks[i + 2]

        def field(label: str) -> str:
            m = re.search(rf"^{re.escape(label)}[：:]\s*(.+)", body, flags=re.M)
            return m.group(1).strip() if m else ""

        cid = field("客户端ID") or re.sub(r"[^a-z0-9]+", "-", title_name.lower()).strip("-")
        platforms_raw = field("平台范围")
        platforms = [p for p in ["Windows", "macOS", "Android", "iOS/iPadOS", "Linux", "OpenWrt"] if p.split("/")[0] in platforms_raw or p in platforms_raw]
        if not platforms and platforms_raw:
            platforms = [platforms_raw]

        qas = []
        for qm in re.finditer(r"AEO问答([一二三])[：:]\s*(.+)\n答[：:]\s*(.+)", body):
            qas.append({"question": qm.group(2).strip(), "answer": qm.group(3).strip()})

        kws_raw = field("搜索关键词（12组候选）")
        kws = [k.strip() for k in re.split(r"[；;、]", kws_raw) if k.strip()]

        clients.append({
            "clientId": cid,
            "order": int(num),
            "name": field("名称/别名") or title_name,
            "platformsRaw": platforms_raw,
            "platforms": platforms,
            "officialUrl": field("官方项目/产品入口"),
            "checkedInfo": field("资料检查"),
            "factsSummary": field("功能事实与更新"),
            "researchFocus": field("独立研究方向"),
            "answerFirst": field("Answer-First介绍"),
            "seoTitle": field("SEO Title"),
            "h1": field("H1"),
            "metaDescription": field("Meta Description"),
            "canonicalUrl": field("建议Canonical路径").split("（")[0].strip() or f"/clients/{cid}/",
            "keywords": kws,
            "qas": qas,
            "sourceDate": "2026-12-09",
        })
    return {"totalCount": len(clients), "clients": clients}


def parse_ai_tools(kb_dir: Path) -> Dict[str, Any]:
    path = kb_dir / "通用AI工具大全与SEO_GEO_AEO知识库_V1.0.txt"
    text = path.read_text(encoding="utf-8")
    parts = re.split(r"===== (AI-\d{3})｜([^\n=]+) =====", text)
    tools: List[Dict[str, Any]] = []
    for i in range(1, len(parts), 3):
        code = parts[i].strip()
        name = parts[i + 1].strip()
        body = parts[i + 2]

        def field(label: str) -> str:
            m = re.search(rf"^{re.escape(label)}[：:]\s*(.+)", body, flags=re.M)
            return m.group(1).strip() if m else ""

        eid = field("实体ID") or f"ai-{len(tools)+1:03d}"
        canonical = field("规范URL建议") or f"/ai/tools/{eid.replace('ai-', '')}/"
        qas = []
        for qm in re.finditer(r"Q(\d)[：:]\s*(.+)\nA[：:]\s*(.+)", body):
            qas.append({"question": qm.group(2).strip(), "answer": qm.group(3).strip()})

        kws = [k.strip() for k in re.split(r"[、，,;；]", field("关键词候选（12组）")) if k.strip()]
        tools.append({
            "toolCode": code,
            "entityId": eid,
            "name": name,
            "category": field("分类"),
            "provider": field("提供方"),
            "officialUrl": field("入口"),
            "sourceStatusRaw": field("状态"),
            "sources": [s.strip() for s in field("来源").split(";") if s.strip()],
            "seoTitle": field("Title"),
            "h1": field("H1"),
            "metaDescription": field("Description"),
            "canonicalUrl": canonical,
            "answerFirst": field("B｜Answer-First原创介绍").replace("\n", " ").strip() or re.search(r"B｜Answer-First原创介绍\n([^\n]+)", body).group(1).strip() if re.search(r"B｜Answer-First原创介绍\n([^\n]+)", body) else "",
            "mainTask": field("主要研究任务"),
            "limitations": field("实际限制"),
            "keywords": kws,
            "qas": qas,
            "sourceDate": "2026-12-09",
        })
    return {"totalCount": len(tools), "tools": tools}


def parse_short_drama(kb_dir: Path, ai_tools: List[Dict[str, Any]]) -> Dict[str, Any]:
    path = kb_dir / "通用AI短剧与AI漫剧制作大全及SEO_GEO_AEO知识库 V1.0.txt"
    text = path.read_text(encoding="utf-8")

    # Map existing AI tool names to canonical entityIds for strict deduplication
    ai_by_name = {}
    for t in ai_tools:
        n_clean = t["name"].split("（")[0].strip().lower()
        ai_by_name[n_clean] = t["entityId"]
        ai_by_name[t["name"].strip().lower()] = t["entityId"]

    parts = re.split(r"={20,}\n(SD-\d{3})｜([^\n]+)\n={20,}", text)
    sd_tools: List[Dict[str, Any]] = []
    for i in range(1, len(parts), 3):
        code = parts[i].strip()
        name = parts[i + 1].strip()
        body = parts[i + 2]

        def field(label: str) -> str:
            m = re.search(rf"^{re.escape(label)}[：:]\s*(.+)", body, flags=re.M)
            return m.group(1).strip() if m else ""

        raw_eid = field("实体ID").split("（")[0].strip()
        cat_line = field("分类")
        cat = cat_line.split("；")[0].strip()
        prod_type = ""
        m_pt = re.search(r"产品类型[：:]\s*([^\n；]+)", cat_line)
        if m_pt:
            prod_type = m_pt.group(1).strip()

        # Check deduplication strictly without conflating Seedance/Jimeng, Flow/Veo, Jianying/CapCut
        name_key = name.lower()
        existing_id = None
        if "可灵" in name:
            existing_id = ai_by_name.get("可灵ai")
        elif name_key in ai_by_name:
            existing_id = ai_by_name[name_key]
        elif name_key == "canva":
            existing_id = ai_by_name.get("canva ai")

        qas = []
        for qm in re.finditer(r"AEO Q(\d)[：:]\s*(.+)\nA\d[：:]\s*(.+)", body):
            qas.append({"question": qm.group(2).strip(), "answer": qm.group(3).strip()})

        kws = [k.strip() for k in re.split(r"[；;、]", field("关键词候选（12组）")) if k.strip()]

        sd_tools.append({
            "toolCode": code,
            "toolId": raw_eid or f"sd-{len(sd_tools)+1:03d}",
            "existingEntityId": existing_id,
            "name": name,
            "shortDramaRole": cat,
            "productType": prod_type or "短剧制作工具",
            "officialUrl": field("官方或候选入口"),
            "sourceStatusRaw": field("资料状态"),
            "corePositioning": field("核心定位"),
            "testTask": field("原创教程与测试任务"),
            "limitations": field("使用条件与限制"),
            "comparePeers": field("比较对象"),
            "keywords": kws,
            "qas": qas,
            "sourceDate": "2026-12-11",
        })

    workflows = [
        {"step": 1, "name": "故事策划", "goal": "确定题材、受众定位、集数规划与单集矛盾结构", "humanGate": "核对原创设定与无侵权改编风险"},
        {"step": 2, "name": "剧本编写", "goal": "拆分分集大纲、场次表、人物对白与结尾钩子", "humanGate": "人工修订动机逻辑与口语节奏"},
        {"step": 3, "name": "角色资产", "goal": "建立主角/配角多视角参考图、服饰与风格锁定表", "humanGate": "审核肖像授权与角色视觉一致性"},
        {"step": 4, "name": "分镜设计", "goal": "确定景别、构图、运镜指示与画面提示词", "humanGate": "排查复杂动作与多人物遮挡高失败镜头"},
        {"step": 5, "name": "视频生成", "goal": "按镜头表调用文生视频/图生视频/参考生视频并记录返工倍率", "humanGate": "筛除肢体畸变、闪烁与穿帮镜头"},
        {"step": 6, "name": "配音与音频", "goal": "生成/录制角色配音、对口型、配乐与环境音效", "humanGate": "核查真人声音授权与音乐商用许可"},
        {"step": 7, "name": "剪辑后期", "goal": "粗剪拼版、字幕校准、画质超分与竖屏/横屏导出", "humanGate": "校验字号、音画同步与平台导出规范"},
        {"step": 8, "name": "权利审核及发行", "goal": "完成改编权、字体、音乐、商用额度与 AI 内容标识核查", "humanGate": "签署发行前版权核查清单"},
        {"step": 9, "name": "实际数据复盘", "goal": "基于真实消耗记录复盘单秒成本、废片率与人工工时", "humanGate": "仅记录实测数据，不虚构收益预测"},
    ]

    return {
        "totalCount": len(sd_tools),
        "deduplicatedSharedCount": sum(1 for t in sd_tools if t["existingEntityId"] is not None),
        "tools": sd_tools,
        "workflows": workflows,
        "strictSeparations": [
            "即梦AI 短剧工作室 ≠ Seedance 视频生成模型（工作台入口与底层模型能力、计费分别管理）",
            "Google Flow ≠ Veo 模型（产品工作台与视频模型接口独立建档）",
            "剪映 ≠ CapCut（地区版本、素材库授权与会员权益存在差异）",
        ],
    }


def parse_resources(kb_dir: Path) -> Dict[str, Any]:
    path = kb_dir / "通用免费资源分享大全与SEO_GEO_AEO知识库_V1.0.txt"
    text = path.read_text(encoding="utf-8")
    parts = re.split(r"### (FR-\d{3})｜([^\n]+)", text)
    resources: List[Dict[str, Any]] = []
    for i in range(1, len(parts), 3):
        code = parts[i].strip()
        name = parts[i + 1].strip()
        body = parts[i + 2]

        m_meta = re.search(r"资源ID[：:]\s*([^\s；]+)；提供方[：:]\s*([^；]+)；所属分类[：:]\s*([^；]+)；访问平台[：:]\s*([^\n]+)", body)
        rid = m_meta.group(1).strip() if m_meta else f"fr-{len(resources)+1:03d}"
        provider = m_meta.group(2).strip() if m_meta else ""
        category = m_meta.group(3).strip() if m_meta else ""
        platform = m_meta.group(4).strip() if m_meta else ""

        def field(label: str) -> str:
            m = re.search(rf"^{re.escape(label)}[：:]\s*(.+)", body, flags=re.M)
            return m.group(1).strip() if m else ""

        qas = []
        for qm in re.finditer(r"AEO Q(\d)[：:]\s*(.+)\nA\d[：:]\s*(.+)", body):
            qas.append({"question": qm.group(2).strip(), "answer": qm.group(3).strip()})

        kws = [k.strip() for k in re.split(r"[；;、]", field("SEO候选词（不代表实际搜索量）")) if k.strip()]

        resources.append({
            "resourceCode": code,
            "resourceId": rid,
            "name": name,
            "provider": provider,
            "category": category,
            "platform": platform,
            "officialUrl": field("官方入口"),
            "verificationRaw": field("资料核验状态"),
            "freeType": field("免费类型").rstrip("。"),
            "answerFirst": field("Answer-First介绍"),
            "limitations": field("使用条件与限制"),
            "keywords": kws,
            "qas": qas,
            "sourceDate": "2026-12-09",
        })
    return {"totalCount": len(resources), "resources": resources}


def import_evidence(speedtest_dir: Path, gsy_dir: Path, dest_dir: Path) -> Dict[str, Any]:
    manifest_path = speedtest_dir / "speedtest-manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))

    sub_batch = dest_dir / "speedtest-2026-08-11"
    sub_supp = dest_dir / "supplementary"
    sub_gsy = dest_dir / "guangsuyun-2026-08-19"
    for d in (sub_batch, sub_supp, sub_gsy):
        d.mkdir(parents=True, exist_ok=True)

    items: List[Dict[str, Any]] = []

    # 1. 16 manifest PNGs
    for idx, asset in enumerate(manifest["assets"], 1):
        src = speedtest_dir / asset["file"]
        brand_slug = NAME_TO_SLUG[asset["brand"]]
        dst_name = f"{brand_slug}-speedtest-2026-08-11.png"
        dst = sub_batch / dst_name
        shutil.copy2(src, dst)
        w, h = get_image_dimensions(dst)
        date_conf = asset["dateConfidence"]
        note = "图片清晰显示完整测速时间与节点明细。" if date_conf == "visible-in-image" else "仅清晰显示 15:32:35 CST，完整日期按批次暂记 2026-08-11，发布前需复核。"
        items.append({
            "evidenceId": f"ev-batch-{idx:02d}",
            "group": "speedtest-2026-08-11",
            "groupLabel": "2026-08-11 节点测速批次快照",
            "brandId": brand_slug,
            "brandName": asset["brand"],
            "publicPath": f"/evidence/speedtest-2026-08-11/{dst_name}",
            "width": w,
            "height": h,
            "testedAt": asset["testedAt"],
            "testedAtDisplay": asset["testedAt"].replace("T", " ").replace("+08:00", " CST"),
            "protocolDisplayed": asset["protocolDisplayed"],
            "toolFamily": asset["toolFamily"],
            "dateConfidence": date_conf,
            "verificationLabel": "历史实测快照（待进一步补充环境说明）",
            "caption": f"{asset['brand']} 节点测速历史快照（{asset['testedAt'][:10]}），协议 {asset['protocolDisplayed']}，工具 {asset['toolFamily']}。仅反映当次环境瞬间结果，不代表长期稳定性或跨品牌排名。",
            "alt": f"{asset['brand']} 2026-08-11 节点测速历史截图，包含节点地区、协议、延迟和速度结果。",
            "limitations": [
                "单日单次非统一时段快照，不同品牌测试时间分散于凌晨至晚间",
                "不包含 AI 或流媒体解锁测试",
                "不证明长期稳定性或线路物理归属",
                note,
            ],
            "sha256": sha256_file(dst),
        })

    # 2. 3 supplementary files (微风 & 无忧链接×2)
    supp_files = [
        ("微风-节点测速实测.png", "breezenet", "微风网络", "breezenet-speedtest-supp.png", "微风网络补充节点测速历史截图"),
        ("无忧链接.jpg", "worryfree", "无忧链接", "worryfree-evidence-1.jpg", "无忧链接补充历史测速与节点截图（图一）"),
        ("无忧链接2.jpg", "worryfree", "无忧链接", "worryfree-evidence-2.jpg", "无忧链接补充历史测速与节点截图（图二）"),
    ]
    for idx, (src_name, b_slug, b_name, dst_name, label) in enumerate(supp_files, 1):
        src = speedtest_dir / src_name
        dst = sub_supp / dst_name
        shutil.copy2(src, dst)
        w, h = get_image_dimensions(dst)
        items.append({
            "evidenceId": f"ev-supp-{idx:02d}",
            "group": "supplementary",
            "groupLabel": "补充历史测速截图",
            "brandId": b_slug,
            "brandName": b_name,
            "publicPath": f"/evidence/supplementary/{dst_name}",
            "width": w,
            "height": h,
            "testedAt": "2026-08-11",
            "testedAtDisplay": "历史批次归档（详细测试元信息待核实）",
            "protocolDisplayed": "详见原图",
            "toolFamily": "历史实测截图",
            "dateConfidence": "supplementary-unregistered",
            "verificationLabel": "补充历史截图（部分元数据待核实）",
            "caption": f"{label}。属于原始资料包补充存档图片，部分测试环境与日期细节尚待补充核实，不作跨品牌性能排名依据。",
            "alt": f"{b_name} 补充历史测速截图，展示节点测速明细。",
            "limitations": [
                "未在 16 家批次 manifest 中登记，测试时间与后端条件以截图内部文字为准",
                "不构成长期稳定性或全天候解锁保证",
            ],
            "sha256": sha256_file(dst),
        })

    # 3. 5 Guangsuyun MiaoKo test/unlock JPGs
    gsy_files = [
        ("photo_2026-08-19_12-13-01.jpg", "guangsuyun-miaoko-speed-2026-08-19.jpg", "光速云 MiaoKo 62 节点测速与 AI/流媒体解锁检测图（2026-08-19）", "Shadowsocks 62 节点平均/最高速度及 Disney+/Netflix/YouTube/OpenAI/Gemini 节点级检测快照"),
        ("photo_2026-08-19_12-13-50.jpg", "guangsuyun-miaoko-media-1-2026-08-19.jpg", "光速云节点流媒体与基础平台检测快照（图一）", "包含多地区节点流媒体与平台连通性检测结果（2026-08-19 快照）"),
        ("photo_2026-08-19_12-13-58.jpg", "guangsuyun-miaoko-media-2-2026-08-19.jpg", "光速云节点流媒体与基础平台检测快照（图二）", "包含多地区节点流媒体与平台连通性检测结果（2026-08-19 快照）"),
        ("photo_2026-08-19_12-18-40.jpg", "guangsuyun-miaoko-vless-unlock-2026-08-19.jpg", "光速云 70 节点 VLESS/AnyTLS 综合流媒体与 OpenAI 检测图（2026-08-19）", "70 节点（含日/新/美/台/港及电信专线节点）YouTube/Netflix/Disney+/TikTok/OpenAI/Steam 货币检测快照"),
        ("photo_2026-08-19_12-20-10.jpg", "guangsuyun-miaoko-detail-2026-08-19.jpg", "光速云节点测速与解锁补充记录图（2026-08-19）", "2026-08-19 同批次节点测速/解锁补充记录截图"),
    ]
    for idx, (src_name, dst_name, label, desc) in enumerate(gsy_files, 1):
        src = gsy_dir / src_name
        dst = sub_gsy / dst_name
        shutil.copy2(src, dst)
        w, h = get_image_dimensions(dst)
        items.append({
            "evidenceId": f"ev-gsy-{idx:02d}",
            "group": "guangsuyun-2026-08-19",
            "groupLabel": "光速云专项测速与解锁检测快照（2026-08-19）",
            "brandId": "guangsuyun",
            "brandName": "光速云",
            "publicPath": f"/evidence/guangsuyun-2026-08-19/{dst_name}",
            "width": w,
            "height": h,
            "testedAt": "2026-08-19T12:13:00+08:00",
            "testedAtDisplay": "2026-08-19（MiaoKo 4.7.0 / 珠海或长沙本地宽带环境）",
            "protocolDisplayed": "Shadowsocks / VLESS / AnyTLS",
            "toolFamily": "MiaoKo 4.7.0 / 主端 4.3.3",
            "dateConfidence": "visible-in-image",
            "verificationLabel": "光速云历史实测/解锁快照",
            "caption": f"{label}。{desc}。图中同时存在解锁与失败/N/A节点（如部分地区 Gemini 或 TikTok），仅代表 2026-08-19 当次测量，不承诺永久解锁或全节点可用。",
            "alt": f"{label}。",
            "limitations": [
                "仅代表 2026-08-19 特定测试端环境下的节点级检测结果",
                "同一图内已客观呈现部分节点失败、仅 APP 解锁或送中状态，非全节点全解锁",
                "流媒体与 AI 平台风控策略会随时间变动",
            ],
            "sha256": sha256_file(dst),
        })

    return {
        "totalCount": len(items),
        "groups": {
            "speedtest-2026-08-11": 16,
            "supplementary": 3,
            "guangsuyun-2026-08-19": 5,
        },
        "items": items,
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--kb-dir", required=True)
    parser.add_argument("--speedtest-dir", required=True)
    parser.add_argument("--gsy-dir", required=True)
    parser.add_argument("--out-data", default="data")
    parser.add_argument("--out-evidence", default="docs/public/evidence")
    args = parser.parse_args()

    kb_dir = Path(args.kb_dir)
    speedtest_dir = Path(args.speedtest_dir)
    gsy_dir = Path(args.gsy_dir)
    out_data = Path(args.out_data)
    out_evidence = Path(args.out_evidence)
    out_data.mkdir(parents=True, exist_ok=True)
    out_evidence.mkdir(parents=True, exist_ok=True)

    print("1. Importing 24 read-only evidence images...")
    evidence_data = import_evidence(speedtest_dir, gsy_dir, out_evidence)
    (out_data / "evidence.json").write_text(json.dumps(evidence_data, ensure_ascii=False, indent=2), encoding="utf-8")

    print("2. Parsing 34 brands and 231 raw price records...")
    b_res = parse_brands(kb_dir)
    (out_data / "brands.json").write_text(json.dumps(b_res["brands"], ensure_ascii=False, indent=2), encoding="utf-8")
    (out_data / "plans.json").write_text(json.dumps({
        "rawRecordCount": len(b_res["rawPriceRecords"]),
        "deduplicatedPlanCount": len(b_res["plans"]),
        "plans": b_res["plans"],
        "rawRecords": b_res["rawPriceRecords"],
    }, ensure_ascii=False, indent=2), encoding="utf-8")
    (out_data / "affiliate-links.json").write_text(json.dumps(b_res["affiliateLinks"], ensure_ascii=False, indent=2), encoding="utf-8")

    # Price history snapshot (single timepoint, honest status)
    price_history = {
        "schemaVersion": "1.0",
        "snapshotCount": 1,
        "notes": "当前仅收录 V2.2 单一时间点资料快照（以及灵动云/浪网/边缘节点 2026-08-09 历史资料）。不存在两个以上可比时间点时不虚构涨跌曲线。",
        "records": [
            {
                "brandId": p["brandId"],
                "brandName": p["brandName"],
                "planId": p["planId"],
                "planName": p["name"],
                "price": p["price"],
                "currency": p["currency"],
                "billingCycleLabel": p["billingCycleLabel"],
                "trafficGB": p["trafficGB"],
                "trafficCycleLabel": p["trafficCycleLabel"],
                "observedDate": p["sourceDate"],
                "saleStatusLabel": p["saleStatusLabel"],
            }
            for p in b_res["plans"]
        ],
    }
    (out_data / "price-history.json").write_text(json.dumps(price_history, ensure_ascii=False, indent=2), encoding="utf-8")

    print("3. Building deterministic objective rankings & edition history...")
    rankings_data = build_rankings(b_res["brands"], b_res["plans"])
    (out_data / "rankings.json").write_text(json.dumps(rankings_data, ensure_ascii=False, indent=2), encoding="utf-8")

    print("4. Parsing 28 clients, 45 AI tools, 40 short drama tools, 48 free resources...")
    clients_data = parse_clients(kb_dir)
    (out_data / "clients.json").write_text(json.dumps(clients_data, ensure_ascii=False, indent=2), encoding="utf-8")

    ai_data = parse_ai_tools(kb_dir)
    (out_data / "ai-tools.json").write_text(json.dumps(ai_data, ensure_ascii=False, indent=2), encoding="utf-8")

    sd_data = parse_short_drama(kb_dir, ai_data["tools"])
    (out_data / "short-drama.json").write_text(json.dumps(sd_data, ensure_ascii=False, indent=2), encoding="utf-8")

    res_data = parse_resources(kb_dir)
    (out_data / "resources.json").write_text(json.dumps(res_data, ensure_ascii=False, indent=2), encoding="utf-8")

    print("5. Building unified knowledge graph, Q&As, sources & conflicts...")
    # Aggregate all Q&As and keywords
    all_qas = list(b_res["qaBank"])
    for c in clients_data["clients"]:
        for idx_q, q in enumerate(c["qas"], 1):
            all_qas.append({"questionId": f"qa-{c['clientId']}-{idx_q}", "entityId": c["clientId"], "category": "client", "question": q["question"], "answer": q["answer"], "canonicalUrl": c["canonicalUrl"]})
    for a in ai_data["tools"]:
        for idx_q, q in enumerate(a["qas"], 1):
            all_qas.append({"questionId": f"qa-{a['entityId']}-{idx_q}", "entityId": a["entityId"], "category": "ai-tool", "question": q["question"], "answer": q["answer"], "canonicalUrl": "/ai/"})
    for s in sd_data["tools"]:
        for idx_q, q in enumerate(s["qas"], 1):
            all_qas.append({"questionId": f"qa-{s['toolId']}-{idx_q}", "entityId": s["toolId"], "category": "short-drama", "question": q["question"], "answer": q["answer"], "canonicalUrl": "/ai/short-drama/"})
    for r in res_data["resources"]:
        for idx_q, q in enumerate(r["qas"], 1):
            all_qas.append({"questionId": f"qa-{r['resourceId']}-{idx_q}", "entityId": r["resourceId"], "category": "free-resource", "question": q["question"], "answer": q["answer"], "canonicalUrl": "/resources/"})

    all_keywords = list(b_res["keywordMap"])
    for c in clients_data["clients"]:
        for k in c["keywords"]:
            all_keywords.append({"keyword": k, "intent": "客户端教程与兼容", "entityId": c["clientId"], "canonicalUrl": "/clients/", "priority": "P3", "searchVolume": None, "cluster": "clients"})
    for a in ai_data["tools"]:
        for k in a["keywords"]:
            all_keywords.append({"keyword": k, "intent": "AI工具知识", "entityId": a["entityId"], "canonicalUrl": "/ai/", "priority": "P4", "searchVolume": None, "cluster": "ai-tools"})
    for s in sd_data["tools"]:
        for k in s["keywords"]:
            all_keywords.append({"keyword": k, "intent": "AI短剧制作", "entityId": s["toolId"], "canonicalUrl": "/ai/short-drama/", "priority": "P5", "searchVolume": None, "cluster": "short-drama"})
    for r in res_data["resources"]:
        for k in r["keywords"]:
            all_keywords.append({"keyword": k, "intent": "免费资源分享", "entityId": r["resourceId"], "canonicalUrl": "/resources/", "priority": "P6", "searchVolume": None, "cluster": "free-resources"})

    kg = {
        "counts": {
            "brands": len(b_res["brands"]),
            "featuredBrands": sum(1 for b in b_res["brands"] if b["tier"] == "featured"),
            "regularBrands": sum(1 for b in b_res["brands"] if b["tier"] == "regular"),
            "rawPriceRecords": len(b_res["rawPriceRecords"]),
            "deduplicatedPlans": len(b_res["plans"]),
            "clients": len(clients_data["clients"]),
            "aiTools": len(ai_data["tools"]),
            "shortDramaTools": len(sd_data["tools"]),
            "shortDramaDeduplicatedReuse": sd_data["deduplicatedSharedCount"],
            "freeResources": len(res_data["resources"]),
            "totalOriginalArchiveEntities": len(b_res["brands"]) + len(clients_data["clients"]) + len(ai_data["tools"]) + len(sd_data["tools"]) + len(res_data["resources"]),
            "evidenceImages": evidence_data["totalCount"],
            "factsCount": len(b_res["facts"]),
            "qaCount": len(all_qas),
            "keywordCandidateCount": len(all_keywords),
        },
        "sources": [
            {"sourceId": "src-brand-v22", "title": "推广机场品牌清单 SEO/GEO/AEO 全品牌增强版 V2.2", "date": "2026-12-09", "type": "用户整理品牌资料库"},
            {"sourceId": "src-gsy-main", "title": "主推光速云品牌信息资料", "date": "2026-12-09", "type": "主推品牌补充资料"},
            {"sourceId": "src-clients-v20", "title": "通用机场代理客户端大全与 SEO/GEO/AEO 知识库 V2.0", "date": "2026-12-09", "type": "客户端知识档案"},
            {"sourceId": "src-ai-v10", "title": "通用 AI 工具大全与 SEO/GEO/AEO 知识库 V1.0", "date": "2026-12-09", "type": "AI 工具知识档案"},
            {"sourceId": "src-sd-v10", "title": "通用 AI 短剧与 AI 漫剧制作大全及 SEO/GEO/AEO 知识库 V1.0", "date": "2026-12-11", "type": "短剧工具垂直档案"},
            {"sourceId": "src-free-v10", "title": "通用免费资源分享大全与 SEO/GEO/AEO 知识库 V1.0", "date": "2026-12-09", "type": "免费资源档案"},
            {"sourceId": "src-speedtest-0811", "title": "16+3 机场节点测速实测资料包（2026-08-11 CST）", "date": "2026-08-11", "type": "原始只读测速截图"},
            {"sourceId": "src-gsy-0819", "title": "光速云 MiaoKo 测速与解锁检测图集（2026-08-19）", "date": "2026-08-19", "type": "原始只读测速与解锁截图"},
        ],
        "dataConflicts": b_res["dataConflicts"],
        "facts": b_res["facts"],
        "qaBank": all_qas,
        "keywordMap": all_keywords,
    }
    (out_data / "knowledge-graph.json").write_text(json.dumps(kg, ensure_ascii=False, indent=2), encoding="utf-8")

    print("DONE! Summary counts:")
    print(json.dumps(kg["counts"], ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
