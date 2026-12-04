import rcWhitepaper from "../../../../product_materials/RingConn_Gen2/RingConn_Gen2_产品白皮书_v2.0.md?raw";
import rcSpecCsv from "../../../../product_materials/RingConn_Gen2/RingConn_Gen2_硬件规格表_量产版.csv?raw";
import rcEngNotes from "../../../../product_materials/RingConn_Gen2/睡眠呼吸暂停算法与功耗工程说明.txt?raw";
import shProductMd from "../../../../product_materials/Shokz_OpenRun_Pro_2/Shokz_OpenRun_Pro_2_产品说明.md?raw";
import shSpecCsv from "../../../../product_materials/Shokz_OpenRun_Pro_2/Shokz_OpenRun_Pro_2_声学规格表.csv?raw";
import type { FactItem, InsightItem, ProjectData, SourceFile } from "../mock/store";

const ringConnSources: SourceFile[] = [
  { id: "rc-s1", name: "RingConn_Gen2_产品白皮书_v2.0.md", size: "1.1 KB", type: "MD", content: rcWhitepaper, status: "parsed" },
  { id: "rc-s2", name: "RingConn_Gen2_硬件规格表_量产版.csv", size: "0.9 KB", type: "CSV", content: rcSpecCsv, status: "parsed" },
  { id: "rc-s3", name: "睡眠呼吸暂停算法与功耗工程说明.txt", size: "1.2 KB", type: "TXT", content: rcEngNotes, status: "parsed" },
  {
    id: "rc-s4",
    name: "中文出海预热营销初稿.docx",
    size: "1.5 KB",
    type: "DOCX",
    status: "parsed",
    content: `RingConn Gen 2 北美 Kickstarter 预热广告初稿（待合规复核）

标题候选：全球第一超薄智能戒指！仅重 2.0 g，医疗级睡眠呼吸暂停诊断神器，已获 FDA 全面认证！

卖点 1：颠覆 Oura Ring！终身免订阅费，开箱即用，12 天统一超长续航，配合充电盒半年不插电。
卖点 2：航空级钛合金打造，100 米深度防水，全天候精准诊断睡眠呼吸暂停、预警心血管风险，守护全家健康。
卖点 3：全指标双向实时同步 Apple Health，比传统智能手表轻 10 倍，行业领先能效与精准度。`,
  },
  {
    id: "rc-s5",
    name: "RingConn_Gen2_海外合规与认证边界清单.pdf",
    size: "122.7 KB",
    type: "PDF",
    status: "parsed",
    content: `RingConn Gen 2 海外合规与认证边界清单（北美 / 欧洲）

U.S. FDA 510(k) (K260490)：限定范围获批（非侵入式 SpO2 血氧测量），不可泛化为“整机医疗级诊断神器”或宣称诊断/治疗睡眠呼吸暂停；必须附加标准免责声明（Not intended to diagnose, treat, cure, or prevent any disease）。
FDA General Wellness Policy：睡眠、HRV、压力与睡眠呼吸洞察须表述为 General Wellness / Sleep Apnea Insights。
US FTC §255 广告证实要求：“全球第一 / #1”“12 天统一续航”“恒定 2.0 g”缺少全尺码统一证实，须按量产表如实写明 2.0–3.0 g（按尺码）与 10–12 天（按 6–14 号）。
北美度量衡与防水标注：100 m / 10 ATM 防水面向美国受众须补充 328 ft；重量建议同步标注约 0.07–0.11 oz。
FCC / CE / RoHS / Bluetooth BQB：量产合规完成。`,
  },
];

const ringConnFacts: FactItem[] = [
  {
    id: "rc-f-weight",
    kind: "conflict",
    label: "机身重量冲突",
    value: "2.5 g（9 号戒圈；全尺码 2.0–3.0 g） vs 2.0 g",
    source: "RingConn_Gen2_硬件规格表_量产版.csv / RingConn_Gen2_产品白皮书_v2.0.md",
    status: "pending",
    why: "白皮书和初稿写作恒定 2.0 g，但量产表按 US 6–14 号戒圈实测为 2.0–3.0 g（9 号 2.5 g），需拍板对外口径。",
    options: [
      {
        id: "rc-w-mass",
        label: "2.0–3.0 g（按尺码，9 号 2.5 g）",
        value: "2.0–3.0 g（按美码 6–14 号戒圈，9 号约 2.5 g）",
        source: "RingConn_Gen2_硬件规格表_量产版.csv",
        recommended: true,
      },
      {
        id: "rc-w-min",
        label: "2.0 g 起",
        value: "轻至 2.0 g（小号戒圈）",
        source: "RingConn_Gen2_产品白皮书_v2.0.md",
      },
    ],
    selectedOption: null,
  },
  {
    id: "rc-f-battery",
    kind: "conflict",
    label: "续航与生态同步口径冲突",
    value: "10–12 天（单向写入 Apple Health） vs 12 天统一续航 + 双向实时同步",
    source: "睡眠呼吸暂停算法与功耗工程说明.txt / 中文出海预热营销初稿.docx",
    status: "pending",
    why: "续航随 US 6–14 号电池分档（10/11/12 天），且 Apple Health 当前为单向写入同步，避免被北美众筹极客质疑虚标。",
    options: [
      {
        id: "rc-b-real",
        label: "照实写：10–12 天（充电盒 150+ 天）· 写入 Apple Health",
        value: "单次续航 10–12 天（随戒圈 6–14 号），配 500 mAh 充电盒 150+ 天；支持同步写入 Apple Health / Google Fit",
        source: "睡眠呼吸暂停算法与功耗工程说明.txt",
        recommended: true,
      },
      {
        id: "rc-b-omit",
        label: "仅写最高 12 天续航，暂不提双向同步",
        value: "单次续航最高 12 天（因尺码而异）",
        source: "RingConn_Gen2_硬件规格表_量产版.csv",
      },
    ],
    selectedOption: null,
  },
  {
    id: "rc-spec-0",
    label: "超薄机身尺寸",
    value: "厚度 2.0 mm · 宽度 6.8 mm（较一代减薄约 23%）",
    source: "RingConn_Gen2_硬件规格表_量产版.csv",
    quote: "机身厚度,2.0 mm,较一代减薄约 23%",
    status: "confirmed",
  },
  {
    id: "rc-spec-1",
    label: "外壳与内衬材质",
    value: "航空级钛合金 + PVD 镀膜，医用级低敏内衬环氧树脂",
    source: "RingConn_Gen2_硬件规格表_量产版.csv",
    quote: "外壳材质,航空级钛合金 + PVD 镀膜,内衬医用级低敏环氧树脂",
    status: "confirmed",
  },
  {
    id: "rc-spec-2",
    label: "防水等级",
    value: "IP68 / 100 m（10 ATM，美区对应 328 ft）",
    source: "RingConn_Gen2_硬件规格表_量产版.csv",
    quote: "防水等级,IP68 / 100 m（10 ATM）,实验室 100 米静水压等效；面向北美需标注 328 ft",
    status: "confirmed",
  },
  {
    id: "rc-spec-3",
    label: "App 订阅模式",
    value: "$0 / 月（终身免订阅费，对比 Oura Ring 需月费）",
    source: "RingConn_Gen2_硬件规格表_量产版.csv",
    quote: "App 订阅费,$0 / 月（终身免订阅）,无需像 Oura Ring 那样按月付费解锁睡眠报告",
    status: "confirmed",
  },
  {
    id: "rc-spec-4",
    label: "便携充电盒",
    value: "500 mAh 便携充电仓（累计 150+ 天，90 分钟充满）",
    source: "RingConn_Gen2_硬件规格表_量产版.csv",
    quote: "便携充电盒,500 mAh 充电仓（累计续航 150+ 天）,单次为戒指充满约 90 分钟",
    status: "confirmed",
  },
  {
    id: "rc-claim-0",
    kind: "unverified_claim",
    label: "医疗级睡眠呼吸暂停诊断神器",
    value: "医疗级睡眠呼吸暂停诊断神器",
    source: "中文出海预热营销初稿.docx",
    why: "FDA 510(k) K260490 仅涵盖非侵入式 SpO2 测量，睡眠呼吸暂停功能属消费级洞察，不可宣称医疗级诊断或治疗。",
    status: "pending",
  },
  {
    id: "rc-claim-1",
    kind: "unverified_claim",
    label: "全球第一超薄智能戒指",
    value: "全球第一超薄智能戒指",
    source: "中文出海预热营销初稿.docx",
    why: "绝对化排名宣称缺少权威第三方对比证实，易触犯美国 FTC §255 广告证实红线。",
    status: "pending",
  },
];

const ringConnInsights: InsightItem[] = [
  {
    id: "rc-ins-1",
    term: "终身免订阅费",
    literal: "Lifetime free subscription fee",
    localized: "Zero monthly subscription fees — full access included",
    reason: "北美智能戒指用户对 Oura 月费极度反感，用 Zero subscription fees 直击痛点转化最高。",
    zhihuCite: "知乎智能戒指评测与 Kickstarter 众筹复盘",
    zhihuUrl: "https://www.zhihu.com/search?type=content&q=RingConn+Gen+2+%E5%85%8D%E8%AE%A2%E9%98%85",
    sourceMode: "seed",
    factRef: "App 订阅模式：$0 / 月",
    enabled: true,
  },
  {
    id: "rc-ins-2",
    term: "无感超薄 2.0 mm 航空钛",
    literal: "Senseless ultra-thin 2.0mm aviation titanium",
    localized: "Ultra-thin 2.0 mm aerospace-grade titanium profile",
    reason: "英文不用 senseless（意为“无意义的”），改用 ultra-thin profile + aerospace-grade titanium 更地道。",
    zhihuCite: "知乎硬件出海本地化表达避坑讨论",
    zhihuUrl: "https://www.zhihu.com/search?type=content&q=RingConn+%E8%BD%BB%E8%96%84+%E9%92%9B%E5%90%88%E9%87%91",
    sourceMode: "seed",
    factRef: "厚度 2.0 mm · 航空级钛合金",
    enabled: true,
  },
  {
    id: "rc-ins-3",
    term: "睡眠呼吸暂停风险监测",
    literal: "Medical sleep apnea diagnosis monitor",
    localized: "Sleep apnea insights powered by PSG-validated algorithms",
    reason: "避免 medical diagnosis 触发 FDA 审查，强调 insights 与 PSG 验证更受欧美极客信赖。",
    zhihuCite: "知乎医疗穿戴出海 FDA General Wellness 合规讨论",
    zhihuUrl: "https://www.zhihu.com/search?type=content&q=%E6%99%BA%E8%83%BD%E6%88%92%E6%8C%87+FDA+%E7%9D%A1%E7%9C%A0%E5%91%BC%E5%90%B8%E6%9A%82%E5%81%9C",
    sourceMode: "seed",
    factRef: "PSG 数据集验证 · 消费级筛查洞察",
    enabled: true,
  },
  {
    id: "rc-ins-4",
    term: "100 米防水（10 ATM）",
    literal: "100 meters deep waterproof",
    localized: "IP68 & 100 m (328 ft) water resistance",
    reason: "北美消费者习惯英尺单位，补充 328 ft 并用 water resistance 替代绝对化 waterproof 更合规。",
    zhihuCite: "知乎跨境数码产品美区度量衡习惯整理",
    zhihuUrl: "https://www.zhihu.com/search?type=content&q=%E5%87%BA%E6%B5%B7+%E5%8C%97%E7%BE%8E+%E5%BA%A6%E9%87%8F%E8%A1%A1+100m",
    sourceMode: "seed",
    factRef: "IP68 / 100 m (10 ATM)",
    enabled: true,
  },
];

const shokzSources: SourceFile[] = [
  { id: "sh-s1", name: "Shokz_OpenRun_Pro_2_产品说明.md", size: "0.8 KB", type: "MD", content: shProductMd, status: "parsed" },
  { id: "sh-s2", name: "Shokz_OpenRun_Pro_2_声学规格表.csv", size: "0.6 KB", type: "CSV", content: shSpecCsv, status: "parsed" },
  {
    id: "sh-s3",
    name: "中文出海推广初稿.docx",
    size: "1.3 KB",
    type: "DOCX",
    status: "parsed",
    content: `Shokz OpenRun Pro 2 欧美运动季推广初稿（待排查）

标题候选：全球最强开放式运动耳机！无损发烧级音质，防水防汗想游就游，30 g 零重力狂甩不掉！
卖点 1：革命性 DualPitch 骨气双单元黑科技，低音轰头彻底秒杀所有竞品。
卖点 2：12 小时马拉松超长续航，USB-C 充电 5 分钟听歌 2.5 小时。
卖点 3：IP55 顶级全防水，马拉松暴汗和泳池畅游全场景通吃。`,
  },
  {
    id: "sh-s4",
    name: "Shokz_OpenRun_Pro_2_海外合规与防水边界清单.pdf",
    size: "81.9 KB",
    type: "PDF",
    status: "parsed",
    content: `Shokz OpenRun Pro 2 海外合规与防水宣称边界清单

IP55 防护等级：仅防汗、防尘、防小雨泼溅；严禁出现“泳池游泳 / 水下使用 / 全防水”等误导宣称（游泳系列为 OpenSwim Pro IP68）。
绝对化对比词：US FTC & JP 景品表示法红线，严禁使用“全球最强”“秒杀所有竞品”“行业第一”。
机身重量口径：Standard 30.3 g / Mini 30.0 g，面向北美建议注明 1.07 oz Standard。`,
  },
];

const shokzFacts: FactItem[] = [
  {
    id: "sh-f-weight",
    kind: "conflict",
    label: "版本重量口径冲突",
    value: "30.3 g (Standard) / 30.0 g (Mini) vs 30 g 零重力",
    source: "Shokz_OpenRun_Pro_2_声学规格表.csv / 中文出海推广初稿.docx",
    status: "pending",
    why: "标准版与 Mini 版重量略有差异，且北美参数页忌用“零重力”夸张词，需拍板具体克重。",
    options: [
      {
        id: "sh-w-std",
        label: "30.3 g (1.07 oz) Standard / 30.0 g Mini",
        value: "30.3 g（标准版，约 1.07 oz）/ 30.0 g（Mini 版）",
        source: "Shokz_OpenRun_Pro_2_声学规格表.csv",
        recommended: true,
      },
      {
        id: "sh-w-short",
        label: "轻约 30 g",
        value: "轻约 30 g（因尺码略有差异）",
        source: "Shokz_OpenRun_Pro_2_产品说明.md",
      },
    ],
    selectedOption: null,
  },
  {
    id: "sh-spec-0",
    label: "声学架构",
    value: "DualPitch™ 骨气双单元（骨传导高频 + 气传导低频）",
    source: "Shokz_OpenRun_Pro_2_声学规格表.csv",
    quote: "声学架构,DualPitch™ 骨气双单元,骨传导中高频 + 定向气传导低频",
    status: "confirmed",
  },
  {
    id: "sh-spec-1",
    label: "续航与闪充",
    value: "12 小时连续播放 · USB-C 闪充 5 分钟 = 2.5 小时",
    source: "Shokz_OpenRun_Pro_2_声学规格表.csv",
    quote: "快充规格,USB-C 闪充 5 分钟 = 2.5 小时",
    status: "confirmed",
  },
  {
    id: "sh-spec-2",
    label: "防护边界",
    value: "IP55 防汗防尘抗雨淋（严禁宣称游泳防水）",
    source: "Shokz_OpenRun_Pro_2_海外合规与防水边界清单.pdf",
    quote: "IP55 防护等级：仅防汗、防尘、防小雨泼溅",
    status: "confirmed",
  },
  {
    id: "sh-claim-0",
    kind: "unverified_claim",
    label: "IP55 泳池畅游全防水",
    value: "IP55 泳池畅游全防水",
    source: "中文出海推广初稿.docx",
    why: "IP55 仅抗汗与小雨泼溅，不能用于游泳（游泳需 IP68 级 OpenSwim Pro），误导宣称会导致退货与平台下架。",
    status: "pending",
  },
  {
    id: "sh-claim-1",
    kind: "unverified_claim",
    label: "全球最强彻底秒杀竞品",
    value: "全球最强彻底秒杀竞品",
    source: "中文出海推广初稿.docx",
    why: "触犯美国 FTC 广告证实规则与日本《景品表示法》优良误认禁令。",
    status: "pending",
  },
];

const shokzInsights: InsightItem[] = [
  {
    id: "sh-ins-1",
    term: "骨气双单元黑科技",
    literal: "Bone-air dual unit black technology",
    localized: "DualPitch™ bone + air conduction for crisp highs and deep bass",
    reason: "海外用户听不懂“黑科技”，直说 DualPitch™ 解决骨传导低音短板更有说服力。",
    zhihuCite: "知乎韶音 OpenRun Pro 2 声学架构拆解与评测",
    zhihuUrl: "https://www.zhihu.com/search?type=content&q=Shokz+OpenRun+Pro+2+%E9%AA%A8%E6%B0%94%E5%8F%8C%E5%8D%95%E5%85%83",
    sourceMode: "seed",
    factRef: "DualPitch™ 骨气双单元",
    enabled: true,
  },
  {
    id: "sh-ins-2",
    term: "狂甩不掉",
    literal: "Wildly shaking will not drop",
    localized: "Secure nickel-titanium wraparound fit for marathon training",
    reason: "用场景化的 marathon training + secure wraparound fit 替代直白口号。",
    zhihuCite: "知乎运动耳机欧美投放文案经验",
    zhihuUrl: "https://www.zhihu.com/search?type=content&q=%E9%9F%B6%E9%9F%B3+%E9%A9%AC%E6%8B%89%E6%9D%BE+%E5%BC%80%E6%94%BE%E5%BC%8F%E8%80%B3%E6%9C%BA",
    sourceMode: "seed",
    factRef: "镍钛合金记忆骨架",
    enabled: true,
  },
  {
    id: "sh-ins-3",
    term: "USB-C 5 分钟闪充 2.5 小时",
    literal: "5 minutes flash charge 2.5 hours",
    localized: "USB-C quick charge: 5 minutes for 2.5 hours of run time",
    reason: "欧美跑者最在意出门前临时补电，将 2.5 小时绑定 run time 画面感更强。",
    zhihuCite: "知乎 OpenRun Pro 2 升级 USB-C 讨论",
    zhihuUrl: "https://www.zhihu.com/search?type=content&q=OpenRun+Pro+2+USB-C+%E7%BB%AD%E8%88%AA",
    sourceMode: "seed",
    factRef: "12 小时续航 · USB-C 快充",
    enabled: true,
  },
];

export const REAL_PRODUCT_PROJECTS: ProjectData[] = [
  {
    id: "ringconn-gen2",
    name: "RingConn Gen 2 智能戒指 · 玖智科技出海广告",
    scenario: "product",
    market: "US",
    channel: "Kickstarter / Amazon US / Meta Ads",
    tone: "克制专业",
    updatedAt: "真实案例",
    isDemo: true,
    sources: ringConnSources,
    facts: ringConnFacts,
    insights: ringConnInsights,
    zhihuConsensusSummary:
      "知乎与 Kickstarter 北美实战共识：智能戒指切忌堆砌“医疗级诊断”触发 FDA 红线，主打「2.0 mm 超薄钛金属 + 10–12 天长续航 + 终身 0 订阅费」直击 Oura 痛点转化最高。",
    productCopy: {
      brand: "RINGCONN GEN 2",
      eyebrow: "Ultra-Thin Smart Ring · Zero Subscription",
      headline: "2.0mm Aerospace Titanium. Zero Monthly Fees.",
      subheadline: "10–12 day standalone battery plus a 150-day charging case, with PSG-validated sleep apnea insights.",
      bullets: [
        "Ultra-thin 2.0 mm titanium profile (2.0–3.0 g across US sizes 6–14)",
        "IP68 & 100 m (328 ft) water resistance with zero subscription fees",
        "10–12 day battery life + 500 mAh charging case (150+ days total)",
      ],
      cta: "Shop RingConn Gen 2",
      disclaimer: "For general wellness use only. Not intended to diagnose, treat, cure, or prevent any disease.",
      posterRatio: "portrait",
      posterTheme: "zhihu-blue",
      posterLayout: "editorial",
    },
    adLawFindings: [],
    culturalFindings: [],
  },
  {
    id: "shokz-openrun-pro2",
    name: "Shokz OpenRun Pro 2 韶音运动耳机 · 欧美出海",
    scenario: "product",
    market: "US",
    channel: "Amazon US / Strava & Meta Ads",
    tone: "克制专业",
    updatedAt: "真实案例",
    isDemo: true,
    sources: shokzSources,
    facts: shokzFacts,
    insights: shokzInsights,
    productCopy: {
      brand: "SHOKZ OPENRUN PRO 2",
      eyebrow: "Open-Ear Sports Audio · DualPitch™",
      headline: "Open-Ear Awareness. Deep DualPitch™ Bass.",
      subheadline: "Bone and air conduction unite in a 30.3 g (1.07 oz) marathon-ready frame with 12-hour battery and USB-C quick charge.",
      bullets: [
        "DualPitch™ bone + air conduction for crisp highs and rich low end",
        "12-hour battery + USB-C 5-min quick charge for 2.5 hrs run time",
        "IP55 sweat & rain resistant (not for swimming) · Bluetooth 5.3",
      ],
      cta: "Explore OpenRun Pro 2",
      disclaimer: "IP55 rated for sweat and light rain resistance; not intended for swimming or underwater submersion.",
      posterRatio: "portrait",
      posterTheme: "dark-editorial",
      posterLayout: "split-visual",
    },
    adLawFindings: [],
    culturalFindings: [],
  },
];
