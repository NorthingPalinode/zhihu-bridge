import type { FactItem, InsightItem, ProjectData, SourceFile } from "../mock/store";

const ringConnSources: SourceFile[] = [
  {
    id: "rc-s1",
    name: "FDA_510k_K260490_Ninenovo_RingConn_Official.pdf",
    size: "605.6 KB",
    type: "PDF",
    status: "parsed",
    content: `[官方原件节选 · 来源：https://www.accessdata.fda.gov/cdrh_docs/pdf26/K260490.pdf · 原文件 24,017 字符]

U.S. Food & Drug Administration (CDRH) — 510(k) Clearance & Summary
Re: K260490 | Dated: October 2, 2026
Submitter: Shenzhen Ninenovo Technology Limited (Shenzhen, 518055, China)
Trade/Device Name: Ninenovo Blood Oxygen Ring (BORMB-01-6, BORMB-01-7, BORMB-01-8, BORMB-01-9, BORMB-01-10, BORMB-01-11, BORMB-01-12, BORMB-01-13, BORMB-01-14)
Regulation: 21 CFR 870.2700 | Oximeter | Class II | Product Code: DQA | Prescription (NOT OTC)

Indications for Use:
The Ninenovo Blood Oxygen Ring is a wireless, non-invasive, and stand-alone pulse oximeter intended to be used for spot-check and/or continuous data collection of oxygen saturation of arterial hemoglobin (SpO2) and pulse rate (PR) through the index finger in adult patients. It can be used in hospitals and home environments for up to twelve hours in non-motion and well perfused conditions. It is not intended for single-use and out-of-hospital transport use and does not have alarms.
- Not for life-supporting or life-sustaining, not for implant.
- Does not support the measurement in the condition of low perfusion.
- FDA Warning: Device labeling must be truthful and not misleading (21 CFR 807.97 Misbranding by reference to premarket notification).

Hardware & Performance Specs (510(k) Summary):
- Ring Sizes: Inner diameter 16.5 mm ~ 23.1 mm × Width 7.8 mm (US Sizes 6–14).
- Contacting Materials: Outer: titanium alloy; Inner: epoxy resin (ISO 10993-1 Cytotoxicity, Skin Sensitization, Skin Irritation).
- Measurement Wavelength: Red 660 nm ± 10 nm; Infrared 940 nm ± 20 nm (Reflective Light).
- Interface & Battery: Bluetooth 5.2 BLE; 3.7 V Lithium Battery; 5 V DC (minimum).
- IP Classification: Smart Ring: IP68; Charge case: IP22.
- SpO2 Range & Accuracy: 70%–100% (±2% overall; 70%–80%: ±3%; 80%–100%: ±2%; 0%–69%: not defined), ISO 80601-2-61.
- PR Range & Accuracy: 30 to 240 bpm (±2 bpm or ±2%, whichever is greater).
- Operating Temp: 5°C to 40°C; Normal Service Life: 2 Years (537 battery cycles tested).
- Clinical Data: 19 healthy adult volunteer subjects (ages 18–45 yr, Fitzpatrick Types I–VI), 475 paired SpO2/SaO2 observations vs CO-Oximetry, Arms < 3% over 70%–100% SaO2 during steady-state non-motion conditions.`,
  },
  {
    id: "rc-s2",
    name: "RingConn_Official_Regulatory_Compliance.pdf",
    size: "1001.8 KB",
    type: "PDF",
    status: "parsed",
    content: `[官方原件节选 · 来源：https://cdn.shopify.com/s/files/1/0850/1769/0420/files/RingConn_regulatory.pdf?v=1741142113（RingConn 官网 /pages/user-manual 直链）· 原文件 20,771 字符]

Shenzhen Ninenovo Technology Limited — Official Regulatory & Compliance Notice:
- EU Radio Equipment Directive: Hereby, Shenzhen Ninenovo Technology Limited declares that the radio equipment type Smart Health Monitoring Ring is in compliance with Directive 2014/53/EU. Full EU Declaration of Conformity: https://ringconn.com/pages/euro-compliance
- EMC Directive: Meets the essential requirements of the Electromagnetic Compatibility Directive (2014/30/EU).
- FCC RF Exposure & Part 15: Designed not to exceed emission limits for exposure to RF energy set by the Federal Communications Commission. Must not be co-located or operating in conjunction with any other antenna or transmitter.
- ISED Canada (IC): Contains licence-exempt transmitter(s)/receiver(s) complying with Innovation, Science and Economic Development Canada's licence-exempt RSS(s).
- WEEE / Battery Recycling: Dispose separately from household trash in accordance with local laws and regulations.`,
  },
  {
    id: "rc-s3",
    name: "【模拟待审广告初稿】出海预热营销文案_非官方原件.docx",
    size: "1.5 KB",
    type: "DOCX",
    status: "parsed",
    content: `【模拟内部待审广告初稿 — 非 RingConn 官方发布文件】
说明：本文件为模拟运营团队撰写的待审出海广告初稿，故意包含常见违规表述，用于演示系统如何依据同目录下的 U.S. FDA K260490 官方原件与 RingConn 官方合规 PDF 进行事实核查与合规拦截。

标题候选：全球第一智能血氧戒指！FDA 全面认证医疗级诊断神器，整套设备（含充电盒）IP68 深度防水，免处方开箱即用！
卖点 1：已获美国 FDA 510(k) K260490 认证，直接用于居家全天候医疗级诊断睡眠呼吸暂停、预警心血管疾病，带实时危险警报。
卖点 2：全套戒指与充电仓均达到 IP68 级防护，钛合金外壳，支持低灌注与剧烈运动下精准血氧诊断，电池终身免衰减。`,
  },
];

const ringConnFacts: FactItem[] = [
  {
    id: "rc-f-ip",
    kind: "conflict",
    label: "整机与充电盒防护等级冲突",
    value: "戒指 IP68 / 充电盒仅 IP22 vs 整套（含充电盒）IP68 深度防水",
    source: "FDA_510k_K260490_Ninenovo_RingConn_Official.pdf / 【模拟待审广告初稿】出海预热营销文案_非官方原件.docx",
    status: "pending",
    why: "U.S. FDA K260490 官方 510(k) Summary 第 8 页明确写明 Smart Ring 为 IP68，但 Charge case 仅为 IP22，初稿写成“整套含充电盒 IP68”会引发进水客诉与 FTC 虚假宣传风险。",
    options: [
      {
        id: "rc-ip-split",
        label: "严格区分：戒指本体 IP68 · 充电盒 IP22（请勿浸水）",
        value: "Smart Ring: IP68 water resistance; Charging Case: IP22 (keep case dry)",
        source: "FDA_510k_K260490_Ninenovo_RingConn_Official.pdf",
        recommended: true,
      },
      {
        id: "rc-ip-ring-only",
        label: "仅标注戒指本体 IP68，不提充电盒防水",
        value: "Smart Ring rated IP68 for everyday water exposure",
        source: "FDA_510k_K260490_Ninenovo_RingConn_Official.pdf",
      },
    ],
    selectedOption: null,
  },
  {
    id: "rc-f-fda-scope",
    kind: "conflict",
    label: "FDA K260490 适用范围与处方属性冲突",
    value: "Class II 处方级静息 SpO2/PR 采集（无警报、12h 内） vs 免处方医疗级诊断神器（带实时警报）",
    source: "FDA_510k_K260490_Ninenovo_RingConn_Official.pdf / 【模拟待审广告初稿】出海预热营销文案_非官方原件.docx",
    status: "pending",
    why: "FDA K260490 原件第 3–5 页白纸黑字注明 Prescription（处方）、non-motion & well perfused、no alarms、not for low perfusion，且警告 21 CFR 807.97 禁止借 510(k) 夸大宣传。",
    options: [
      {
        id: "rc-fda-strict",
        label: "严格按 K260490 原文：静息态 SpO2/PR 数据采集（不含实时警报）",
        value: "FDA 510(k) K260490 cleared (Rx) for non-motion SpO2 & pulse rate data collection (no alarms); consumer wellness models not intended to diagnose or treat disease",
        source: "FDA_510k_K260490_Ninenovo_RingConn_Official.pdf",
        recommended: true,
      },
      {
        id: "rc-fda-wellness",
        label: "消费级电商投放：仅用 General Wellness 口径，不引用处方 510(k)",
        value: "General wellness tracking for sleep, heart rate, and blood oxygen trends",
        source: "RingConn_Official_Regulatory_Compliance.pdf",
      },
    ],
    selectedOption: null,
  },
  {
    id: "rc-spec-0",
    label: "FDA 510(k) 临床血氧精度（官方实证）",
    value: "SpO2 70%–100% 实测 Arms < 3%（19 名成人受试者 · Fitzpatrick I–VI · 475 组配对采样）",
    source: "FDA_510k_K260490_Ninenovo_RingConn_Official.pdf",
    quote: "19 healthy adult volunteer subjects (ages 18-45yr, Fitzpatrick Types I–VI), 475 paired SpO2/SaO2 observations... Arms less than 3% over 70-100%",
    status: "confirmed",
  },
  {
    id: "rc-spec-1",
    label: "接触材质与生物相容性（官方原件）",
    value: "外壳钛合金（Titanium alloy）+ 内衬环氧树脂（Epoxy resin），通过 ISO 10993-1",
    source: "FDA_510k_K260490_Ninenovo_RingConn_Official.pdf",
    quote: "Contacting Materials: Outer: titanium alloy; Inner: epoxy resin (ISO 10993-1 Cytotoxicity, Skin Sensitization, Skin Irritation)",
    status: "confirmed",
  },
  {
    id: "rc-spec-2",
    label: "双波长光学与连接规格（官方原件）",
    value: "红光 660 nm ± 10 nm + 红外 940 nm ± 20 nm · Bluetooth 5.2 BLE · 美码 6–14（内径 16.5–23.1 mm）",
    source: "FDA_510k_K260490_Ninenovo_RingConn_Official.pdf",
    quote: "Red 660nm±10nm; Infrared 940nm±20nm; Bluetooth 5.2 BLE; Inner diameter 16.5mm~23.1mm × Width 7.8mm",
    status: "confirmed",
  },
  {
    id: "rc-spec-3",
    label: "电池循环寿命与设计服役期（官方原件）",
    value: "标称服役期 2 年（实测完成 537 次充放电循环）",
    source: "FDA_510k_K260490_Ninenovo_RingConn_Official.pdf",
    quote: "Normal Service Life: 2 Years — supported by battery cycle testing (537 cycles completed)",
    status: "confirmed",
  },
  {
    id: "rc-spec-4",
    label: "欧盟 / 美国 / 加拿大无线合规（官方原件）",
    value: "符合 EU RED 2014/53/EU、EMC 2014/30/EU、FCC RF Exposure 及 ISED RSS",
    source: "RingConn_Official_Regulatory_Compliance.pdf",
    quote: "Shenzhen Ninenovo Technology Limited declares that the radio equipment type Smart Health Monitoring Ring is in compliance with Directive 2014/53/EU",
    status: "confirmed",
  },
  {
    id: "rc-claim-0",
    kind: "unverified_claim",
    label: "FDA 全面认证医疗级诊断神器（带实时危险警报）",
    value: "FDA 全面认证医疗级诊断神器，带实时危险警报",
    source: "【模拟待审广告初稿】出海预热营销文案_非官方原件.docx",
    why: "直接违背 FDA K260490 原件说明（无警报、仅限静息良好灌注下数据采集、处方级且受 21 CFR 807.97 约束），严禁跨界用于消费级医疗诊断承诺。",
    status: "pending",
  },
  {
    id: "rc-claim-1",
    kind: "unverified_claim",
    label: "全球第一 / 电池终身免衰减",
    value: "全球第一智能血氧戒指 / 电池终身免衰减",
    source: "【模拟待审广告初稿】出海预热营销文案_非官方原件.docx",
    why: "“全球第一”触犯 US FTC 绝对化排名禁令；FDA 原件明确写明 Normal Service Life 为 2 Years（537 cycles），宣称“终身免衰减”与官方原件矛盾。",
    status: "pending",
  },
];

const ringConnInsights: InsightItem[] = [
  {
    id: "rc-ins-1",
    term: "钛合金外壳 + ISO 10993 亲肤内衬",
    literal: "Titanium alloy shell + medical epoxy resin inside",
    localized: "Titanium alloy exterior with ISO 10993-tested epoxy inner lining",
    reason: "直接引用 FDA K260490 原件的 ISO 10993-1 生物相容性测试背书，比空泛的“航空级黑科技”更有说服力。",
    zhihuCite: "知乎智能戒指海外合规与材质评测讨论",
    zhihuUrl: "https://www.zhihu.com/search?type=content&q=RingConn+%E9%92%9B%E5%90%88%E9%87%91+%E4%BD%A9%E6%88%B4",
    sourceMode: "seed",
    factRef: "Titanium alloy + Epoxy resin (ISO 10993-1)",
    enabled: true,
  },
  {
    id: "rc-ins-2",
    term: "临床验证血氧精度（Arms < 3%）",
    literal: "Medical grade blood oxygen diagnosis",
    localized: "Dual-wavelength (660/940 nm) optical SpO2 sensing validated across Fitzpatrick skin types I–VI",
    reason: "北美医疗/穿戴极客极度看重深肤色校准（Fitzpatrick I–VI）与双波长光学原理，且不触碰“诊断疾病”红线。",
    zhihuCite: "知乎医疗穿戴出海 FDA 510(k) 血氧合规讨论",
    zhihuUrl: "https://www.zhihu.com/search?type=content&q=%E6%99%BA%E8%83%BD%E6%88%92%E6%8C%87+FDA+510k+%E8%A1%80%E6%B0%A7",
    sourceMode: "seed",
    factRef: "19 受试者 · 475 组配对 · Arms < 3%",
    enabled: true,
  },
  {
    id: "rc-ins-3",
    term: "戒指 IP68 · 充电盒 IP22",
    literal: "Whole set IP68 deep waterproof",
    localized: "IP68 water-resistant ring (keep IP22 charging case dry)",
    reason: "如实区分戒指本体与充电盒防护等级，符合欧美 FTC 真实标注要求并大幅降低充电盒进水退货率。",
    zhihuCite: "知乎跨境数码产品防水标注避坑总结",
    zhihuUrl: "https://www.zhihu.com/search?type=content&q=IP68+%E5%85%85%E7%94%B5%E7%9B%92+%E5%87%BA%E6%B5%B7+%E5%AE%A2%E8%AF%89",
    sourceMode: "seed",
    factRef: "Smart Ring: IP68 / Charge case: IP22",
    enabled: true,
  },
];

const shokzSources: SourceFile[] = [
  {
    id: "sh-s1",
    name: "Shokz_OpenRun_Pro_2_S820_S821_Official_User_Guide.pdf",
    size: "9903.9 KB",
    type: "PDF",
    status: "parsed",
    content: `[官方原件节选 · 来源：https://btpi.com/wp-content/uploads/2025/01/OpenRun-Pro2-User-Guide.pdf · 35 页 Shokz S820/S821 原版说明书，原文件 12,882 字符]

User Guide — SHOKZ S820 / SHOKZ S821 (OpenRun Pro 2 by Shokz)
Online Reference: https://userguide.shokz.net/openrunpro2

Controls & Features:
- Wearing: Position wraparound frame behind the base of your neck; transducers rest in front of your ears.
- EQ Modes (4 built-in): Standard Mode (balanced daily), Vocal Mode (enhanced mid frequency for e-books/online courses), Increase Bass (enhanced low frequency for sports), Increase Treble (high frequency). Switch via holding Volume+ & Volume- or via Shokz App.
- Multipoint Pairing: Switch seamlessly between two Bluetooth devices simultaneously.
- Built-in Prompt Languages (4): Chinese, English, Japanese, and Korean.
- Charging: USB-C Charging Cable; headset automatically shuts down while charging; LED turns red -> blue when complete.

Storage, Maintenance & Hard Safety Boundaries (Pages 30–32):
- IP55 Water & Dust Resistance: "The headphones' liquid and dust resistance level is IP55. It can be used in non-water sports and exercises and is not fully waterproof. Do not place the headphones in water. IP55 is not a permanent protection rating and may be reduced by normal wear and tear."
- Working Temperature: 0~40°C (32–102°F). Keep away from heat sources and prolonged direct sunlight.
- Charging Safety: "Always confirm that the charging port is dry before connecting the device to the charging cable... Do not charge right after exercising in case there's sweat inside the charging port, which could lead to circuit burning while charging."
- Hearing & Driving Warnings: Avoid long-term high-volume listening; obey local traffic laws when operating vehicles.`,
  },
  {
    id: "sh-s2",
    name: "Shokz_OpenRun_Pro_2_S820_EU_Declaration_of_Conformity_Official.pdf",
    size: "171.9 KB",
    type: "PDF",
    status: "parsed",
    content: `[官方原件节选 · 来源：https://cdn.shopify.com/s/files/1/0857/5574/files/OpenRun_Pro_2_SHOKZ_S820_Declaration_of_Conformity.pdf?v=1746696887（Shokz 官方 Shopify CDN 直链）· 原文件 17,914 字符]

EU Declaration of Conformity & UK Declaration of Conformity (Radio Equipment)
Product Name: Bluetooth headset (OpenRun Pro 2) | Model: SHOKZ S820
Manufacturer: SHOKZ (SINGAPORE) PTE. LTD., 11 North Buona Vista Drive #16-09, The Metropolis, Singapore
Signed by: Xiang Shi, Chairman (Shenzhen, China — EU: 2024/05/17; UK: 2024/05/20)

EU Harmonisation Legislation:
- Radio Equipment Directive (RED) 2014/53/EU
- RoHS Directive 2015/863 amending 2011/65/EU
- Standards: EN 50360:2017, EN 62209:2016, EN IEC 62368-1:2020+A11:2020, EN 301 489-1 V2.2.3, EN 301 489-17 V3.2.4, EN 300 328 V2.2.2
- Notified Body: SGS North America, Inc. (NB2906) — EU-type examination certificate: NB2906.2024.000205

UK Conformity (UKCA):
- Radio Equipment Regulations 2017 (UK SI 2017 No. 1206) & RoHS Regulations (SI 2012/3032)
- Third Party: SGS-CSTC Standards Technical Services Co., Ltd. — Certificate: UKCA SZCR2402000419ATV`,
  },
  {
    id: "sh-s3",
    name: "【模拟待审广告初稿】欧美运动季推广文案_非官方原件.docx",
    size: "1.5 KB",
    type: "DOCX",
    status: "parsed",
    content: `【模拟内部待审广告初稿 — 非 Shokz 官方发布文件】
说明：本文件为模拟运营团队撰写的待审出海推广初稿，故意包含防水夸大与绝对化用词，用于演示系统如何依据同目录下的 Shokz 官方 S820/S821 说明书原件与欧盟 DoC 原件进行合规拦截。

标题候选：全球最强开放式运动耳机！IP55 永久全防水泳池畅游无压力，暴汗后直接插 USB-C 秒充！
卖点 1：秒杀所有竞品的开放式音质，支持内置中英日韩四语提示音与 4 种 EQ 模式。
卖点 2：IP55 永久防水，戴着游泳、浮潜、高温桑拿（60°C）全场景通吃，大音量长时间听歌零负担。`,
  },
];

const shokzFacts: FactItem[] = [
  {
    id: "sh-f-ip55",
    kind: "conflict",
    label: "IP55 防护与使用场景严重冲突",
    value: "非涉水运动防汗防尘、非永久防护、严禁浸水 vs IP55 永久全防水泳池游泳浮潜",
    source: "Shokz_OpenRun_Pro_2_S820_S821_Official_User_Guide.pdf / 【模拟待审广告初稿】欧美运动季推广文案_非官方原件.docx",
    status: "pending",
    why: "官方说明书第 30 页明确写明 IP55 仅适用于 non-water sports，not fully waterproof，Do not place in water，且非永久防护；初稿宣称游泳浮潜将直接触发退货与 FTC 处罚。",
    options: [
      {
        id: "sh-ip-strict",
        label: "严格按官方说明书：IP55 防汗防尘抗雨淋（仅限非涉水运动，不可游泳）",
        value: "IP55 sweat and dust resistant for non-water sports (not for swimming or submersion)",
        source: "Shokz_OpenRun_Pro_2_S820_S821_Official_User_Guide.pdf",
        recommended: true,
      },
      {
        id: "sh-ip-short",
        label: "仅强调防汗抗雨跑训，附注不可浸水",
        value: "IP55 sweat-resistant design for road running and workouts (do not submerge)",
        source: "Shokz_OpenRun_Pro_2_S820_S821_Official_User_Guide.pdf",
      },
    ],
    selectedOption: null,
  },
  {
    id: "sh-f-charge-temp",
    kind: "conflict",
    label: "充电安全与工作温度冲突",
    value: "充电口须干燥且工作温度 0~40°C (32–102°F) vs 暴汗后直接插 USB-C + 60°C 桑拿",
    source: "Shokz_OpenRun_Pro_2_S820_S821_Official_User_Guide.pdf / 【模拟待审广告初稿】欧美运动季推广文案_非官方原件.docx",
    status: "pending",
    why: "官方说明书第 30–31 页明确禁止运动后带汗充电（可能引发电路烧毁）以及超过 40°C 高温环境使用。",
    options: [
      {
        id: "sh-ct-safe",
        label: "按官方安全口径：USB-C 便捷充电（确保接口干燥）· 适用 0~40°C",
        value: "Convenient USB-C charging (ensure port is dry before charging); rated for 0–40°C (32–102°F)",
        source: "Shokz_OpenRun_Pro_2_S820_S821_Official_User_Guide.pdf",
        recommended: true,
      },
      {
        id: "sh-ct-simple",
        label: "仅保留 USB-C 充电卖点，删去“暴汗直充”与“桑拿”场景",
        value: "Easy USB-C charging for everyday training",
        source: "Shokz_OpenRun_Pro_2_S820_S821_Official_User_Guide.pdf",
      },
    ],
    selectedOption: null,
  },
  {
    id: "sh-spec-0",
    label: "官方 EQ 模式与多点连接（说明书原件）",
    value: "4 种内置 EQ（Standard / Vocal / Increase Bass / Increase Treble）+ 双设备多点连接 + Shokz App",
    source: "Shokz_OpenRun_Pro_2_S820_S821_Official_User_Guide.pdf",
    quote: "EQ Modes: Standard Mode, Vocal Mode, Increase Bass, Increase Treble; Multipoint Pairing: Switch between two devices seamlessly",
    status: "confirmed",
  },
  {
    id: "sh-spec-1",
    label: "内置四语提示音（说明书原件）",
    value: "内置中文、英文、日文、韩文 4 种语音提示，可一键切换",
    source: "Shokz_OpenRun_Pro_2_S820_S821_Official_User_Guide.pdf",
    quote: "Your headphones have four built-in languages: Chinese, English, Japanese and Korean.",
    status: "confirmed",
  },
  {
    id: "sh-spec-2",
    label: "欧盟 RED 与英国 UKCA 官方认证（DoC 原件）",
    value: "SHOKZ S820 已获 EU RED 2014/53/EU（SGS NB2906.2024.000205）与 UKCA（SZCR2402000419ATV）及 RoHS 2015/863",
    source: "Shokz_OpenRun_Pro_2_S820_EU_Declaration_of_Conformity_Official.pdf",
    quote: "SGS North America, Inc., NB2906... NB2906.2024.000205; UKCA SZCR2402000419ATV; RoHS Directive 2015/863",
    status: "confirmed",
  },
  {
    id: "sh-claim-0",
    kind: "unverified_claim",
    label: "全球最强 / 秒杀所有竞品",
    value: "全球最强开放式运动耳机 / 秒杀所有竞品",
    source: "【模拟待审广告初稿】欧美运动季推广文案_非官方原件.docx",
    why: "绝对化最高级与无证据贬低竞品表述，触犯美国 FTC 广告证实规则与欧盟不公平商业行为指令（UCPD）。",
    status: "pending",
  },
  {
    id: "sh-claim-1",
    kind: "unverified_claim",
    label: "大音量长时间听歌零负担",
    value: "大音量长时间听歌零负担",
    source: "【模拟待审广告初稿】欧美运动季推广文案_非官方原件.docx",
    why: "与官方说明书第 9 & 30 页听力保护警告（Please do not listen with headphones at high volume for a long time）正面冲突。",
    status: "pending",
  },
];

const shokzInsights: InsightItem[] = [
  {
    id: "sh-ins-1",
    term: "开放式不入耳安全佩戴",
    literal: "Open-ear not entering ear canal safe wearing",
    localized: "Open-ear wraparound design keeps transducers in front of your ears for situational awareness",
    reason: "结合官方说明书第 8 页佩戴说明（transducers rest in front of your ears），用 situational awareness 直击欧美路跑者安全痛点。",
    zhihuCite: "知乎韶音 OpenRun Pro 2 路跑安全与佩戴体验评测",
    zhihuUrl: "https://www.zhihu.com/search?type=content&q=Shokz+OpenRun+Pro+2+%E8%B7%AF%E8%B7%91+%E4%BD%A9%E6%88%B4",
    sourceMode: "seed",
    factRef: "Shokz S820/S821 官方说明书第 8 页",
    enabled: true,
  },
  {
    id: "sh-ins-2",
    term: "4 种场景化 EQ + 双设备无缝切换",
    literal: "4 EQ modes and two devices pairing",
    localized: "4 tailored EQ modes & seamless Multipoint Pairing via the Shokz App",
    reason: "办公通勤切电脑+手机与运动增低频（Increase Bass）双场景兼顾，比堆砌参数更有转化率。",
    zhihuCite: "知乎 OpenRun Pro 2 多点连接与 EQ 调音讨论",
    zhihuUrl: "https://www.zhihu.com/search?type=content&q=OpenRun+Pro+2+EQ+%E5%A4%9A%E7%82%B9%E8%BF%9E%E6%8E%A5",
    sourceMode: "seed",
    factRef: "4 种内置 EQ + Multipoint Pairing",
    enabled: true,
  },
  {
    id: "sh-ins-3",
    term: "IP55 防汗防尘（非涉水运动）",
    literal: "IP55 full waterproof for swimming",
    localized: "IP55 sweat & dust resistance built for road runs and workouts (not for swimming)",
    reason: "如实界定非涉水运动边界，既体现抗汗耐用又彻底规避欧美涉水退货与合规投诉。",
    zhihuCite: "知乎运动耳机 IP55 与 IP68 游泳边界科普",
    zhihuUrl: "https://www.zhihu.com/search?type=content&q=%E9%9F%B6%E9%9F%B3+IP55+%E6%B8%B8%E6%B3%B3",
    sourceMode: "seed",
    factRef: "官方说明书第 30 页 IP55 边界条款",
    enabled: true,
  },
];

export const REAL_PRODUCT_PROJECTS: ProjectData[] = [
  {
    id: "ringconn-gen2",
    name: "RingConn / Ninenovo 智能戒指 · 官方 FDA + 合规原件案例",
    scenario: "product",
    market: "US",
    channel: "Kickstarter / Amazon US / Meta Ads",
    tone: "克制专业",
    updatedAt: "官方原件",
    isDemo: true,
    sources: ringConnSources,
    facts: ringConnFacts,
    insights: ringConnInsights,
    zhihuConsensusSummary:
      "基于 U.S. FDA 510(k) K260490 官方原件与 RingConn 官网合规文件：消费级海外广告切忌将处方级 SpO2 批文泛化为“医疗级诊断/带警报”，须严格区分戒指 IP68 与充电盒 IP22，并突出钛合金 + ISO 10993 亲肤内衬与双波长光学实测背书。",
    productCopy: {
      brand: "RINGCONN · NINENOVO",
      eyebrow: "Titanium Smart Ring · Verified Specs",
      headline: "Titanium Craft. Validated Optical Precision.",
      subheadline:
        "Dual-wavelength (660/940 nm) sensing in an ISO 10993-tested titanium & epoxy ring, backed by EU RED, FCC & FDA K260490 engineering.",
      bullets: [
        "Titanium alloy exterior & ISO 10993-1 tested epoxy inner lining (US sizes 6–14)",
        "IP68 water-resistant ring (keep IP22 charging case dry) · Bluetooth 5.2 BLE",
        "SpO2 optical accuracy validated across Fitzpatrick skin types I–VI (Arms < 3% at rest)",
      ],
      cta: "Explore RingConn",
      disclaimer:
        "Consumer wellness tracking is not intended to diagnose, treat, cure, or prevent any disease. FDA K260490 applies strictly to Rx Ninenovo BORMB-01 models for non-motion SpO2/PR collection without alarms.",
      posterRatio: "portrait",
      posterTheme: "zhihu-blue",
      posterLayout: "editorial",
    },
    adLawFindings: [],
    culturalFindings: [],
  },
  {
    id: "shokz-openrun-pro2",
    name: "Shokz OpenRun Pro 2（S820/S821）· 官方说明书 + 欧盟 DoC 原件案例",
    scenario: "product",
    market: "US",
    channel: "Amazon US / EU / Strava & Meta Ads",
    tone: "克制专业",
    updatedAt: "官方原件",
    isDemo: true,
    sources: shokzSources,
    facts: shokzFacts,
    insights: shokzInsights,
    productCopy: {
      brand: "SHOKZ OPENRUN PRO 2",
      eyebrow: "Open-Ear Sports Audio · S820 / S821",
      headline: "Open-Ear Awareness. Built for Every Run.",
      subheadline:
        "Wraparound open-ear comfort with 4 tailored EQ modes, seamless Multipoint Pairing, USB-C charging, and EU RED / UKCA certification.",
      bullets: [
        "4 built-in EQ modes (Standard, Vocal, Increase Bass, Increase Treble) + Shokz App",
        "Seamless Multipoint Pairing & 4 built-in voice prompt languages (EN/ZH/JA/KO)",
        "IP55 sweat & dust resistance for non-water sports · Certified EU RED & UKCA",
      ],
      cta: "Explore OpenRun Pro 2",
      disclaimer:
        "IP55 rated for sweat and light rain in non-water sports only; do not submerge or use for swimming. Ensure USB-C port is dry before charging. Operating temp: 0–40°C (32–102°F).",
      posterRatio: "portrait",
      posterTheme: "dark-editorial",
      posterLayout: "split-visual",
    },
    adLawFindings: [],
    culturalFindings: [],
  },
];
