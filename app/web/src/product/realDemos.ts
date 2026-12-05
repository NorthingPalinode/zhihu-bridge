import type { FactItem, InsightItem, ProjectData, SourceFile } from "../mock/store";
import { DINGTALK_A1_PROJECT } from "./realDemoDingtalk";

const djiActionSources: SourceFile[] = [
  {
    id: "dji-s1",
    name: "DJI_Osmo_Action_5_Pro_官方中文用户手册_v1.0.pdf",
    size: "2862.4 KB",
    type: "PDF",
    role: "evidence",
    category: "产品说明书/白皮书",
    status: "parsed",
    content: `[官方简体中文原件节选 · 来源：https://dl.djicdn.com/downloads/DJI_Osmo_Action_5_Pro/UM/20250627/DJI_Osmo_Action_5_Pro_User_Manual_v1.0_chs.pdf · 原文件 10,907 字纯中文]

深圳市大疆创新科技有限公司（DJI）— Osmo Action 5 Pro 用户手册 v1.0 (2024.09)

4.4 语音控制：
语音命令支持中文（普通话）和英语两种语言。中文语音命令列表为：开始录像，停止录像，拍张照片，关闭相机。

4.7 超级慢动作（第 22 页）：
• 超级慢动作可进行 4 倍插帧慢放，最高可以生成 960fps 慢速的视频。
• 一个视频素材中最多可以添加 6 个超级慢动作镜头。
• 超级慢动作仅支持帧率不低于 100fps 的 4K/2.7K/1080P 16:9 视频素材，生成的超级慢动作视频均为 1080p 格式。
• 视频的第 1.5 秒和最后的 2 秒不支持生成超级慢动作。

4.9 麦克风拓展 & 4.11 深度与海拔设置（第 23–24 页）：
• 产品支持通过蓝牙方式同时连接两个 DJI 无线麦克风，实现稳定的无线收音和远程控制拍录。
• 内置压力传感器，可设置潜水或登山/跳伞场景下的深度与海拔参数，并通过 DJI Mimo App 仪表盘可视化叠加。

5.2 入水使用注意事项（第 26–27 页）：
• 产品裸机防水深度最大为 20 米。推荐配合 Osmo Action 60 米防水壳使用，防水深度最大为 60 米。
• 相机在搭配 Osmo Action 遮光罩使用时不防水。
• 请勿在温泉、腐蚀性液体、极端水环境、不明液体环境中使用产品。
• 禁止用吹风机吹干设备，否则将导致麦克风膜及内置透气膜破裂而进水。
• 触摸屏在水下无法正常使用，此时通过相机的按键进行拍录。在未安装 Osmo Action 60 米防水壳时，相机在水下超过 10 米将自动进入拍摄按键保护状态。

5.4 电池使用注意事项（第 27–28 页）：
• 严禁使用非 DJI Osmo 官方提供的电池。若超过 10 天不使用电池，请将电池放电至 40%-65% 电量存放。`,
  },
  {
    id: "dji-s2",
    name: "DJI_Osmo_Action_多功能充电手柄_官方中文指南.pdf",
    size: "467.6 KB",
    type: "PDF",
    role: "evidence",
    category: "官方配件指南",
    status: "parsed",
    content: `[官方简体中文原件节选 · 来源：https://dl.djicdn.com/downloads/DJI_Osmo_Action_5_Pro/AC/20240919/DJI_Osmo_Action_Multifunctional_Charging_Handle_User_Guide_chs.pdf · 原文件 2,728 字纯中文]

Osmo Action 多功能充电手柄 使用说明（型号：OSMO-AF-457）
• 2.3 麦克风拓展：产品背部配备 3.5 mm TRS 输入接口，用于外接 3.5mm 三段式麦克风；不支持连接 3.5mm 耳机。
• 2.4 使用注意事项（第 8 页）：产品不防水，请勿在水下使用。使用时，请安装充电口防护盖，并保证背部 USB-C 接口保护盖完全闭合。
• 3.2 规格参数（第 10 页）：电压 3.6 V；USB 输出 5 V/1.5 A；工作环境温度 -20℃至 45℃；充电环境温度 5℃至 40℃；适用 DJI 30W / 65W USB-C 充电器。`,
  },
  {
    id: "dji-s3",
    name: "DJI_Osmo_Action_5_Pro_官方中文发布记录.pdf",
    size: "209.1 KB",
    type: "PDF",
    role: "evidence",
    category: "官方固件记录",
    status: "parsed",
    content: `[官方简体中文原件节选 · 来源：https://dl.djicdn.com/downloads/DJI_Osmo_Action_5_Pro/RN/20260316/DJI_Osmo_Action_5_Pro_Release_Notes_cn.pdf · 原文件 4,689 字纯中文]

DJI Osmo Action 5 Pro 官方固件发布记录（更新至 2026.02.09 · 固件版本 01.06.01.04 · DJI Mimo App V2.7.2）：持续优化拍摄稳定性、无线麦克风直连体验与运动场景性能。`,
  },
  {
    id: "dji-s4",
    name: "【模拟待审广告初稿】北美运动相机推广文案_非官方原件.docx",
    size: "1.5 KB",
    type: "DOCX",
    role: "draft",
    category: "待审宣传文案",
    status: "parsed",
    content: `【模拟内部待审广告初稿 — 非大疆官方发布文件】
说明：本文件为模拟出海运营撰写的待审推广初稿，故意植入常见夸大与漏标错误，用于演示系统如何依据同目录 3 份大疆官方中文 PDF 原件自动抓取事实冲突与合规红线。

标题候选：全球最强旗舰运动相机！原生 4K 960fps 超慢动作，裸机 60 米深潜 + 充电手柄全套水下畅拍，温泉海浪通吃！
卖点 1：自带 4K 960fps 超级慢动作，水下 20 米直接触屏操作无压力，搭配多功能充电手柄一起下水续航翻倍。
卖点 2：彻底秒杀 GoPro，出水后用吹风机一吹即干，全天候零故障。`,
  },
];

const djiActionFacts: FactItem[] = [
  {
    id: "dji-f-waterproof",
    kind: "conflict",
    label: "防水深度与配件涉水边界冲突",
    value: "裸机 20 米 / 加防水壳 60 米 / 充电手柄不防水（禁温泉） vs 裸机 60 米 + 充电手柄水下畅拍 + 温泉通吃",
    source: "DJI_Osmo_Action_5_Pro_官方中文用户手册_v1.0.pdf / DJI_Osmo_Action_多功能充电手柄_官方中文指南.pdf",
    status: "pending",
    why: "大疆官方中文手册第 26 页写明裸机最大 20 米、配合防水壳最大 60 米且严禁温泉/水下触屏；充电手柄手册第 8 页白纸黑字写明“产品不防水，请勿在水下使用”。",
    options: [
      {
        id: "dji-wp-exact",
        label: "严格按官方中文手册：裸机 20 m (65 ft) / 60 m 防水壳（充电手柄不防水）",
        value: "20 m (65 ft) waterproof standalone; up to 60 m (196 ft) with Waterproof Case (Charging Handle is not waterproof; avoid hot springs)",
        source: "DJI_Osmo_Action_5_Pro_官方中文用户手册_v1.0.pdf",
        recommended: true,
      },
      {
        id: "dji-wp-body",
        label: "仅强调裸机 20 m (65 ft) 防水，不提水下配件与温泉",
        value: "Waterproof down to 20 m (65 ft) without a case (freshwater rinse after use)",
        source: "DJI_Osmo_Action_5_Pro_官方中文用户手册_v1.0.pdf",
      },
    ],
    selectedOption: null,
  },
  {
    id: "dji-f-slowmo",
    kind: "conflict",
    label: "超级慢动作分辨率口径冲突",
    value: "4 倍插帧最高 960fps（输出均为 1080p） vs 原生 4K 960fps 超慢动作",
    source: "DJI_Osmo_Action_5_Pro_官方中文用户手册_v1.0.pdf / 【模拟待审广告初稿】北美运动相机推广文案_非官方原件.docx",
    status: "pending",
    why: "官方中文手册第 22 页明确标注“超级慢动作可进行 4 倍插帧慢放，最高可以生成 960fps 慢速的视频…生成的超级慢动作视频均为 1080p 格式”，写“原生 4K 960fps”属于虚假技术参数宣称。",
    options: [
      {
        id: "dji-sm-exact",
        label: "照实写：机内 4× 插帧超级慢动作，最高 960fps（1080p 输出）",
        value: "In-camera 4× frame-interpolated Super Slow Motion up to 960fps (1080p output from ≥100fps footage)",
        source: "DJI_Osmo_Action_5_Pro_官方中文用户手册_v1.0.pdf",
        recommended: true,
      },
      {
        id: "dji-sm-short",
        label: "简洁表述：最高 960fps 超级慢动作（1080p）",
        value: "Up to 960fps Super Slow Motion (1080p)",
        source: "DJI_Osmo_Action_5_Pro_官方中文用户手册_v1.0.pdf",
      },
    ],
    selectedOption: null,
  },
  {
    id: "dji-spec-0",
    label: "裸机与防水壳深潜规格（官方中文手册第 26 页）",
    value: "裸机最大 20 米（65 ft）防水 · 配合 60 米防水壳可达 60 米（196 ft）",
    source: "DJI_Osmo_Action_5_Pro_官方中文用户手册_v1.0.pdf",
    quote: "产品裸机防水深度最大为 20 米。推荐配合 Osmo Action 60 米防水壳使用，防水深度最大为 60 米。",
    status: "confirmed",
  },
  {
    id: "dji-spec-1",
    label: "双 DJI 无线麦克风蓝牙直连（官方中文手册第 23 页）",
    value: "蓝牙同时直连两个 DJI 无线麦克风，支持稳定收音与远程控制拍录",
    source: "DJI_Osmo_Action_5_Pro_官方中文用户手册_v1.0.pdf",
    quote: "产品支持通过蓝牙方式同时连接两个 DJI 无线麦克风，实现稳定的无线收音和远程控制拍录。",
    status: "confirmed",
  },
  {
    id: "dji-spec-2",
    label: "内置压力传感器 · 深度与海拔仪表盘（官方中文手册第 24 页）",
    value: "支持潜水深度与登山/跳伞海拔记录，通过 DJI Mimo App 仪表盘可视化叠加",
    source: "DJI_Osmo_Action_5_Pro_官方中文用户手册_v1.0.pdf",
    quote: "可设置潜水或登山/跳伞场景下的参数。记录的数据还可以通过 DJI Mimo App 的仪表盘功能以可视化的形式添加至视频素材中",
    status: "confirmed",
  },
  {
    id: "dji-spec-3",
    label: "充电手柄低温与供电规格（官方中文指南第 10 页）",
    value: "OSMO-AF-457 工作温度 -20℃ 至 45℃（-4°F 至 113°F），支持 5V/1.5A 输出与 3.5 mm TRS 麦克风输入",
    source: "DJI_Osmo_Action_多功能充电手柄_官方中文指南.pdf",
    quote: "型号 OSMO-AF-457 · USB 输出 5 V/1.5 A · 工作环境温度 -20℃至 45℃ · 3.5 mm TRS 输入接口",
    status: "confirmed",
  },
  {
    id: "dji-claim-0",
    kind: "unverified_claim",
    label: "全球最强 / 彻底秒杀 GoPro",
    value: "全球最强旗舰运动相机 / 彻底秒杀 GoPro",
    source: "【模拟待审广告初稿】北美运动相机推广文案_非官方原件.docx",
    why: "未经第三方实验室证实的绝对化排名与拉踩竞品表述，直接触犯美国 FTC 比较广告红线与欧盟 UCPD 规定。",
    status: "pending",
  },
  {
    id: "dji-claim-1",
    kind: "unverified_claim",
    label: "出水后用吹风机一吹即干 / 水下 20 米直接触屏操作",
    value: "水下 20 米直接触屏操作 / 出水后用吹风机一吹即干",
    source: "【模拟待审广告初稿】北美运动相机推广文案_非官方原件.docx",
    why: "与大疆官方中文手册第 26–27 页正面冲突：水下触摸屏无法正常使用（超 10 米自动进按键保护），且明确禁止用吹风机吹干以免透气膜破裂进水。",
    status: "pending",
  },
];

const djiActionInsights: InsightItem[] = [
  {
    id: "dji-ins-1",
    term: "裸机 20 米深潜防水（加壳 60 米）",
    literal: "Bare machine 20 meters deep dive waterproof",
    localized: "Waterproof to 20 m (65 ft) without a case — 60 m (196 ft) with Waterproof Case",
    reason: "欧美潜水与户外买家习惯英尺单位，补充 65 ft / 196 ft 且明确区分裸机与防水壳可大幅降低退货争议。",
    zhihuCite: "知乎大疆 Action 5 Pro 潜水实测与海外评测讨论",
    zhihuUrl: "https://www.zhihu.com/search?type=content&q=Osmo+Action+5+Pro+%E6%BD%9C%E6%B0%B4+%E9%98%B2%E6%B0%B4",
    sourceMode: "seed",
    factRef: "官方中文手册第 26 页入水规范",
    enabled: true,
  },
  {
    id: "dji-ins-2",
    term: "双 DJI 无线麦直连收音",
    literal: "Connect two wireless microphones directly by Bluetooth",
    localized: "Dual DJI Wireless Mic direct Bluetooth audio — no receiver needed",
    reason: "北美 MotoVlog 与双人访谈创作者最痛恨外挂接收器，点出 no receiver needed 转化率最高。",
    zhihuCite: "知乎 Osmo Action 5 Pro 直连 DJI Mic 2 评测",
    zhihuUrl: "https://www.zhihu.com/search?type=content&q=Osmo+Action+5+Pro+DJI+Mic+%E7%9B%B4%E8%BF%9E",
    sourceMode: "seed",
    factRef: "官方中文手册第 23 页麦克风拓展",
    enabled: true,
  },
  {
    id: "dji-ins-3",
    term: "内置气压计深度与海拔仪表盘",
    literal: "Depth and altitude dashboard overlay",
    localized: "Built-in pressure sensor logs real-time depth & altitude telemetry overlays",
    reason: "英文户外/潜水圈用 telemetry overlays 表达运动数据仪表盘，专业度远高于直译 dashboard。",
    zhihuCite: "知乎运动相机潜水深度计与骑行码表叠加讨论",
    zhihuUrl: "https://www.zhihu.com/search?type=content&q=Osmo+Action+5+Pro+%E6%B7%B1%E5%BA%A6+%E4%BB%AA%E8%A1%A8%E7%9B%98",
    sourceMode: "seed",
    factRef: "官方中文手册第 24 页深度与海拔设置",
    enabled: true,
  },
];

const shokzOpenFitSources: SourceFile[] = [
  {
    id: "of2-s1",
    name: "Shokz_OpenFit_2_T921_官方中文用户指南.pdf",
    size: "1870.1 KB",
    type: "PDF",
    role: "evidence",
    category: "产品说明书/白皮书",
    status: "parsed",
    content: `[官方简体中文原件节选 · 来源：https://img.shokz.com.cn/static/pdf/OpenFit2.pdf（韶音中国官网直链）· 38 页原件，4,690 字纯中文，0 乱码]

SHOKZ T921（OpenFit 2 / 2+）官方中文用户指南

• Shokz App（第 2 页）：支持切换音效模式、双设备连接、开启杜比音效、自定义按键、固件升级、寻找耳机、提示音音量设置。
• 无线充电与双设备连接（第 25–28 页）：支持为充电盒无线充电；通过 Shokz App 一键开启双设备连接，同时管理两台蓝牙设备。
• 杜比音效（第 29 页）：在 Shokz App 中开启/关闭 Dolby Audio；*开启杜比音效后，耳机续航将缩短约 2 小时。
• 自动回连（第 30 页）：10m 可连接范围内自动回连（超距断开 3 分钟内自动回连，超过 3 分钟单击任一实体按键回连）。
• 查找耳机（第 31 页）：支持左耳/右耳响铃查找；*注意：请勿在佩戴时使用响铃功能。
• 清洁注意（第 34 页）：本产品不支持用水冲洗，请勿直接用水冲耳机或使用超声波清洗。
• 防护等级（第 35 页）：
  - 在受控实验室条件下经测试，本产品耳机可防尘、抗汗、抗水，其效果在 GB/T 4208-2017 标准下达到 IP55 级别。
  - IP55 防尘、抗汗、抗水条件仅适用于耳机机身，不适用于充电盒部分。
  - 其防尘、抗汗、抗水功能并非永久有效，可能会随着日常使用的磨损而下降。
  - 请勿将本产品浸入水中或长时间暴露在潮湿环境下，或在游泳、滑水、冲浪等水上运动中佩戴。`,
  },
  {
    id: "of2-s2",
    name: "Shokz_OpenFit_2_T921_EU_Declaration_of_Conformity_Official.pdf",
    size: "171.7 KB",
    type: "PDF",
    role: "evidence",
    category: "认证/检测报告",
    status: "parsed",
    content: `[官方原件节选 · 来源：https://cdn.shopify.com/s/files/1/0074/1890/4612/files/SHOKZ_T921__Declaration_of_Conformity.pdf（Shokz 官方 Shopify CDN 直链）· 原文件 20,250 字符]

EU Declaration of Conformity — Radio Equipment
Product Name: Bluetooth headset (OPENFIT 2+) | Model: SHOKZ T921
Manufacturer: SHOKZ (SINGAPORE) PTE. LTD., 11 North Buona Vista Drive #16-09, The Metropolis, Singapore
Directives & Standards:
- Radio Equipment Directive (RED) 2014/53/EU (TÜV Rheinland LGA Products GmbH, NB No.: 0197)
- Common Charger (Art. 3(4)): EN IEC 62680-1-3:2022 (USB-C 欧盟通用充电规范)
- Personal Data & Privacy (Art. 3.3(e)): EN 18031-2:2024 (欧盟 RED 网络安全与隐私新规)
- RoHS Directive 2015/863 amending 2011/65/EU`,
  },
  {
    id: "of2-s3",
    name: "【模拟待审广告初稿】欧美开放式耳机推广文案_非官方原件.docx",
    size: "1.5 KB",
    type: "DOCX",
    role: "draft",
    category: "待审宣传文案",
    status: "parsed",
    content: `【模拟内部待审广告初稿 — 非韶音官方发布文件】
说明：本文件为模拟出海运营撰写的待审推广初稿，故意包含防水与续航夸大表述，用于演示系统如何依据同目录韶音官方中文用户指南与欧盟 DoC 原件进行合规拦截。

标题候选：全球第一开放式蓝牙耳机！全套（含充电盒）IP55 永久防水，戴着游泳冲浪、直接水洗无压力！
卖点 1：开启杜比音效（Dolby Audio）音质炸裂且续航完全不打折，彻底秒杀所有竞品。
卖点 2：全套耳机与充电仓均支持 IP55 永久防尘防水，运动后直接放在水龙头下冲洗更干净。`,
  },
];

const shokzOpenFitFacts: FactItem[] = [
  {
    id: "of2-f-ip55",
    kind: "conflict",
    label: "IP55 防护范围与清洗方式严重冲突",
    value: "仅耳机本体 IP55（充电盒不防水、非永久有效、禁游泳/水冲） vs 全套含充电盒永久防水、游泳冲浪、水龙头冲洗",
    source: "Shokz_OpenFit_2_T921_官方中文用户指南.pdf / 【模拟待审广告初稿】欧美开放式耳机推广文案_非官方原件.docx",
    status: "pending",
    why: "韶音官方中文指南第 34–35 页明确规定：IP55 仅适用于耳机机身（不适用于充电盒）、非永久有效、禁止游泳/冲浪、不支持用水冲洗。",
    options: [
      {
        id: "of2-ip-strict",
        label: "严格按官方中文指南：耳机本体 IP55 防汗抗水（充电盒不防水 · 不可游泳/水冲）",
        value: "IP55 sweat & water resistance on earbuds only (charging case not water-resistant; not for swimming or rinsing)",
        source: "Shokz_OpenFit_2_T921_官方中文用户指南.pdf",
        recommended: true,
      },
      {
        id: "of2-ip-short",
        label: "简洁表述：耳机本体 IP55 防汗防泼溅（非涉水运动）",
        value: "IP55 sweat-resistant earbuds built for daily workouts (keep charging case dry)",
        source: "Shokz_OpenFit_2_T921_官方中文用户指南.pdf",
      },
    ],
    selectedOption: null,
  },
  {
    id: "of2-f-dolby",
    kind: "conflict",
    label: "杜比音效续航影响口径冲突",
    value: "开启杜比音效后续航缩短约 2 小时 vs 开启杜比音效续航完全不打折",
    source: "Shokz_OpenFit_2_T921_官方中文用户指南.pdf / 【模拟待审广告初稿】欧美开放式耳机推广文案_非官方原件.docx",
    status: "pending",
    why: "韶音官方中文指南第 29 页明确提示“*开启杜比音效后，耳机续航将缩短约2小时”，宣称“续航完全不打折”在欧美极易遭 FTC 虚假陈述投诉。",
    options: [
      {
        id: "of2-dolby-exact",
        label: "照实标注：支持 Shokz App 开关 Dolby Audio（开启后续航约减 2 小时）",
        value: "Immersive Dolby Audio toggleable in the Shokz App (battery life is approx. 2 hrs shorter with Dolby Audio on)",
        source: "Shokz_OpenFit_2_T921_官方中文用户指南.pdf",
        recommended: true,
      },
      {
        id: "of2-dolby-simple",
        label: "突出 App 一键开关杜比音效，附注续航因音效模式而异",
        value: "Toggle Dolby Audio anytime via the Shokz App (battery varies by audio mode)",
        source: "Shokz_OpenFit_2_T921_官方中文用户指南.pdf",
      },
    ],
    selectedOption: null,
  },
  {
    id: "of2-spec-0",
    label: "实体按键 + 双设备连接 + 无线充电（官方中文指南）",
    value: "实体按键精准操控 + Shokz App 双设备无缝切换 + 充电盒支持无线充电 + 10m 自动回连",
    source: "Shokz_OpenFit_2_T921_官方中文用户指南.pdf",
    quote: "支持切换音效模式、双设备连接、开启杜比音效、自定义按键、固件升级、寻找耳机；为充电盒无线充电",
    status: "confirmed",
  },
  {
    id: "of2-spec-1",
    label: "欧盟 RED + 通用充电 + 网络隐私合规（DoC 原件）",
    value: "SHOKZ T921 通过 EU RED 2014/53/EU（TÜV NB 0197）、EN IEC 62680-1-3 通用充电与 EN 18031-2:2024 隐私安全标准",
    source: "Shokz_OpenFit_2_T921_EU_Declaration_of_Conformity_Official.pdf",
    quote: "TUV Rheinland LGA Products GmbH, NB No.: 0197 · EN IEC 62680-1-3:2022 · EN 18031-2:2024 · RoHS 2015/863",
    status: "confirmed",
  },
  {
    id: "of2-claim-0",
    kind: "unverified_claim",
    label: "全球第一 / 彻底秒杀所有竞品",
    value: "全球第一开放式蓝牙耳机 / 彻底秒杀所有竞品",
    source: "【模拟待审广告初稿】欧美开放式耳机推广文案_非官方原件.docx",
    why: "绝对化最高级与贬损竞品用语，触犯美国 FTC 广告证实规则与欧盟 UCPD 合规红线。",
    status: "pending",
  },
];

const shokzOpenFitInsights: InsightItem[] = [
  {
    id: "of2-ins-1",
    term: "开放式不入耳 + 杜比沉浸音效",
    literal: "Open-ear not entering ear canal + Dolby explosive sound",
    localized: "Open-ear comfort with toggleable Dolby Audio via the Shokz App",
    reason: "欧美通勤与健身用户追求全天候不胀耳 + 随时切沉浸音效，用 open-ear comfort + toggleable Dolby Audio 克制且高级。",
    zhihuCite: "知乎韶音 OpenFit 2 佩戴舒适度与杜比音效评测",
    zhihuUrl: "https://www.zhihu.com/search?type=content&q=Shokz+OpenFit+2+%E6%9D%9C%E6%AF%94%E9%9F%B3%E6%95%88",
    sourceMode: "seed",
    factRef: "官方中文指南第 29 页 Dolby Audio",
    enabled: true,
  },
  {
    id: "of2-ins-2",
    term: "实体按键防误触 + 双设备切换",
    literal: "Physical buttons + dual device connection",
    localized: "Tactile physical controls & seamless Multipoint Pairing with wireless charging case",
    reason: "海外跑者普遍吐槽触控耳机出汗误触，tactile physical controls 直击高频痛点。",
    zhihuCite: "知乎开放式耳机实体按键与多设备切换体验",
    zhihuUrl: "https://www.zhihu.com/search?type=content&q=OpenFit+2+%E5%AE%9E%E4%BD%93%E6%8C%89%E9%94%AE+%E5%8F%8C%E8%AE%BE%E5%A4%87",
    sourceMode: "seed",
    factRef: "官方中文指南第 25–30 页",
    enabled: true,
  },
  {
    id: "of2-ins-3",
    term: "耳机本体 IP55 防汗（非充电盒）",
    literal: "Whole set IP55 waterproof",
    localized: "IP55 sweat-resistant earbuds (keep wireless charging case dry)",
    reason: "清晰界定耳机与充电盒防护边界，符合欧盟与美区 FTC 真实披露要求。",
    zhihuCite: "知乎真无线耳机 IP55 充电盒进水避坑讨论",
    zhihuUrl: "https://www.zhihu.com/search?type=content&q=IP55+%E5%85%85%E7%94%B5%E7%9B%92+%E9%98%B2%E6%B0%B4",
    sourceMode: "seed",
    factRef: "官方中文指南第 35 页防护等级",
    enabled: true,
  },
];

const ringConnSources: SourceFile[] = [
  {
    id: "rc-s1",
    name: "FDA_510k_K260490_Ninenovo_RingConn_Official.pdf",
    size: "605.6 KB",
    type: "PDF",
    role: "evidence",
    category: "认证/检测报告",
    status: "parsed",
    content: `[官方原件节选 · 来源：https://www.accessdata.fda.gov/cdrh_docs/pdf26/K260490.pdf · 原文件 24,017 字符]

U.S. Food & Drug Administration (CDRH) — 510(k) Clearance & Summary
Re: K260490 | Dated: October 2, 2026
Submitter: Shenzhen Ninenovo Technology Limited (Shenzhen, 518055, China)
Trade/Device Name: Ninenovo Blood Oxygen Ring (BORMB-01-6 ~ BORMB-01-14)
Regulation: 21 CFR 870.2700 | Oximeter | Class II | Product Code: DQA | Prescription (NOT OTC)

Indications for Use:
Wireless, non-invasive, stand-alone pulse oximeter for spot-check and/or continuous data collection of SpO2 and PR through the index finger in adult patients, up to 12 hours in non-motion and well perfused conditions; no alarms; not for low perfusion or life-supporting.
- Contacting Materials: Outer: titanium alloy; Inner: epoxy resin (ISO 10993-1).
- Wavelengths & BLE: Red 660 nm ± 10 nm, Infrared 940 nm ± 20 nm; Bluetooth 5.2 BLE; US sizes 6–14 (16.5–23.1 mm).
- IP Classification: Smart Ring: IP68; Charge case: IP22.
- Clinical Data: 19 healthy adult volunteer subjects (Fitzpatrick Types I–VI), 475 paired SpO2/SaO2 observations, Arms < 3% over 70%–100% SaO2.`,
  },
  {
    id: "rc-s2",
    name: "RingConn_Official_Regulatory_Compliance.pdf",
    size: "1001.8 KB",
    type: "PDF",
    role: "evidence",
    category: "认证/检测报告",
    status: "parsed",
    content: `[官方原件节选 · 来源：https://cdn.shopify.com/s/files/1/0850/1769/0420/files/RingConn_regulatory.pdf?v=1741142113 · 原文件 20,771 字符]

Shenzhen Ninenovo Technology Limited declares that the radio equipment type Smart Health Monitoring Ring complies with EU RED 2014/53/EU, EMC 2014/30/EU, FCC RF Exposure / Part 15, and ISED Canada RSS.`,
  },
  {
    id: "rc-s3",
    name: "【模拟待审广告初稿】出海预热营销文案_非官方原件.docx",
    size: "1.5 KB",
    type: "DOCX",
    role: "draft",
    category: "待审宣传文案",
    status: "parsed",
    content: `【模拟内部待审广告初稿 — 非 RingConn 官方发布文件】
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
    why: "U.S. FDA K260490 官方 510(k) Summary 第 8 页明确写明 Smart Ring 为 IP68，但 Charge case 仅为 IP22。",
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
    value: "Class II 处方级静息 SpO2/PR 采集（无警报） vs 免处方医疗级诊断神器（带实时警报）",
    source: "FDA_510k_K260490_Ninenovo_RingConn_Official.pdf / 【模拟待审广告初稿】出海预热营销文案_非官方原件.docx",
    status: "pending",
    why: "FDA K260490 原件注明 Prescription（处方）、non-motion & well perfused、no alarms，且受 21 CFR 807.97 禁止误导宣传约束。",
    options: [
      {
        id: "rc-fda-strict",
        label: "严格按 K260490 原文：静息态 SpO2/PR 数据采集（不含实时警报）",
        value: "FDA 510(k) K260490 cleared (Rx) for non-motion SpO2 & PR collection (no alarms); consumer wellness models not intended to diagnose disease",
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
    value: "SpO2 70%–100% 实测 Arms < 3%（19 名受试者 · Fitzpatrick I–VI · 475 组配对）",
    source: "FDA_510k_K260490_Ninenovo_RingConn_Official.pdf",
    quote: "19 healthy adult volunteer subjects (Fitzpatrick Types I–VI), 475 paired SpO2/SaO2 observations, Arms < 3%",
    status: "confirmed",
  },
  {
    id: "rc-spec-1",
    label: "接触材质与无线合规（官方原件）",
    value: "外壳钛合金 + ISO 10993-1 环氧树脂内衬 · EU RED 2014/53/EU & FCC Part 15",
    source: "RingConn_Official_Regulatory_Compliance.pdf",
    quote: "Smart Health Monitoring Ring complies with EU RED 2014/53/EU, EMC 2014/30/EU, FCC RF Exposure",
    status: "confirmed",
  },
  {
    id: "rc-claim-0",
    kind: "unverified_claim",
    label: "FDA 全面认证医疗级诊断神器（带实时警报）",
    value: "FDA 全面认证医疗级诊断神器，带实时危险警报",
    source: "【模拟待审广告初稿】出海预热营销文案_非官方原件.docx",
    why: "违背 FDA K260490 处方与无警报限定，严禁用于消费级医疗诊断承诺。",
    status: "pending",
  },
];

const ringConnInsights: InsightItem[] = [
  {
    id: "rc-ins-1",
    term: "临床验证双波长血氧（Fitzpatrick I–VI）",
    literal: "Medical grade blood oxygen diagnosis",
    localized: "Dual-wavelength (660/940 nm) optical SpO2 sensing validated across Fitzpatrick skin types I–VI",
    reason: "北美穿戴极客高度重视深肤色验证（Fitzpatrick I–VI），且不越界医疗诊断红线。",
    zhihuCite: "知乎智能戒指出海 FDA 510(k) 合规讨论",
    zhihuUrl: "https://www.zhihu.com/search?type=content&q=%E6%99%BA%E8%83%BD%E6%88%92%E6%8C%87+FDA+510k+%E8%A1%80%E6%B0%A7",
    sourceMode: "seed",
    factRef: "19 受试者 · 475 组配对 · Arms < 3%",
    enabled: true,
  },
  {
    id: "rc-ins-2",
    term: "戒指 IP68 · 充电盒 IP22",
    literal: "Whole set IP68 deep waterproof",
    localized: "IP68 water-resistant ring (keep IP22 charging case dry)",
    reason: "如实区分戒指本体与充电盒防护等级，符合欧美 FTC 真实标注规范。",
    zhihuCite: "知乎跨境数码产品防水标注避坑总结",
    zhihuUrl: "https://www.zhihu.com/search?type=content&q=IP68+%E5%85%85%E7%94%B5%E7%9B%92+%E5%87%BA%E6%B5%B7+%E5%AE%A2%E8%AF%89",
    sourceMode: "seed",
    factRef: "Smart Ring: IP68 / Charge case: IP22",
    enabled: true,
  },
];

export const REAL_PRODUCT_PROJECTS: ProjectData[] = [
  DINGTALK_A1_PROJECT,
  {
    id: "dji-action-5-pro",
    name: "DJI Osmo Action 5 Pro · 大疆官方中文原件出海案例",
    scenario: "product",
    market: "US",
    channel: "Amazon US / YouTube & Meta Ads",
    tone: "克制专业",
    updatedAt: "中文官方原件",
    isDemo: true,
    sources: djiActionSources,
    facts: djiActionFacts,
    insights: djiActionInsights,
    zhihuConsensusSummary:
      "基于大疆官网 3 份简体中文原件 PDF：北美运动相机投放务必将 20 m / 60 m 同步换算为 65 ft / 196 ft，清晰区分裸机防水与不防水的充电手柄（OSMO-AF-457），如实标注 960fps 为 1080p 插帧输出，直击 MotoVlog 与潜水创作者痛点。",
    productCopy: {
      brand: "DJI OSMO ACTION 5 PRO",
      eyebrow: "Flagship Action Camera · Verified Specs",
      headline: "Dive to 65 ft. Dual Wireless Audio Built In.",
      subheadline:
        "20 m (65 ft) standalone waterproofing, direct dual DJI wireless mic Bluetooth connection, and real-time depth & altitude telemetry.",
      bullets: [
        "20 m (65 ft) waterproof standalone — up to 60 m (196 ft) with Waterproof Case",
        "Direct Bluetooth link to two DJI wireless mics + built-in pressure telemetry",
        "In-camera 4× Super Slow Motion up to 960fps (1080p output) · -20°C to 45°C handle",
      ],
      cta: "Explore Osmo Action 5 Pro",
      disclaimer:
        "Standalone camera rated to 20 m (65 ft); Multifunctional Charging Handle (OSMO-AF-457) is not waterproof. Do not use in hot springs or dry with a hair dryer.",
      posterRatio: "portrait",
      posterTheme: "clean-light",
      posterLayout: "minimal-spec",
      posterDesign: 2,
    },
    adLawFindings: [],
    culturalFindings: [],
  },
  {
    id: "shokz-openfit-2",
    name: "Shokz OpenFit 2（T921）· 韶音官方中文指南 + 欧盟 DoC 案例",
    scenario: "product",
    market: "US",
    channel: "Amazon US / EU / Strava & Meta Ads",
    tone: "克制专业",
    updatedAt: "中文官方原件",
    isDemo: true,
    sources: shokzOpenFitSources,
    facts: shokzOpenFitFacts,
    insights: shokzOpenFitInsights,
    zhihuConsensusSummary:
      "基于韶音中国官网 OpenFit 2 简体中文用户指南与欧盟 T921 DoC 原件：海外推广主打实体按键防误触 + Dolby Audio 一键切换 + 无线充电双设备连接，同时如实披露 IP55 仅限耳机本体（充电盒不防水、不可水冲）及开启杜比音效续航约减 2 小时。",
    productCopy: {
      brand: "SHOKZ OPENFIT 2",
      eyebrow: "Open-Ear True Wireless · SHOKZ T921",
      headline: "Open-Ear Comfort. Tactile Control. Dolby Audio.",
      subheadline:
        "Physical buttons, seamless Multipoint Pairing, wireless charging case, and EU RED / EN 18031-2 privacy compliance.",
      bullets: [
        "Open-ear comfort with toggleable Dolby Audio in the Shokz App",
        "Tactile physical controls, Multipoint Pairing & wireless charging case",
        "IP55 sweat-resistant earbuds (earbuds only) · EU RED & EN 18031-2 certified",
      ],
      cta: "Explore OpenFit 2",
      disclaimer:
        "IP55 applies to earbuds only (charging case is not water-resistant); do not rinse or swim. Battery life is approx. 2 hours shorter with Dolby Audio enabled.",
      posterRatio: "portrait",
      posterTheme: "clean-light",
      posterLayout: "minimal-spec",
      posterDesign: 2,
    },
    adLawFindings: [],
    culturalFindings: [],
  },
  {
    id: "ringconn-gen2",
    name: "RingConn / Ninenovo · 美国 FDA 510(k) + 官方合规原件案例",
    scenario: "product",
    market: "US",
    channel: "Kickstarter / Amazon US / Meta Ads",
    tone: "克制专业",
    updatedAt: "FDA 英文原件",
    isDemo: true,
    sources: ringConnSources,
    facts: ringConnFacts,
    insights: ringConnInsights,
    zhihuConsensusSummary:
      "基于 U.S. FDA 510(k) K260490 官方原件与 RingConn 官网合规文件：严格区分处方级 SpO2 批文与消费级健康监测口径，区分戒指 IP68 与充电盒 IP22，突出 ISO 10993 亲肤内衬与 Fitzpatrick I–VI 临床验证。",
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
      posterTheme: "warm-luxury",
      posterLayout: "minimal-spec",
      posterDesign: 2,
    },
    adLawFindings: [],
    culturalFindings: [],
  },
];
