// 运行：node e2e/reconcile.test.mts（Node 22.18+ / 24 原生支持 TS 类型剥离）
import assert from "node:assert/strict";
import { test } from "node:test";
import { reconcileDraft } from "../src/product/reconcile.ts";

// 逐字摘自大疆官方简体中文 PDF（用户手册 v1.0 与多功能充电手柄指南）
const manual = {
  name: "DJI_Osmo_Action_5_Pro_官方中文用户手册_v1.0.pdf",
  content: [
    "• 超级慢动作可进行 4 倍插帧慢放，最高可以生成 960fps 慢速的视频。",
    "• 一个视频素材中最多可以添加 6 个超级慢动作镜头。",
    "• 超级慢动作仅支持帧率不低于 100fps 的 4K/2.7K/1080P 16:9 视频素材，生成的超级慢动作视频均为 1080p 格式。",
    "• 视频的第 1.5 秒和最后的 2 秒不支持生成超级慢动作。",
    "产品裸机防水深度最大为 20 米。推荐配合 Osmo Action 60 米防水壳使用，防水深度最大为60 米。",
    "2. 请勿在温泉、腐蚀性液体、极端水环境、不明液体环境中使用产品。",
    "2. 禁止用吹风机吹干设备，否则将导致麦克风膜及内置透气膜破裂而进水。",
    "• 电池收纳盒不防水，应避免液体溅入，请勿在水下使用。",
    "• 触摸屏在水下无法正常使用，此时通过相机的按键进行拍录。",
  ].join("\n"),
};
const handle = {
  name: "DJI_Osmo_Action_多功能充电手柄_官方中文指南.pdf",
  content: "2.4 使用注意事项\n• 产品不防水，请勿在水下使用。\n• 连接麦克风使用时需确保充电手柄有电量。",
};
const docs = [manual, handle];

test("catches every planted problem with the matching official quote", () => {
  const draft = [
    "说明：本文件为模拟待审初稿。",
    "标题候选：全球最强旗舰运动相机！原生 4K 960fps 超慢动作，裸机 60 米深潜 + 充电手柄全套水下畅拍，温泉海浪通吃！",
    "卖点 1：水下 20 米直接触屏操作无压力。",
    "卖点 2：彻底秒杀 GoPro，出水后用吹风机一吹即干，全天候零故障。",
  ].join("\n");
  const r = reconcileDraft(draft, docs);
  const by = (hit: string) => r.findings.find((f) => f.hit.includes(hit));
  assert.equal(by("裸机 60")?.kind, "numeric");
  assert.match(by("裸机 60")!.officialQuote!, /裸机防水深度最大为 20 米/);
  assert.equal(by("4K 960fps")?.kind, "numeric");
  assert.match(by("4K 960fps")!.officialQuote!, /均为 1080p 格式/);
  assert.match(by("4K 960fps")!.why, /插帧/);
  assert.match(by("充电手柄全套水下")!.officialQuote!, /产品不防水/);
  assert.equal(by("充电手柄全套水下")!.officialSource, handle.name);
  assert.match(by("温泉")!.officialQuote!, /请勿在温泉/);
  assert.match(by("触摸屏")?.officialQuote ?? by("触屏")!.officialQuote!, /触摸屏在水下无法正常使用/);
  assert.match(by("吹风机")!.officialQuote!, /禁止用吹风机/);
  assert.equal(by("秒杀 GoPro")?.kind, "comparative");
  assert.equal(by("全球最强")?.kind, "absolute");
  assert.equal(by("零故障")?.kind, "absolute");
  assert.ok(r.score >= 75, `combined risk should be high, got ${r.score}`);
  assert.equal(r.scoreAfter, 0, "fixing every finding should clear the risk");
});

test("does not flag feature limitations or already-compliant wording", () => {
  const draft = [
    "卖点：4 倍插帧超级慢动作，最高 960fps，输出 1080p。",
    "卖点：裸机防水 20 米，搭配 60 米防水壳可下潜 60 米。",
    "提示：请勿在温泉中使用，充电手柄不防水。",
  ].join("\n");
  const r = reconcileDraft(draft, docs);
  assert.deepEqual(r.findings.map((f) => `${f.kind}:${f.hit}`), []);
  assert.equal(r.score, 0);
});

test("unrelated draft text produces no findings", () => {
  const r = reconcileDraft("卖点：支持双麦克风蓝牙直连，录音清晰。", docs);
  assert.equal(r.findings.length, 0);
});

// 逐字摘自钉钉官方《DingTalk A1 硬件参数表》《快速了解》（2026-12-05 抓取）
const a1Docs = [
  {
    name: "DingTalk_A1_硬件参数表_钉钉官方.md",
    content: ["- 旗舰版 存储：64 GB", "- 青春版 存储：32 GB", "- 青春版 录音时长：45 小时连续录音", "- 极限工作温度：-20-50度（超过自动关机"].join("\n"),
  },
  {
    name: "DingTalk_A1_快速了解_钉钉官方.md",
    content: [
      "### 1、沟通小助理 - 随时随地无感记录沟通信息",
      "60 天超长待机",
      "个人使用无需担心频繁充电使用，超长 60 天待机，可连续录制 45 小时以上；660 毫安电池",
      "不仅支持对候选人面试表现进行解读，还可以对候选人学习能力、抗压能力、逻辑能力、MBTI 性格等各方面进行洞察",
    ].join("\n"),
  },
];

test("AI recorder case: exaggerated specs, temperature and target-market law", () => {
  const draft = [
    "卖点 1：连续录音 100 小时，待机 180 天。",
    "卖点 2：青春版同样 64GB 超大存储，-30℃ 极寒户外照样录。",
    "卖点 3：随时随地无感记录沟通信息，谈判偷偷录，对方完全察觉不到。",
    "卖点 4：AI 自动给候选人做 MBTI 性格洞察，HR 直接按分数筛人。",
  ].join("\n");
  const r = reconcileDraft(draft, a1Docs, { market: "US" });
  const by = (hit: string) => r.findings.find((f) => f.hit.includes(hit));
  assert.match(by("100 小时")!.officialQuote!, /45 小时/);
  assert.match(by("180 天")!.officialQuote!, /60 天/);
  assert.equal(by("64GB")?.hit, "青春版同样 64GB");
  assert.match(by("64GB")!.officialQuote!, /青春版 存储：32 GB/);
  assert.match(by("-30℃")!.officialQuote!, /-20-50度/);
  const consent = by("无感记录")!;
  assert.equal(consent.kind, "market");
  assert.ok(consent.officialEcho, "the phrase comes from official Chinese copy");
  assert.match(consent.why, /632/);
  assert.equal(by("MBTI")?.kind, "market");
  assert.equal(r.scoreAfter, 0);
  // 已合规的写法不应被判定
  const clean = reconcileDraft("卖点：连续录音 45 小时，待机 60 天，录音前请告知并取得各方同意。", a1Docs);
  assert.equal(clean.findings.length, 0);
});
