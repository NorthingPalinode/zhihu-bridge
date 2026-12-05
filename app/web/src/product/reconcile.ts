/**
 * 推广初稿 × 官方原件 逐句对账（纯确定性，无模型调用）。
 *
 * 三类问题：
 *  1. 数值口径与官方不符：同一限定词下数值不同（裸机 60 米 vs 官方裸机 20 米），
 *     或输出规格不符（原生 4K 960fps vs 官方 960fps 均为 1080p 格式）。
 *  2. 违背官方禁用/警示：草稿鼓励的用法正是官方原文写明「请勿/禁止/不防水」的用法。
 *  3. 绝对化与贬低竞品：最强、零故障、秒杀 GoPro 等无法举证的说法。
 *
 * 只依赖传入的文本，便于单测与在任意项目上复用。
 */

export type ReconcileKind = "numeric" | "prohibition" | "market" | "comparative" | "absolute";

export interface OfficialDoc {
  name: string;
  content: string;
}

export interface ReconcileFinding {
  id: string;
  kind: ReconcileKind;
  weight: number;
  /** 草稿原句（展示用） */
  sentence: string;
  /** 草稿中命中的片段（高亮用） */
  hit: string;
  /** 官方原文依据（绝对化/贬低竞品类可能为空） */
  officialQuote?: string;
  officialSource?: string;
  why: string;
  /** 中文合规改法 */
  fix: string;
  /** 用于检索知乎同行经验的关键短语（如「触摸屏」「裸机 防水深度」） */
  topic: string;
  /** officialQuote 是「官方中文同样这样写」（国内可用、海外照搬违法），而不是推翻草稿的原文 */
  officialEcho?: boolean;
  /** 英文检索词：用 global_search 找监管原文与律所解读 */
  lawQuery?: string;
}

export interface ReconcileOptions {
  /** 目标市场，决定适用哪些当地法规；默认 US */
  market?: string;
}

export interface ReconcileResult {
  findings: ReconcileFinding[];
  score: number;
  /** 把每一处按 fix 改掉后重新对账得到的剩余风险分 */
  scoreAfter: number;
  sentenceCount: number;
}

export const KIND_LABEL: Record<ReconcileKind, string> = {
  numeric: "数值与官方不符",
  prohibition: "违背官方警示",
  market: "触犯目标市场法规",
  comparative: "贬低竞品",
  absolute: "绝对化宣称",
};

const WEIGHT: Record<ReconcileKind, number> = { numeric: 22, prohibition: 20, market: 22, comparative: 16, absolute: 10 };

const PROHIBITION_CUE = /请勿|禁止|严禁|切勿|不得|不防水|无法正常使用|无法使用|不可用于|do not|never|not waterproof/i;
const DRAFT_NEGATION = /请勿|禁止|严禁|切勿|不得|不要|避免|不防水|无法|不支持|do not|never|avoid/i;
/** 单独命中即可判定的高危场景词 */
const HAZARD_TERMS = ["温泉", "桑拿", "吹风机", "烘干", "热水", "沸水", "微波", "腐蚀性液体", "冲洗", "水洗", "浸泡", "浸入", "洗碗机", "冰块", "hot spring", "sauna", "hair dryer"];
const STOP_BIGRAMS = new Set(["产品", "使用", "请勿", "禁止", "严禁", "设备", "相机", "进行", "可以", "支持", "以及", "一起", "功能", "时候", "需要", "相关", "无法", "正常", "不防", "防水", "官方", "本产", "直接", "时间", "长时", "一定", "不要", "这样", "所有"]);
const SYNONYMS: [RegExp, string][] = [
  [/触屏/g, "触摸屏"],
  [/下水|入水/g, "水下"],
  [/吹干/g, "吹风机"],
];

const ABSOLUTE_RE = /全球最强|史上最强|全网最强|最强|全球第一|行业第一|第一品牌|No\.?\s*1\b|#1\b|顶级|零故障|零误差|永不(?:损坏|故障|进水|泄露)|绝对(?:防水|安全|隐私)|100\s*[%％]\s*(?:防水|安全|有效)|world'?s\s+(?:best|first|strongest)|\bbest[- ]in[- ]class\b|zero\s+failures?/gi;
const COMPARATIVE_RE = /(?:彻底)?(?:秒杀|吊打|碾压|完胜|干翻|吊锤|远超|完爆|beats?|crushes|destroys|better than|outperforms?)\s*(GoPro|Insta360|影石|索尼|Sony|苹果|Apple|AirPods|Bose|Oura|三星|Samsung|华为|小米|[A-Z][A-Za-z0-9-]{2,}|所有竞品|同行|友商)/gi;
const OUTPUT_RES_RE = /(?:均为|输出|导出|output(?:s|ted)?(?:\s+(?:at|in))?|exported\s+(?:at|in)|为)\s*(\d{3,4}\s*[pP]|\d(?:\.\d)?\s*[kK])\s*(?:格式|输出)?/g;
const RES_TOKEN_RE = /\b(\d{3,4})\s*[pP]\b|\b(\d(?:\.\d)?)\s*[kK]\b/g;
const SPEC_UNIT_RE = /(\d+(?:\.\d+)?)\s*(米|m\b|ft\b|英尺|小时|h\b|mAh|W\b|fps|GB|TB)/gi;
const QUALIFIER_SPEC: { qualifier: string; family: RegExp; topic: string }[] = [
  { qualifier: "裸机", family: /防水|深|潜|水下|waterproof|depth|dive/i, topic: "裸机 防水深度" },
  { qualifier: "单机", family: /防水|深|潜|续航|battery/i, topic: "单机 续航" },
  { qualifier: "标准模式", family: /续航|小时|battery/i, topic: "续航 实测" },
  { qualifier: "青春版", family: /存储|内存|容量|GB|TB/i, topic: "青春版 存储" },
  { qualifier: "旗舰版", family: /存储|内存|容量|GB|TB/i, topic: "旗舰版 存储" },
];

/** 规格名 + 数值：草稿把官方规格往有利方向夸大（续航更长、充电更快） */
const SPEC_NOUNS: { noun: RegExp; unit: RegExp; better: "higher" | "lower"; topic: string }[] = [
  { noun: /连续录音|连续录制|录音时长|续航|播放时长/, unit: /^(?:小时|h)$/i, better: "higher", topic: "续航 实测" },
  { noun: /待机/, unit: /^天$/, better: "higher", topic: "待机 实测" },
  { noun: /充满|充电时间/, unit: /^(?:小时|分钟|h|min)$/i, better: "lower", topic: "充电 时间 实测" },
];
const NUM_UNIT_RE = /(\d+(?:\.\d+)?)\s*(小时|h\b|天|分钟|min\b)/gi;
const TEMP_VALUE_RE = /(零下|-|−)?\s*(\d+(?:\.\d+)?)\s*(?:℃|°C|度)/g;
const TEMP_RANGE_RE = /(-?\d+(?:\.\d+)?)\s*(?:℃|°C|度)?\s*[-~～至到]\s*(-?\d+(?:\.\d+)?)\s*(?:℃|°C|度)/;

/** 目标市场法规：照搬国内宣传语也会触犯的当地法律 */
const MARKET_RULES: { re: RegExp; why: Record<string, string>; fix: string; topic: string; lawQuery: string }[] = [
  {
    re: /偷偷录|偷录|无感记录|无痕录音|对方(?:完全)?(?:察觉|发现|知道)不到|秘密录音|secretly record/,
    why: {
      US: "美国加州、佛罗里达、伊利诺伊等十余州实行「所有当事人同意」录音法（如加州刑法典第 632 条）。宣传「偷偷录、对方察觉不到」等同于引导违法录音，平台会下架，还可能引发集体诉讼。",
      EU: "欧盟 GDPR 要求录音须有合法依据并告知当事人，暗中录音还可能触犯成员国刑法。",
    },
    fix: "改为：录音前请告知并取得在场各方同意；设备录音时有指示灯提示。",
    topic: "美国 录音 双方同意 法律",
    lawQuery: "California Penal Code 632 recording consent all parties",
  },
  {
    re: /性格洞察|MBTI|抗压能力.{0,6}(?:打分|评分|评估)|候选人.{0,12}(?:打分|评分)|按分数筛人/,
    why: {
      US: "美国 EEOC 明确：用 AI 做招聘决策同样适用反歧视法；纽约市第 144 号地方法要求自动化招聘工具做年度偏见审计并告知候选人。对候选人做性格推断并据此筛人，风险极高。",
      EU: "欧盟《人工智能法》把用于招聘筛选的 AI 列为高风险系统，须满足严格的合规义务。",
    },
    fix: "删除性格、MBTI、抗压打分；改为：经候选人同意后生成面试纪要，供面试官参考，不用于自动筛选。",
    topic: "AI 招聘 面试 性格测评 合规",
    lawQuery: "EEOC artificial intelligence hiring discrimination guidance",
  },
  {
    re: /检测团队成员|监控员工|员工.{0,6}(?:监控|监听)|谁在抱怨|关键词(?:提醒)?预警/,
    why: {
      US: "纽约、康涅狄格、特拉华等州要求雇主事先书面告知员工电子监控；暗中监测员工对话还可能触犯录音同意法。",
      EU: "欧盟 GDPR 要求员工监控具备必要性和透明度，德国等国还须与劳资委员会协商。",
    },
    fix: "改为：团队成员知情同意后，汇总会议纪要与待办；关键词提醒须事先告知相关成员。",
    topic: "员工监控 告知 法律",
    lawQuery: "New York electronic monitoring law employer notice employees",
  },
];

/** 警示主题 = 主语 + 共有片段 + 官方原文里的后果/场景词（进水、水下……），让知乎检索保留原意 */
function prohibitionTopic(subject: string, term: string, official: string): string {
  const context = official.match(/进水|损坏|破裂|腐蚀|短路|起雾|失灵|漏电|烫伤|水下|无法正常使用/g) ?? [];
  const words = [subject, term, ...context.filter((w) => !term.includes(w) && !subject.includes(w))].filter(Boolean);
  return [...new Set(words)].slice(0, 3).join(" ");
}

/** 草稿与官方警示句共有的最长中文片段，用作检索主题 */
function sharedPhrase(a: string, b: string): string {
  const runs = a.match(/[一-龥]{2,}/g) ?? [];
  for (let len = 6; len >= 2; len--) {
    for (const run of runs) {
      for (let i = 0; i + len <= run.length; i++) {
        const piece = run.slice(i, i + len);
        if (!STOP_BIGRAMS.has(piece) && b.includes(piece)) return piece;
      }
    }
  }
  return "";
}

function normalize(text: string): string {
  let out = text.normalize("NFKC");
  for (const [re, to] of SYNONYMS) out = out.replace(re, to);
  return out;
}

function bigrams(text: string): Set<string> {
  const out = new Set<string>();
  const cjk = text.match(/[一-龥]+/g) ?? [];
  for (const run of cjk) for (let i = 0; i < run.length - 1; i++) out.add(run.slice(i, i + 2));
  return out;
}

function sentencesOf(text: string): string[] {
  return text
    .split(/(?<=[。！？!?；;])|\r?\n/)
    .map((s) => s.trim())
    .filter((s) => s.length > 1);
}

/** 去掉草稿里的说明行和「标题候选：」这类字段名 */
function draftSentences(draft: string): string[] {
  const out: string[] = [];
  for (const line of draft.split(/\r?\n/)) {
    const raw = line.trim();
    if (!raw || /^【.*】$/.test(raw) || /^(?:说明|备注|注)[：:]/.test(raw)) continue;
    const body = raw.replace(/^[^：:]{1,10}[：:]\s*/, "");
    out.push(...sentencesOf(body));
  }
  return out;
}

function clausesOf(sentence: string): string[] {
  return sentence.split(/[，,、+＋]/).map((c) => c.trim()).filter(Boolean);
}

interface OfficialSentence {
  text: string;
  norm: string;
  source: string;
  /** 来自文件名的主语（如「充电手柄」），用于「产品不防水」这类省略主语的句子 */
  subject: string;
}

/** 去掉句首的列表符号、编号和「2.4 使用注意事项（第 8 页）：」这类章节标签 */
function stripLabel(text: string): string {
  return text
    .replace(/^[•·\-\s]+/, "")
    .replace(/^\d+[.、．)]\s*/, "")
    .replace(/^(?:\d+(?:\.\d+)*\s*)?[^：:。，,]{1,18}[：:]\s*(?=\S)/, "")
    .trim();
}

function docSubject(name: string): string {
  const m = name.match(/(充电手柄|收纳盒|充电盒|防水壳|遮光罩|手柄|耳机|戒指|电池)/);
  return m ? m[1] : "";
}

function officialSentences(docs: OfficialDoc[]): OfficialSentence[] {
  return docs.flatMap((doc) => {
    const subject = docSubject(doc.name);
    return sentencesOf(doc.content).map((text) => ({ text, norm: normalize(text), source: doc.name, subject }));
  });
}

/** 草稿里从限定词/规格名到数值的原文片段（如「青春版同样 64GB」），保证高亮和改写都能定位 */
function spanFrom(clause: string, lead: string, m: RegExpMatchArray): string {
  const start = clause.indexOf(lead);
  const end = m.index! + m[0].length;
  return start >= 0 && start < m.index! ? clause.slice(start, end) : m[0];
}

function findNumeric(sentence: string, official: OfficialSentence[]): Omit<ReconcileFinding, "id" | "weight" | "sentence">[] {
  const out: Omit<ReconcileFinding, "id" | "weight" | "sentence">[] = [];
  for (const clause of clausesOf(sentence)) {
    // 规则 1a：限定词 + 数值（裸机 60 米 vs 官方裸机 20 米）
    for (const { qualifier, family, topic } of QUALIFIER_SPEC) {
      if (!clause.includes(qualifier) || !family.test(clause + sentence)) continue;
      for (const m of clause.matchAll(SPEC_UNIT_RE)) {
        const unit = m[2].toLowerCase();
        for (const off of official) {
          const offClause = clausesOf(off.text.replace(/[。；]/g, "，")).find((c) => c.includes(qualifier) && family.test(c));
          if (!offClause) continue;
          const offNumbers = [...offClause.matchAll(SPEC_UNIT_RE)].filter((x) => x[2].toLowerCase() === unit).map((x) => x[1]);
          if (!offNumbers.length || offNumbers.includes(m[1])) continue;
          out.push({
            kind: "numeric",
            hit: spanFrom(clause, qualifier, m),
            officialQuote: off.text,
            officialSource: off.source,
            why: `官方原文写明「${qualifier}」对应 ${offNumbers[0]} ${m[2]}，草稿写成 ${m[1]} ${m[2]}，会让海外买家按错误的规格使用产品。`,
            fix: `按官方原文改为：${offClause.replace(/^[•·\-\s]+/, "").replace(/^本?产品/, "")}`,
            topic,
          });
          break;
        }
      }
    }
    // 规则 1b：同一锚点规格（如 960fps）下的输出分辨率不符
    for (const fps of clause.matchAll(/(\d{2,4})\s*fps/gi)) {
      const draftRes = [...clause.matchAll(RES_TOKEN_RE)].map((r) => (r[1] ? r[1] + "p" : r[2] + "K").toUpperCase());
      if (!draftRes.length) continue;
      const anchor = new RegExp(`${fps[1]}\\s*fps`, "i");
      const hasOutput = (o: OfficialSentence) => [...o.norm.matchAll(OUTPUT_RES_RE)].length > 0;
      const windows = official.flatMap((o, i) =>
        anchor.test(o.norm) ? [official.slice(Math.max(0, i - 2), i + 4).filter((w) => w.source === o.source)] : []);
      const window = windows.find((w) => w.some(hasOutput)) ?? [];
      for (const off of window) {
        const outputs = [...off.norm.matchAll(OUTPUT_RES_RE)].map((r) => r[1].replace(/\s+/g, "").toUpperCase());
        if (!outputs.length || draftRes.some((r) => outputs.includes(r))) continue;
        const interpolated = window.some((o) => /插帧/.test(o.text)) && /原生|native/i.test(clause);
        out.push({
          kind: "numeric",
          hit: clause,
          officialQuote: off.text,
          officialSource: off.source,
          why: `官方原文写明 ${fps[1]}fps 输出为 ${outputs[0]}，草稿写成 ${draftRes.join("/")}${interpolated ? "，并把「插帧」写成了「原生」" : ""}。`,
          fix: `按官方原文改为：最高 ${fps[1]}fps${interpolated ? " 插帧" : ""}超级慢动作，输出 ${outputs[0]}`,
          topic: "插帧 慢动作 分辨率",
        });
        break;
      }
    }
    // 规则 1c：规格名 + 数值被往有利方向夸大（连续录音 100 小时 vs 官方 45 小时）
    for (const spec of SPEC_NOUNS) {
      const noun = clause.match(spec.noun)?.[0];
      if (!noun) continue;
      const hours = (value: string, unit: string) => Number(value) / (/分钟|min/i.test(unit) ? 60 : 1);
      for (const m of clause.matchAll(NUM_UNIT_RE)) {
        if (!spec.unit.test(m[2])) continue;
        const draftValue = hours(m[1], m[2]);
        for (const off of official) {
          if (!spec.noun.test(off.text)) continue;
          const values = [...off.text.matchAll(NUM_UNIT_RE)].filter((x) => spec.unit.test(x[2]));
          if (!values.length) continue;
          const nums = values.map((x) => hours(x[1], x[2]));
          const limit = spec.better === "higher" ? Math.max(...nums) : Math.min(...nums);
          const exaggerated = spec.better === "higher" ? draftValue > limit : draftValue < limit;
          if (!exaggerated) break;
          const shown = values[nums.indexOf(limit)];
          out.push({
            kind: "numeric",
            hit: spanFrom(clause, noun, m),
            officialQuote: off.text,
            officialSource: off.source,
            why: `官方原文写明${noun} ${shown[1]} ${shown[2]}，草稿写成 ${m[1]} ${m[2]}，属于夸大宣传，海外消费者可据此索赔。`,
            fix: `按官方原文改为：${noun} ${shown[1]} ${shown[2]}`,
            topic: spec.topic,
          });
          break;
        }
      }
    }
    // 规则 1d：宣传的使用温度超出官方极限工作温度
    if (/温度|℃|°C|度|极寒|严寒|高温|户外/.test(clause)) {
      const rangeOf = (o: OfficialSentence) => {
        const m = o.norm.match(TEMP_RANGE_RE);
        return m && /温度/.test(o.text) ? { lo: Number(m[1]), hi: Number(m[2]), off: o } : null;
      };
      const ranges = official.map(rangeOf).filter((r): r is NonNullable<typeof r> => Boolean(r));
      const widest = ranges.find((r) => /极限/.test(r.off.text)) ?? ranges.sort((a, b) => (b.hi - b.lo) - (a.hi - a.lo))[0];
      if (widest) {
        for (const m of clause.matchAll(TEMP_VALUE_RE)) {
          const value = (m[1] ? -1 : 1) * Number(m[2]);
          if (value >= widest.lo && value <= widest.hi) continue;
          out.push({
            kind: "numeric",
            hit: m[0].trim(),
            officialQuote: widest.off.text,
            officialSource: widest.off.source,
            why: `官方原文的工作温度范围是 ${widest.lo} 至 ${widest.hi} 度，草稿宣传在 ${value} 度下使用，超出官方范围，设备可能关机或损坏。`,
            fix: `删除超范围的使用场景，并注明官方工作温度：${stripLabel(widest.off.text)}`,
            topic: value < widest.lo ? "低温 电池 关机" : "高温 电子设备 关机",
          });
        }
      }
    }
  }
  return out;
}

function findMarket(sentence: string, official: OfficialSentence[], market: string): Omit<ReconcileFinding, "id" | "weight" | "sentence">[] {
  const out: Omit<ReconcileFinding, "id" | "weight" | "sentence">[] = [];
  for (const rule of MARKET_RULES) {
    const matches = [...sentence.matchAll(new RegExp(rule.re.source, "g"))];
    if (!matches.length) continue;
    const first = matches[0];
    const last = matches[matches.length - 1];
    // 命中片段覆盖同一句里所有相关说法，改掉时才能一并清除
    const hit = sentence.slice(first.index!, last.index! + last[0].length);
    // 同样的说法如果出自官方中文资料，就把官方原文作为「国内宣传语照搬」的出处
    const echo = official.find((o) => matches.some((m) => o.text.includes(m[0])));
    out.push({
      kind: "market",
      hit,
      officialQuote: echo?.text,
      officialSource: echo?.source,
      officialEcho: Boolean(echo),
      why: rule.why[market] ?? rule.why.US,
      fix: rule.fix,
      topic: rule.topic,
      lawQuery: rule.lawQuery,
    });
  }
  return out;
}

function findProhibition(sentence: string, official: OfficialSentence[]): Omit<ReconcileFinding, "id" | "weight" | "sentence">[] {
  const out: Omit<ReconcileFinding, "id" | "weight" | "sentence">[] = [];
  const used = new Set<string>();
  for (const clause of clausesOf(sentence)) {
    if (DRAFT_NEGATION.test(clause)) continue;
    const norm = normalize(clause);
    const draftGrams = new Set([...bigrams(norm)].filter((g) => !STOP_BIGRAMS.has(g)));
    let best: { off: OfficialSentence; score: number; term: string } | undefined;
    for (const off of official) {
      if (!PROHIBITION_CUE.test(off.text) || used.has(off.text)) continue;
      const hazard = HAZARD_TERMS.find((t) => norm.toLowerCase().includes(t.toLowerCase()) && off.norm.toLowerCase().includes(t.toLowerCase()));
      // 只比对「被禁止的用法」本身，忽略「否则将导致……」这类后果说明，避免麦克风等部件名造成误判
      const action = off.norm.split(/[，,]?\s*(?:否则|以免|以防|从而|导致)/)[0];
      const own = [...bigrams(action)].filter((g) => !STOP_BIGRAMS.has(g) && draftGrams.has(g));
      const subjectHit = off.subject && /^本?产品/.test(stripLabel(off.text)) && norm.includes(off.subject);
      const subjectGrams = subjectHit ? [...bigrams(off.subject)].filter((g) => draftGrams.has(g)) : [];
      // 至少要有一个来自警示句本身（而非文件主语）的共同词，避免「充电手柄」类泛匹配
      const score = hazard ? 10 : own.length >= 2 || (own.length >= 1 && subjectGrams.length >= 2) ? own.length + subjectGrams.length : 0;
      if (score && (!best || score > best.score)) best = { off, score, term: hazard ?? sharedPhrase(norm, action) };
    }
    if (!best) continue;
    used.add(best.off.text);
    const subject = best.off.subject && /^本?产品/.test(stripLabel(best.off.text)) ? `（${best.off.subject}）` : "";
    out.push({
      kind: "prohibition",
      hit: clause,
      officialQuote: best.off.text,
      officialSource: best.off.source,
      why: `草稿鼓励的用法，官方原文${subject}明确警示不可这样使用。投放后既构成误导宣传，也可能导致用户损坏产品后集中索赔。`,
      fix: `删除该说法，并按官方原文补充警示：${stripLabel(best.off.text)}`,
      topic: prohibitionTopic(subject ? best.off.subject : "", best.term || sharedPhrase(norm, best.off.norm), best.off.norm),
    });
  }
  return out;
}

function findClaims(sentence: string): Omit<ReconcileFinding, "id" | "weight" | "sentence">[] {
  const out: Omit<ReconcileFinding, "id" | "weight" | "sentence">[] = [];
  for (const m of sentence.matchAll(COMPARATIVE_RE)) {
    out.push({
      kind: "comparative",
      hit: m[0],
      why: `点名贬低竞品「${m[1]}」：北美属于比较广告，需有同条件实测数据，否则可能面临 Lanham Act 虚假广告诉讼和 FTC 处罚。`,
      fix: `删除「${m[0]}」；如需对比，改为附测试条件的客观参数对比。`,
      topic: "比较广告 贬低竞品 判赔",
      lawQuery: "FTC comparative advertising policy statement",
    });
  }
  for (const m of sentence.matchAll(ABSOLUTE_RE)) {
    out.push({
      kind: "absolute",
      hit: m[0],
      why: `「${m[0]}」属于无法举证的绝对化宣称，FTC 要求广告宣称有可核验依据，原始资料中没有对应证据。`,
      fix: `删除「${m[0]}」，改用可核验的具体规格。`,
      topic: `广告 绝对化用语 ${m[0]} 处罚`,
      lawQuery: "FTC advertising substantiation policy statement",
    });
  }
  return out;
}

/** 组合风险：每处问题按权重独立计入，0–100，改掉任何一处都会下降（不会被封顶吞掉） */
function scoreOf(findings: ReconcileFinding[]): number {
  const safe = findings.reduce((p, f) => p * (1 - f.weight / 100), 1);
  return Math.round((1 - safe) * 100);
}

function audit(draft: string, official: OfficialSentence[], market: string): { findings: ReconcileFinding[]; sentences: string[] } {
  const sentences = draftSentences(draft);
  const findings: ReconcileFinding[] = [];
  sentences.forEach((sentence, si) => {
    const raw = [
      ...findNumeric(sentence, official),
      ...findProhibition(sentence, official),
      ...findMarket(sentence, official, market),
      ...findClaims(sentence),
    ];
    const seen = new Set<string>();
    for (const f of raw) {
      const key = f.kind + "|" + f.hit;
      if (seen.has(key)) continue;
      seen.add(key);
      findings.push({ ...f, id: `r${si}-${findings.length}`, weight: WEIGHT[f.kind], sentence });
    }
  });
  return { findings, sentences };
}

/** 把一处问题按 fix 改掉后的草稿文本（试测和「改后风险」都用它） */
export function applyFixes(draft: string, findings: ReconcileFinding[]): string {
  let out = draft;
  for (const f of findings) {
    if (!out.includes(f.hit)) continue;
    // 删除违规说法；数值类换成官方口径。不把官方警示原文塞回草稿，避免改后被重复判定
    const replacement = f.kind === "numeric" && f.fix.startsWith("按官方原文改为：") ? f.fix.replace(/^按官方原文改为：/, "") : "";
    out = out.replace(f.hit, replacement);
  }
  return out;
}

export function reconcileDraft(draft: string, docs: OfficialDoc[], options: ReconcileOptions = {}): ReconcileResult {
  const official = officialSentences(docs);
  const market = (options.market || "US").toUpperCase();
  const { findings, sentences } = audit(draft, official, market);
  const after = audit(applyFixes(draft, findings), official, market).findings;
  return { findings, score: scoreOf(findings), scoreAfter: scoreOf(after), sentenceCount: sentences.length };
}
