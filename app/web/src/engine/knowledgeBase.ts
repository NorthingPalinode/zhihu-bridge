import type {
  AdLawFinding,
  CharacterProfile,
  CulturalDim,
  CulturalFinding,
  DramaCue,
  InsightItem,
  LangKey,
  MarketKey,
  PlatformKey,
  ScenarioKey,
} from "../mock/store";
import { parseTimecodeRange } from "./parser";

export type CorpusPackKey = "idioms" | "drama_tropes" | "platform_redlines" | "pr_customs";

export interface CorpusEntry {
  id: string;
  pack: CorpusPackKey;
  packLabel: string;
  term: string;
  pattern: RegExp;
  literal: string;
  literalByLang: Record<LangKey, string>;
  localized: string;
  localizedByLang: Record<LangKey, string>;
  reason: string;
  zhihuQuery: string;
  markets?: MarketKey[];
}

export interface TimelineFixPreview {
  cueIndex: number;
  zh: string;
  beforeTimecode: string;
  afterTimecode: string;
  beforeDurationSec: number;
  newDurationSec: number;
  actionLabel: string;
}

function fmtSrtTime(t: number): string {
  const clamped = Math.max(0, t);
  const h = Math.floor(clamped / 3600);
  const m = Math.floor((clamped % 3600) / 60);
  const s = Math.floor(clamped % 60);
  const ms = Math.round((clamped - Math.floor(clamped)) * 1000);
  const carry = ms === 1000 ? 1 : 0;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s + carry).padStart(2, "0")},${String(carry ? 0 : ms).padStart(3, "0")}`;
}

// Computes an exact Before -> After fix plan handling:
// 1) Multi-file timecode resets (e.g. ep01 + ep02 both starting at 00:00:00 -> cascades offset cleanly!)
// 2) Single-file adjacent overlaps (trims previous cue end to next.start - 0.05s)
// 3) Inverted timecodes (end <= start)
// 4) Short cues < 0.8s (when mode === "all", extends safely into available gap up to 0.95s)
export function planTimelineFixes(cues: DramaCue[], mode: "overlaps" | "all" = "overlaps"): TimelineFixPreview[] {
  if (cues.length === 0) return [];
  const parsedList = cues.map((c) => {
    const p = parseTimecodeRange(c.timecode);
    return {
      cue: c,
      origStart: p?.startSec ?? 0,
      origEnd: p?.endSec ?? Math.max(1.2, c.durationSec),
      start: p?.startSec ?? 0,
      end: p?.endSec ?? Math.max(1.2, c.durationSec),
      action: "",
    };
  });

  // Pass 1: Detect multi-file reset (next.origStart significantly earlier than running end) & shift whole episode
  let cumulativeOffset = 0;
  let runningEnd = 0;
  for (let i = 0; i < parsedList.length; i++) {
    const item = parsedList[i];
    if (i > 0 && item.origStart + cumulativeOffset < runningEnd - 2.0) {
      // Subsequent SRT file restarted at 00:00:xx — shift it cleanly right after previous file!
      cumulativeOffset = +(runningEnd + 0.5 - item.origStart).toFixed(3);
    }
    if (cumulativeOffset > 0) {
      item.start = +(item.origStart + cumulativeOffset).toFixed(3);
      item.end = +(item.origEnd + cumulativeOffset).toFixed(3);
      item.action = "多集归零顺延拼接";
    }
    if (item.end <= item.start + 0.2) {
      item.end = +(item.start + 1.5).toFixed(3);
      item.action = item.action || "修正起止倒挂";
    }
    runningEnd = Math.max(runningEnd, item.end);
  }

  // Pass 2: Resolve any remaining adjacent overlaps cleanly
  for (let i = 0; i < parsedList.length - 1; i++) {
    const cur = parsedList[i];
    const next = parsedList[i + 1];
    if (cur.end > next.start - 0.02) {
      if (next.start - cur.start >= 0.65) {
        cur.end = +(next.start - 0.05).toFixed(3);
        cur.action = cur.action || "截断重叠尾帧";
      } else {
        const dur = Math.max(0.9, next.end - next.start);
        next.start = +(cur.end + 0.05).toFixed(3);
        next.end = +(next.start + dur).toFixed(3);
        next.action = next.action || "后移避开冲突";
      }
    }
  }

  // Pass 3: Optionally extend short cues (< 0.8s) safely into available gap
  if (mode === "all") {
    for (let i = 0; i < parsedList.length; i++) {
      const cur = parsedList[i];
      const next = parsedList[i + 1];
      if (cur.end - cur.start < 0.8) {
        const maxAllowedEnd = next ? Math.min(cur.start + 0.95, next.start - 0.05) : cur.start + 1.0;
        if (maxAllowedEnd > cur.end + 0.05) {
          cur.end = +maxAllowedEnd.toFixed(3);
          cur.action = cur.action || "拉长过短轴至可读时长";
        }
      }
    }
  }

  const previews: TimelineFixPreview[] = [];
  for (const item of parsedList) {
    const nextTc = `${fmtSrtTime(item.start)} --> ${fmtSrtTime(item.end)}`;
    if (nextTc !== item.cue.timecode) {
      previews.push({
        cueIndex: item.cue.index,
        zh: item.cue.zh,
        beforeTimecode: item.cue.timecode,
        afterTimecode: nextTc,
        beforeDurationSec: +Math.max(0.1, item.origEnd - item.origStart).toFixed(2),
        newDurationSec: +Math.max(0.2, item.end - item.start).toFixed(2),
        actionLabel: item.action || "时间轴校准",
      });
    }
  }
  return previews;
}

export interface FileAuditIssue {
  id: string;
  severity: "error" | "warn";
  type: "时间轴冲突" | "时长异常" | "读速过快" | "空台词" | "角色称谓";
  cueIndexes: number[];
  summary: string;
  detail: string;
}

export function auditDramaFileHealth(cues: DramaCue[]): FileAuditIssue[] {
  const issues: FileAuditIssue[] = [];
  let prevStart: number | null = null;
  let prevEnd: number | null = null;
  let prevIndex = 0;

  for (const c of cues) {
    const parsed = parseTimecodeRange(c.timecode);
    if (!c.zh.trim()) {
      issues.push({
        id: `audit-empty-${c.index}`,
        severity: "warn",
        type: "空台词",
        cueIndexes: [c.index],
        summary: `第 #${String(c.index).padStart(2, "0")} 条字幕缺少中文原台词`,
        detail: `时间码 ${c.timecode} 为空行，建议补充台词或删除冗余时间轴。`,
      });
    }
    if (parsed) {
      if (parsed.endSec <= parsed.startSec) {
        issues.push({
          id: `audit-inv-${c.index}`,
          severity: "error",
          type: "时长异常",
          cueIndexes: [c.index],
          summary: `第 #${String(c.index).padStart(2, "0")} 条时间轴起止倒挂`,
          detail: `当前时间码 ${c.timecode} 的结束时间早于开始时间，会导致播放器无法显示。`,
        });
      } else if (parsed.durationSec < 0.8) {
        issues.push({
          id: `audit-short-${c.index}`,
          severity: "warn",
          type: "时长异常",
          cueIndexes: [c.index],
          summary: `第 #${String(c.index).padStart(2, "0")} 条时长仅 ${parsed.durationSec}s（< 0.8s 易一闪而过）`,
          detail: `台词「${c.zh.slice(0, 18)}」展示时间过短，建议使用方案 B 利用后方空隙补足至 ≥ 0.9s。`,
        });
      }
      // Subtitle reading speed (CPS) check: > 22 chars/sec flagged as 读速过快 reminder
      if (parsed.durationSec > 0) {
        const enText = (c.en || "").trim();
        const litText = (c.literal || "").trim();
        const enCps = enText ? +(enText.length / parsed.durationSec).toFixed(1) : 0;
        const litCps = litText ? +(litText.length / parsed.durationSec).toFixed(1) : 0;
        if (enCps > 22) {
          issues.push({
            id: `audit-cps-${c.index}`,
            severity: "warn",
            type: "读速过快",
            cueIndexes: [c.index],
            summary: `第 #${String(c.index).padStart(2, "0")} 条读速 ${enCps} CPS（> 22 字符/秒）`,
            detail: `台词「${c.zh.slice(0, 18)}」当前译文（${enText.length} 字符 / ${parsed.durationSec}s）读速偏快，建议在第 04 步精简字数或适度延展时长。`,
          });
        } else if (litCps > 22) {
          issues.push({
            id: `audit-cps-${c.index}`,
            severity: "warn",
            type: "读速过快",
            cueIndexes: [c.index],
            summary: `第 #${String(c.index).padStart(2, "0")} 条直译读速 ${litCps} CPS（> 22 字符/秒，现稿 ${enCps} CPS）`,
            detail: `原直译「${litText.slice(0, 36)}」在 ${parsed.durationSec}s 内严重超速；当前稿已压缩至 ${enCps} CPS，审片时请注意留足阅读时间。`,
          });
        }
      }
      // Strictly check real overlap >= 50ms (abutting cues like 03,000 -> 03,000 are NOT conflicts!)
      if (prevEnd !== null && prevEnd - parsed.startSec >= 0.05) {
        const isMultiFileReset = prevStart !== null && parsed.startSec < prevStart - 1.5;
        issues.push({
          id: `audit-ovl-${prevIndex}-${c.index}`,
          severity: "error",
          type: "时间轴冲突",
          cueIndexes: [prevIndex, c.index],
          summary: isMultiFileReset
            ? `检测到多文件时间码归零：#${String(prevIndex).padStart(2, "0")} 结束于 ${prevEnd.toFixed(2)}s，但 #${String(c.index).padStart(2, "0")} 重新从 ${parsed.startSec.toFixed(2)}s 开始`
            : `第 #${String(prevIndex).padStart(2, "0")} 条与 #${String(c.index).padStart(2, "0")} 条时间戳真实重叠`,
          detail: isMultiFileReset
            ? `上传了多集独立从 00:00:00 计时的 SRT，直接合并会导致两集字幕叠在一起；可将后续集整体向后顺延。`
            : `#${prevIndex} 结束于 ${prevEnd.toFixed(2)}s，但 #${c.index} 已在 ${parsed.startSec.toFixed(2)}s 开始（真实重叠 ${(prevEnd - parsed.startSec).toFixed(2)}s），压制时会上下叠字。`,
        });
      }
      prevStart = parsed.startSec;
      prevEnd = parsed.endSec;
      prevIndex = c.index;
    }
  }

  return issues;
}

const CURATED_CHARACTERS: Record<
  string,
  {
    targetName: string;
    roleIdentity: string;
    personality: string;
    appearance: string;
    voiceStyle: string;
    enRoleIdentity: string;
    enPersonality: string;
    enAppearance: string;
    enVoiceStyle: string;
    avatarTone: string;
    avatarUrl?: string;
    avatarUrlUs?: string;
  }
> = {
  林晚: {
    targetName: "Evelyn",
    roleIdentity: "女主 · 程序员出身的科技公司创始人（前月3亿售出公司、匿名捐5千万）",
    personality: "感恩低调、外柔内刚；平时不露身家，养母受辱时毫不妥协，反击克制精准",
    appearance: "约28–32岁，黑色大波浪长发披肩、细巧珍珠耳坠，身穿宝蓝色缎面一字肩修身晚礼服，眉眼清雅但眼神倔强",
    voiceStyle: "对养母温柔笃定，对生父与继母冷静收口、原话奉还",
    enRoleIdentity: "女主（英文版）· 硅谷科技公司创始人，随养母姓 Reyes，前月3亿美元售出公司并匿名捐5千万美元建新翼",
    enPersonality: "美式情绪表达更直接果决；面对生父与继母当众硬刚不兜圈子，护母立场鲜明凌厉",
    enAppearance: "约30–34岁欧美知性女性，深棕色大波浪长发、蓝宝石水滴耳坠，穿宝蓝色一字肩缎面晚礼服，轮廓立体、气场干练",
    enVoiceStyle: "美式短句直给，重音落在个人边界与家庭归属（Mom, you're my family），情绪外放不压抑",
    avatarTone: "#056DE8",
    avatarUrl: "/assets/drama/remake/characters/linwan.webp",
    avatarUrlUs: "/assets/drama/remake/characters/linwan-us.webp",
  },
  陈秀兰: {
    targetName: "Rosa Reyes",
    roleIdentity: "养母 · 医院保洁员，二十年前收养走散的林晚并攒钱为其买电脑",
    personality: "质朴体面、怕给女儿添麻烦；遭贬低时轻声守住母亲身份，反转后不撒泼，递手机优雅回敬",
    appearance: "约55–60岁，花白微卷短发、素颜无首饰，穿豆沙粉粗针织毛衣开衫配米白内搭，神态慈祥而略带拘谨",
    voiceStyle: "温和谦逊、语速偏慢，反转递手机时一句「劳驾」自带分寸感",
    enRoleIdentity: "养母（英文版）· 拉丁裔医院保洁员，二十年前收养走散的 Evelyn，新楼正门英文冠名为 ROSA REYES",
    enPersonality: "温柔体面、在上流晚宴中略显局促但不失尊严；片尾借「our family」优雅回扣前文排外羞辱",
    enAppearance: "约58–62岁拉丁裔慈母，银灰齐耳微卷短发、小巧珍珠耳钉，穿暗藕荷粉粗针织开衫内搭素雅暗纹连衣裙",
    enVoiceStyle: "温软礼貌、举重若轻，结尾「Would you take a picture of our family?」不动声色完成反杀",
    avatarTone: "#0D9488",
    avatarUrl: "/assets/drama/remake/characters/xiulan.webp",
    avatarUrlUs: "/assets/drama/remake/characters/xiulan-us.webp",
  },
  林建成: {
    targetName: "Richard",
    roleIdentity: "亲生父亲 · 林家家主，自视连捐三十年医院的体面名流",
    personality: "功利体面至上、父权掌控欲强；把认亲当头条筹码，拿「姓林资格」逼女儿与养母切割",
    appearance: "约52–56岁，两鬓霜白、眉骨深邃，穿炭灰色西装礼服配白衬衫、暗酒红丝质领带与口袋巾，神情冷峻威严",
    voiceStyle: "前段意气风发爱撑场面，冲突时骤然严厉施压，真相揭晓后失语错愕",
    enRoleIdentity: "生父（英文版）· 洛杉矶上流社会富豪，连捐三十年医院，把慈善晚宴与认女当头版公关秀",
    enPersonality: "美式阶级优越感更外放强势；直接以「the maid（女佣）」羞辱养母，逼女儿在富豪血缘与底层养母间二选一",
    enAppearance: "约55岁欧美富豪，银灰背头短发、轮廓硬朗，穿黑色无尾晚礼服（Tuxedo）配白衬衫与黑色领结",
    enVoiceStyle: "强硬专断、极具阶层压迫感（Be my daughter or leave with the maid），真相反转时表情彻底失控",
    avatarTone: "#475569",
    avatarUrl: "/assets/drama/remake/characters/jiancheng.webp",
    avatarUrlUs: "/assets/drama/remake/characters/jiancheng-us.webp",
  },
  方琴: {
    targetName: "Victoria",
    roleIdentity: "继母 · 盯紧「新楼姓林」与全家福主位的豪门女主人",
    personality: "极度势利、捧高踩低、变脸极快；先嘲讽保洁与程序员，见五千万冠名后立刻堆笑套近乎",
    appearance: "约46–50岁，一丝不苟的黑发低盘发、红唇珍珠耳坠，穿香槟金暗花蕾丝立领改良旗袍配多层珍珠项链",
    voiceStyle: "前半句绵里藏针轻蔑发令（「拍完走后门」），后半段热络赔笑（「哎哟，兰姐」）反差极大",
    enRoleIdentity: "继母（英文版）· 洛杉矶豪门社交名媛，盯紧医院新翼冠名权与晚宴镜头主位",
    enPersonality: "典型美剧式刻薄势利贵妇，当众踩低保洁与程序员，见5千万美元冠名后瞬间切换夸张虚伪的社交笑脸",
    enAppearance: "约48–52岁欧美金发贵妇，精致金发盘发、酒红唇妆，穿香槟米色露肩缎面晚礼服配三层白珍珠项链与珍珠耳坠",
    enVoiceStyle: "美式上流社交腔夹杂尖刻鄙夷（You scrub toilets here / She's a programmer!），变脸讨好时语调热络夸张",
    avatarTone: "#B91C1C",
    avatarUrl: "/assets/drama/remake/characters/fangqin.webp",
    avatarUrlUs: "/assets/drama/remake/characters/fangqin-us.webp",
  },
  周院长: {
    targetName: "James",
    roleIdentity: "受捐医院院长 · 五千万匿名捐款与「陈秀兰综合楼」冠名唯一知情见证人",
    personality: "儒雅稳重、公事公办、尊重实干行善者；关键时刻用准确数字和事实一锤定音",
    appearance: "约50–55岁，短发戴细边圆框眼镜；办公室穿白大褂配蓝领带，晚宴换深藏蓝正装、灰蓝领带与左襟白胸花",
    voiceStyle: "语气温和有礼但掷地有声，称呼女主「林总」瞬间反转全场局势",
    enRoleIdentity: "院长（英文版）· 非裔医院院长，唯一提前知晓 Evelyn 匿名捐款5千万美元并以养母姓名命名新翼的见证人",
    enPersonality: "沉稳大气、专业体面、极具美式权威公信力；不参与口角，直接用正式尊称与捐款事实扭转全场",
    enAppearance: "约50岁非裔男院长，利落短发短须；诊室穿白大褂内搭蓝色手术服与黑领结，晚宴换黑色晚礼服配黑领结",
    enVoiceStyle: "浑厚稳健、正式清晰，以「Miss Reyes, wait!」拦住母女并当众宣布5千万捐款与3亿美元公司估值",
    avatarTone: "#1D4ED8",
    avatarUrl: "/assets/drama/remake/characters/zhou.webp",
    avatarUrlUs: "/assets/drama/remake/characters/zhou-us.webp",
  },
};

export function extractCharacterProfiles(cues: DramaCue[], lang: LangKey = "en"): CharacterProfile[] {
  const counts = new Map<string, number>();
  for (const c of cues) {
    const rawSpk = (c.speaker || "未命名角色").replace(/[（(][^）)]*[）)]/g, "").trim() || "未命名角色";
    counts.set(rawSpk, (counts.get(rawSpk) ?? 0) + 1);
  }
  const defaultVoice =
    lang === "ja" ? "自然でテンポの良い会話調" : lang === "ar" ? "نبرة درامية واضحة" : "Crisp spoken dialogue";
  const tones = ["#056DE8", "#0D9488", "#7C3AED", "#B45309", "#BE123C", "#475569"];
  return Array.from(counts.entries())
    .slice(0, 10)
    .map(([speaker, lineCount], idx) => {
      const preset = CURATED_CHARACTERS[speaker];
      if (preset) {
        return {
          speaker,
          targetName: preset.targetName,
          roleIdentity: preset.roleIdentity,
          personality: preset.personality,
          appearance: preset.appearance,
          voiceStyle: preset.voiceStyle,
          enRoleIdentity: preset.enRoleIdentity,
          enPersonality: preset.enPersonality,
          enAppearance: preset.enAppearance,
          enVoiceStyle: preset.enVoiceStyle,
          avatarTone: preset.avatarTone,
          avatarUrl: preset.avatarUrl,
          avatarUrlUs: preset.avatarUrlUs,
          lineCount,
        };
      }
      return {
        speaker,
        targetName: speaker,
        roleIdentity: "核心剧情角色",
        personality: "鲜明果断、情绪张力强",
        appearance: "契合当代都市竖屏短剧造型",
        voiceStyle: defaultVoice,
        avatarTone: tones[idx % tones.length],
        lineCount,
      };
    });
}

export interface LegalRule {
  id: string;
  scenario: "both" | ScenarioKey;
  markets: MarketKey[];
  severity: "blocker" | "high" | "medium";
  pattern: RegExp;
  clauseByMarket: Partial<Record<MarketKey, string>> & { default: string };
  title: string;
  reason: string;
  prCaseNote: string;
  zhihuQuery: string;
  options: { id: string; label: string; preview: string }[];
}

export interface CulturalPrRule {
  id: string;
  scenario: "both" | ScenarioKey;
  markets: MarketKey[];
  dimension: CulturalDim;
  severity: "blocker" | "high" | "medium";
  pattern: RegExp;
  title: string;
  reason: string;
  prCaseNote: string;
  zhihuQuery: string;
  options: { id: string; label: string; preview: string }[];
}

export const CORPUS_PACK_META: Record<CorpusPackKey, { label: string; desc: string }> = {
  idioms: {
    label: "民族谚语与高频成语",
    desc: "将阴魂不散、了如指掌、鸡飞蛋打、逢场作戏等中式谚语转译为地道海外口语",
  },
  drama_tropes: {
    label: "短剧网文与社媒黑话",
    desc: "对齐霸总、打脸、白莲花、回我ID、金丹、宗门大比等海外观众秒懂的认知锚点",
  },
  platform_redlines: {
    label: "平台违禁词与分级红线",
    desc: "前置拦截 TikTok / Meta / ReelShort / YouTube 限流、拒审与黄标高危词",
  },
  pr_customs: {
    label: "跨国习俗与公关防翻车",
    desc: "规避欧美 DEI/污名化、中东宗教着装、日本数字忌讳与欧盟洗绿等海外公关雷区",
  },
};

export function buildZhihuSearchUrl(query: string): string {
  return `https://www.zhihu.com/search?type=content&q=${encodeURIComponent(query.trim())}`;
}

// 1. Pre-adapted Multi-Language Idioms, Proverbs & Drama Trope Corpus (支持 英语/日语/阿语/西语 同步切换)
export const IDIOM_PROVERB_CORPUS: CorpusEntry[] = [
  {
    id: "kb-idiom-yinhun",
    pack: "idioms",
    packLabel: "民族谚语与成语",
    term: "阴魂不散",
    pattern: /阴魂不散/,
    literal: "lingering ghost won't disperse",
    literalByLang: {
      en: "lingering ghost won't disperse",
      ja: "幽霊が散らない（直訳）",
      ar: "شبح لا يتبدد (ترجمة حرفية)",
      es: "fantasma que no se dispersa",
    },
    localized: "just won't go away / like a bad penny",
    localizedByLang: {
      en: "just won't go away / like a bad penny",
      ja: "しつこく付きまとう / まるで亡霊のようだ",
      ar: "لا يفارقني أبدًا / يلاحقني كالظل",
      es: "no me deja en paz / sigue apareciendo",
    },
    reason: "直译“幽灵不散”在现代都市短剧中会显得像恐怖片，应按目标语种转译为高频口语表达缠人不放。",
    zhihuQuery: "阴魂不散 翻译 影视字幕 本地化",
  },
  {
    id: "kb-idiom-ruzhizhang",
    pack: "idioms",
    packLabel: "民族谚语与成语",
    term: "了如指掌 / 如指掌",
    pattern: /了?如指掌/,
    literal: "clear like pointing at palm",
    literalByLang: {
      en: "clear like pointing at palm",
      ja: "手のひらを指すように明らか（直訳）",
      ar: "واضح مثل الإشارة إلى الكف",
      es: "claro como señalar la palma",
    },
    localized: "know it like the back of my hand",
    localizedByLang: {
      en: "know it like the back of my hand",
      ja: "手に取るようにわかる",
      ar: "أعرفه عن ظهر قلب",
      es: "lo conozco como la palma de mi mano",
    },
    reason: "各语种都有精准原生习语，直接采用目标语对应惯用句更符合当地观众直觉。",
    zhihuQuery: "了如指掌 习语 日语 英语 地道翻译",
  },
  {
    id: "kb-idiom-jifeidanda",
    pack: "idioms",
    packLabel: "民族谚语与成语",
    term: "鸡飞蛋打",
    pattern: /鸡飞蛋打/,
    literal: "the chicken flies and eggs break",
    literalByLang: {
      en: "the chicken flies and eggs break",
      ja: "鶏が飛んで卵が割れる（直訳）",
      ar: "طار الدجاج وتكسر البيض",
      es: "el pollo vuela y los huevos se rompen",
    },
    localized: "end up with nothing / lose it all",
    localizedByLang: {
      en: "end up with nothing / lose it all",
      ja: "元も子もなくす / 虻蜂取らず",
      ar: "تخسر كل شيء في النهاية",
      es: "quedarse sin nada / perderlo todo",
    },
    reason: "海外观众不熟悉“鸡飞蛋打”意象，需直接转译为目标语“两头落空”的高频习语。",
    zhihuQuery: "鸡飞蛋打 谚语 意译 影视字幕",
  },
  {
    id: "kb-idiom-fengchang",
    pack: "idioms",
    packLabel: "民族谚语与成语",
    term: "逢场作戏",
    pattern: /逢场作戏/,
    literal: "put on a play at the venue",
    literalByLang: {
      en: "put on a play at the venue",
      ja: "その場で芝居を打つ（直訳）",
      ar: "تمثيل مسرحية في المكان",
      es: "hacer teatro en el lugar",
    },
    localized: "just playing a part / strictly for show",
    localizedByLang: {
      en: "just playing a part / strictly for show",
      ja: "その場しのぎの演技 / ただの契約関係",
      ar: "مجرد تمثيل / علاقة شكلية فقط",
      es: "solo es un montaje / pura apariencia",
    },
    reason: "契约婚姻/豪门短剧高频词，按目标语种转为“逢场演戏/契约作秀”更具剧感。",
    zhihuQuery: "逢场作戏 霸总短剧 字幕翻译",
  },
  {
    id: "kb-idiom-daiman",
    pack: "idioms",
    packLabel: "民族谚语与成语",
    term: "不可怠慢 / 怠慢",
    pattern: /不能怠慢|别怠慢|怠慢/,
    literal: "do not be slow and neglectful",
    literalByLang: {
      en: "do not be slow and neglectful",
      ja: "遅く怠けてはいけない（直訳）",
      ar: "لا تكن بطيئًا ومهملًا",
      es: "no seas lento ni descuidado",
    },
    localized: "can't afford to offend / treat with top respect",
    localizedByLang: {
      en: "can't afford to offend / treat with top respect",
      ja: "決して失礼があってはならない",
      ar: "لا يمكننا التقصير في ضيافته",
      es: "no podemos darnos el lujo de ofenderlo",
    },
    reason: "中文“怠慢”指礼数不周导致得罪贵客，应使用目标语中表达敬重与郑重的礼节句式。",
    zhihuQuery: "怠慢 礼节 日语 英语 影视翻译",
  },
  {
    id: "kb-idiom-buke-duode",
    pack: "idioms",
    packLabel: "民族谚语与成语",
    term: "不可多得的人才",
    pattern: /不可多得的人才|不可多得/,
    literal: "rarely obtainable talent",
    literalByLang: {
      en: "rarely obtainable talent",
      ja: "多く得られない人材（直訳）",
      ar: "موهبة يصعب الحصول عليها كثيرًا",
      es: "talento raramente obtenible",
    },
    localized: "one-in-a-million talent",
    localizedByLang: {
      en: "one-in-a-million talent",
      ja: "めったにいない逸材",
      ar: "موهبة نادرة لا تُعوّض",
      es: "un talento único en su clase",
    },
    reason: "夸赞顶尖人才使用目标语地道赞誉词比字面直译自然得多。",
    zhihuQuery: "不可多得 逸材 字幕 地道表达",
  },
  {
    id: "kb-idiom-huadabing",
    pack: "idioms",
    packLabel: "民族谚语与成语",
    term: "画大饼",
    pattern: /画大饼/,
    literal: "draw a big pancake",
    literalByLang: {
      en: "draw a big pancake",
      ja: "大きなお好み焼きを描く（直訳）",
      ar: "يرسم فطيرة كبيرة",
      es: "dibujar un gran panqueque",
    },
    localized: "empty promises / dangling a carrot",
    localizedByLang: {
      en: "empty promises / dangling a carrot",
      ja: "絵に描いた餅 / 空手形を切る",
      ar: "وعود فارغة لا أساس لها",
      es: "promesas vacías / vender humo",
    },
    reason: "职场 AI短剧高频词，按目标语种转译为“空头支票/画饼充饥”的原生习语。",
    zhihuQuery: "画大饼 职场 英语 日语 翻译",
  },
  {
    id: "kb-idiom-shuaiguo",
    pack: "idioms",
    packLabel: "民族谚语与成语",
    term: "甩锅 / 背锅",
    pattern: /甩锅|背锅/,
    literal: "throw the pot / carry the pot",
    literalByLang: {
      en: "throw the pot / carry the pot",
      ja: "鍋を投げる / 鍋を背負う（直訳）",
      ar: "يرمي القدر / يحمل القدر",
      es: "lanzar la olla / cargar la olla",
    },
    localized: "shift the blame / take the fall",
    localizedByLang: {
      en: "shift the blame / take the fall",
      ja: "責任を押し付ける / 貧乏くじを引く",
      ar: "إلقاء اللوم على غيره / تحمّل الذنب",
      es: "echar la culpa / cargar con el muerto",
    },
    reason: "职场与悬疑短剧高频词，按目标语种转译为“推卸责任/替人担责”。",
    zhihuQuery: "甩锅 背锅 字幕 口语翻译",
  },
  {
    id: "kb-trope-social-id",
    pack: "drama_tropes",
    packLabel: "短剧与社媒黑话",
    term: "大合照评论里回我ID / 要ID",
    pattern: /回我\s*ID|有她\s*ID|大合照/,
    literal: "reply my ID in the group photo comment",
    literalByLang: {
      en: "reply my ID in the group photo comment",
      ja: "集合写真のコメントにIDを返して（直訳）",
      ar: "رد على رقمي في تعليق الصورة الجماعية",
      es: "responde mi ID en la foto grupal",
    },
    localized: "drop her @ / tag me in that group pic",
    localizedByLang: {
      en: "drop her @ / tag me in that group pic",
      ja: "集合写真にアカウントをメンションして / ID教えて",
      ar: "اذكر حسابها في التعليقات / سوّي لي تاغ",
      es: "pasa su @ / etiquétame en esa foto",
    },
    reason: "社媒语境应采用当地平台高频说法，避免生硬直译“回复ID”。",
    zhihuQuery: "短视频 社媒 黑话 handle メンション 字幕翻译",
  },
  {
    id: "kb-trope-layoff",
    pack: "drama_tropes",
    packLabel: "短剧与社媒黑话",
    term: "被裁 / 毕业 / 人员优化",
    pattern: /被裁|裁员|人员优化/,
    literal: "be cut / optimized",
    literalByLang: {
      en: "be cut / optimized",
      ja: "人員最適化された（直訳）",
      ar: "تم تحسين الموظفين (ترجمة حرفية)",
      es: "optimización de personal",
    },
    localized: "laid off / let go",
    localizedByLang: {
      en: "laid off / let go",
      ja: "リストラされた / クビになった",
      ar: "تم تسريحي من العمل",
      es: "me despidieron / recorte de personal",
    },
    reason: "职场裁员切忌字面直译“优化”，应转为目标语境下真实的解雇/裁员口语。",
    zhihuQuery: "裁员 优化 职场 日语 英语 翻译",
  },
  {
    id: "kb-trope-sannian",
    pack: "drama_tropes",
    packLabel: "短剧与社媒黑话",
    term: "三年之期已到",
    pattern: /三年之期已到/,
    literal: "The period of three years has arrived",
    literalByLang: {
      en: "The period of three years has arrived",
      ja: "三年の期限がすでに到着した（直訳）",
      ar: "لقد وصلت فترة الثلاث سنوات",
      es: "El período de tres años ha llegado",
    },
    localized: "Three years are up.",
    localizedByLang: {
      en: "Three years are up.",
      ja: "約束の3年が経った。",
      ar: "انتهت السنوات الثلاث.",
      es: "Se cumplieron los tres años.",
    },
    reason: "短剧前 3 秒黄金钩子，必须极简有力，严格控制字符数以匹配强节奏剪辑。",
    zhihuQuery: "短剧出海 黄金三秒 字幕翻译 技巧",
  },
  {
    id: "kb-trope-dalian",
    pack: "drama_tropes",
    packLabel: "短剧与社媒黑话",
    term: "打脸 / 逆袭",
    pattern: /打脸|逆袭/,
    literal: "slap face / counter-attack",
    literalByLang: {
      en: "slap face / counter-attack",
      ja: "顔を叩く / 逆襲する（直訳）",
      ar: "صفع الوجه / هجوم مضاد",
      es: "abofetear la cara / contraataque",
    },
    localized: "prove them wrong / ultimate comeback",
    localizedByLang: {
      en: "prove them wrong / ultimate comeback",
      ja: "見返してやる / 大逆転",
      ar: "سأثبت خطأهم / عودة منتصرة",
      es: "demostrarles que se equivocan / gran revancha",
    },
    reason: "爆款爽剧核心情绪词，应传达反转爽感而非字面肢体暴力。",
    zhihuQuery: "短剧 打脸 逆袭 出海 本地化",
  },
  {
    id: "kb-trope-lvcha",
    pack: "drama_tropes",
    packLabel: "短剧与社媒黑话",
    term: "绿茶 / 白莲花",
    pattern: /绿茶|白莲花/,
    literal: "green tea / white lotus",
    literalByLang: {
      en: "green tea / white lotus",
      ja: "緑茶 / 白い蓮の花（直訳）",
      ar: "شاي أخضر / زهرة اللوتس البيضاء",
      es: "té verde / loto blanco",
    },
    localized: "two-faced schemer / playing the innocent",
    localizedByLang: {
      en: "two-faced schemer / playing the innocent",
      ja: "あざとい女 / ぶりっ子",
      ar: "متصنّعة البراءة / ذات وجهين",
      es: "hipócrita / se hace la inocente",
    },
    reason: "海外受众无法从茶饮或植物联想心机人设，必须按目标语境直接译出人物性格。",
    zhihuQuery: "绿茶 白莲花 日语 あざとい 英语 短剧翻译",
  },
  {
    id: "kb-trope-shaonainai",
    pack: "drama_tropes",
    packLabel: "短剧与社媒黑话",
    term: "少奶奶 / 大小姐 / 总裁",
    pattern: /少奶奶|大小姐|江总|霸总/,
    literal: "Young Grandma / Big Little Sister",
    literalByLang: {
      en: "Young Grandma / Big Little Sister",
      ja: "若いおばあさん / 大きいお姉さん（直訳）",
      ar: "الجدة الشابة / الأخت الكبرى",
      es: "abuela joven / hermana mayor",
    },
    localized: "Mrs. Jiang / the heiress / CEO",
    localizedByLang: {
      en: "Mrs. Jiang / the heiress / CEO",
      ja: "若奥様 / お嬢様 / 社長",
      ar: "السيدة جيانغ / الوريثة / الرئيس التنفيذي",
      es: "la Sra. Jiang / la heredera / el CEO",
    },
    reason: "中式豪门称谓极易产生辈分误解，需按目标语种锁定全集一致称谓。",
    zhihuQuery: "短剧出海 豪门称谓 大小姐 少奶奶 翻译",
  },
  {
    id: "kb-trope-xianxia",
    pack: "drama_tropes",
    packLabel: "短剧与社媒黑话",
    term: "金丹 / 宗门大比 / 内门",
    pattern: /金丹|宗门大比|入内门|筑基/,
    literal: "Gold Pill / Sect Big Match",
    literalByLang: {
      en: "Gold Pill / Sect Big Match",
      ja: "金の薬 / 門派の大試合（直訳）",
      ar: "الحبة الذهبية / مباراة الطائفة",
      es: "píldora de oro / gran partido",
    },
    localized: "Golden Core / Grand Sect Tournament / Inner Sect",
    localizedByLang: {
      en: "Golden Core / Grand Sect Tournament / Inner Sect",
      ja: "金丹期 / 宗門大戦 / 内門弟子",
      ar: "النواة الذهبية / بطولة الطائفة الكبرى",
      es: "Núcleo Dorado / Gran Torneo de la Secta",
    },
    reason: "遵循海外仙侠网文既定译名体系，保证全集世界观术语统一。",
    zhihuQuery: "仙侠网文出海 金丹 筑基 英文 日文 译法",
  },
  {
    id: "kb-trope-caili",
    pack: "drama_tropes",
    packLabel: "短剧与社媒黑话",
    term: "彩礼 / 过门",
    pattern: /彩礼|聘礼|过门/,
    literal: "bride price to enter the door",
    literalByLang: {
      en: "bride price to enter the door",
      ja: "門に入るための花嫁代金（直訳）",
      ar: "ثمن العروس لدخول الباب",
      es: "precio de la novia para entrar",
    },
    localized: "betrothal gifts / marry into this family",
    localizedByLang: {
      en: "betrothal gifts / marry into this family",
      ja: "結納金 / 嫁入り",
      ar: "هدايا الخطوبة / الزواج من العائلة",
      es: "regalos de compromiso / casarse con esta familia",
    },
    reason: "先确认谁向谁送了什么，核对是否与股份或婚约有关。婚前协议会引入新的法律事实。",
    zhihuQuery: "彩礼 婚约 赠礼 结纳金 本地化",
  },
];

// 2. Pre-adapted Platform Policies & Country Legal Redlines (国家法律 & 平台违禁词库)
export const PLATFORM_LEGAL_RULES: LegalRule[] = [
  {
    id: "law-drama-free-bait",
    scenario: "drama",
    markets: ["US", "EU", "JP", "GCC"],
    severity: "blocker",
    pattern: /(免费看全集|零元解锁全集|100%\s*免费观看)/i,
    clauseByMarket: {
      US: "Meta / TikTok Ads · Misleading Subscription Policy",
      EU: "EU Omnibus Directive · Transparent Pricing",
      JP: "日本《景品表示法》· 有利误认",
      GCC: "UAE Media Council · Truthful Ad Standards",
      default: "Meta / TikTok Ads · Misleading Claims",
    },
    title: "「免费看全集」需要发行条件支持",
    reason: "若后续剧集收费，观众会把这句话理解为全程免费。核对投放简报、片尾字幕、画面贴纸和落地页。",
    prCaseNote: "暂时未知时，保留悬念并撤下价格承诺。确认后在场景改编中填写范围和依据。",
    zhihuQuery: "短剧出海 投流 免费看全集 Meta TikTok 拒审",
    options: [
      { id: "opt-free-a", label: "暂不承诺收费范围", preview: "Keep watching to see how it ends." },
      { id: "opt-free-b", label: "用悬念引导观看", preview: "What happens next? Keep watching." },
    ],
  },
  {
    id: "law-drama-violence",
    scenario: "drama",
    markets: ["US", "EU", "JP", "GCC"],
    severity: "high",
    pattern: /(弄死|杀了[你他她]|去死吧|跳楼|割腕|毁了我们|对我下手)/i,
    clauseByMarket: {
      US: "YouTube / TikTok Community Guidelines · Violent Threats",
      EU: "EU DSA · Harmful Content Moderation",
      JP: "YouTube / TikTok JP 暴力与自伤分级规范",
      GCC: "UAE Media Council · Violence & Public Order",
      default: "TikTok / YouTube · Violent Language Policy",
    },
    title: "台词含暴力威胁/伤害表述，易触发短视频平台限流或黄标",
    reason: "海外短视频平台算法会对 kill / die / destroy 等强暴力直译自动降权或触发年龄限制，影响短剧投流跑量。",
    prCaseNote: "出海公关提示：用高张力的商战/法律威慑（ruin us / come after me / pay the price）替代血腥直译，既保爽感又保流量。",
    zhihuQuery: "短剧出海 YouTube TikTok 暴力台词 黄标 限流 规避",
    options: [
      { id: "opt-vio-a", label: "转为高张力商战/危机威慑（推荐）", preview: "Looks like they're coming after me—this could ruin everything." },
      { id: "opt-vio-b", label: "转为克制悬疑警告", preview: "Don't push your luck. You'll regret crossing that line." },
    ],
  },
  {
    id: "law-drama-ableism",
    scenario: "drama",
    markets: ["US", "EU"],
    severity: "high",
    pattern: /(疯子|神经病|傻子|智障|残废|脑子有病)/i,
    clauseByMarket: {
      US: "TikTok / Meta Hate Speech & Harassment · Ableism Guidelines",
      EU: "EU Audiovisual Media Services · Anti-Discrimination",
      default: "Platform Harassment & Ableism Policy",
    },
    title: "含精神疾病/残障污名化骂词，易触碰欧美平台反歧视与审核红线",
    reason: "中文短剧常见骂人词“疯子/神经病”若直译为 psycho / lunatic / retard，在欧美审核与观众社区易触发 Ableism（残障歧视）举报或广告限流。",
    prCaseNote: "出海公关提示：改用针对行为而非精神状态的讽刺（unhinged / troublemaker / out of line），保留反派尖酸感同时零公关风险。",
    zhihuQuery: "欧美影视字幕 疯子 神经病 翻译 政治正确 DEI 避坑",
    options: [
      { id: "opt-abl-a", label: "转为针对行为的讽刺（推荐）", preview: "Who let that troublemaker crash this event?" },
      { id: "opt-abl-b", label: "转为轻蔑质问语气", preview: "What on earth is he doing causing a scene here?" },
    ],
  },
  {
    id: "law-prod-medical",
    scenario: "product",
    markets: ["US", "EU", "JP", "GCC"],
    severity: "blocker",
    pattern: /(医疗级[^\n。！,，]{0,10}|medical[- ]?grade|clinical[- ]?grade|3\s*天抚平法令纹|逆转肌龄|根治)/i,
    clauseByMarket: {
      US: "US FTC §255 & FDA General Wellness Policy",
      JP: "日本《药机法》第 66 条（夸大疗效禁止）",
      EU: "EU Cosmetics Regulation (EC) No 1223/2009",
      GCC: "UAE MOHAP Medical Advertising Rules",
      default: "FTC / FDA Wellness Advertising Rules",
    },
    title: "越界医疗/速效疗效宣称（缺少临床注册依据）",
    reason: "普通消费电子与护肤品严禁宣称医疗级诊断或改变生理结构，须限定在日常健康追踪或视觉保湿体验。",
    prCaseNote: "出海公关提示：北美硬件/美妆多次因未经 FDA 批准使用 medical-grade 被下架并面临集体诉讼风险。",
    zhihuQuery: "硬件 美妆 出海 FDA FTC 医疗级宣称 避坑",
    options: [
      { id: "opt-med-a", label: "改为日常健康/视觉体验（推荐）", preview: "Helps visibly hydrate and support daily wellness insights." },
      { id: "opt-med-b", label: "仅保留温和实测参数描述", preview: "Dermatologist-tested gentle formula for everyday comfort." },
    ],
  },
  {
    id: "law-prod-absolute",
    scenario: "both",
    markets: ["US", "EU", "JP", "GCC"],
    severity: "high",
    pattern: /(全网最强|行业第一|吊打[^\n。！,，]{0,10}|100%\s*保证见效|世界第一|绝对有效)/i,
    clauseByMarket: {
      JP: "日本《景品表示法》第 5 条 · 优良误认",
      US: "US FTC Endorsement Guides §255",
      EU: "EU Unfair Commercial Practices Directive",
      GCC: "UAE Media Council · Art. 19",
      default: "Advertising Substantiation Rules",
    },
    title: "绝对化/贬损竞品宣称缺少独立第三方依据",
    reason: "缺少第三方样本来源的“行业第一/吊打”在欧美与日本极易触发监管罚单或竞品投诉下架。",
    prCaseNote: "出海公关提示：日本《景品表示法》对“No.1”要求极其严苛，改用具体实测数据与工艺描述更安全。",
    zhihuQuery: "日本景品表示法 行业第一 绝对化用词 出海合规",
    options: [
      { id: "opt-abs-a", label: "转为具体工艺与实测表现（推荐）", preview: "Crafted for reliable performance, verified in internal testing." },
      { id: "opt-abs-b", label: "补充测试条件边界", preview: "Tested under controlled lab conditions for everyday reliability." },
    ],
  },
  {
    id: "law-prod-personal-attr",
    scenario: "product",
    markets: ["US", "EU"],
    severity: "blocker",
    pattern: /(你是不是也[^\n。？！]{0,14}|限时\s*50%\s*OFF|100%\s*Eco-friendly)/i,
    clauseByMarket: {
      EU: "EU Omnibus Directive 2019/2161 & Green Claims",
      US: "Meta / TikTok Ads · Personal Attributes Policy",
      default: "Meta / EU Advertising Compliance",
    },
    title: "触碰个人特征断言、虚假紧迫感或无认证环保（洗绿）红线",
    reason: "Meta/TikTok 禁止反问用户外貌缺陷；欧盟要求划线折扣标注 30 天最低价，且严查无认证的 100% Eco-friendly。",
    prCaseNote: "出海公关提示：欧洲环保机构与媒体对“洗绿（Greenwashing）”零容忍，须绑定 FSC/GRS 等具体认证。",
    zhihuQuery: "Meta 广告拒审 Personal Attributes 欧盟 Omnibus 洗绿",
    options: [
      { id: "opt-pa-a", label: "转为正向体验与具体认证（推荐）", preview: "Upgrade your daily routine with FSC-certified packaging." },
      { id: "opt-pa-b", label: "改为第一人称真实分享", preview: "Why I switched my daily setup—backed by a 2-year warranty." },
    ],
  },
];

// 3. Pre-adapted Cultural Customs & Overseas PR Crisis Playbook (跨国习俗与公关雷区库)
export const CULTURAL_PR_RULES: CulturalPrRule[] = [
  {
    id: "pr-dei-kneel",
    scenario: "drama",
    markets: ["US", "EU"],
    dimension: "价值观与 DEI",
    severity: "blocker",
    pattern: /跪下磕头认错|跪下认错|跪下道歉/i,
    title: "去掉下跪动作，后一句还能接上吗？",
    reason: "先看画面有没有下跪，再看对手如何反问。保留羞辱感的同时，注意让反问和动作一致。",
    prCaseNote: "长句还要核对附带条件。若涉及门禁或家族关系，进入场景改编连读前后句。",
    zhihuQuery: "短剧出海 欧美观众 反感 下跪 霸凌 剧情本地化",
    options: [
      { id: "opt-kn-a", label: "保留下跪与道歉动作", preview: "Kneel and apologize!" },
      { id: "opt-kn-b", label: "仅有口头威胁时，改成命令道歉", preview: "Apologize. Now!" },
    ],
  },
  {
    id: "pr-dei-colorism",
    scenario: "both",
    markets: ["US", "EU"],
    dimension: "价值观与 DEI",
    severity: "blocker",
    pattern: /(脸黄暗沉|白到发光|一白遮百丑|去黄美白)/i,
    title: "肤色焦虑/“美白即高级”表述易触碰欧美 Colorism 公关危机",
    reason: "欧美多元文化市场严厉抵制将浅肤色等同于美的表达，容易引发社交平台抵制与品牌 PR 危机。",
    prCaseNote: "出海公关案例：国际大牌已全面将 Whitening 替换为 Brightening / Radiance / Even Tone（匀净光泽）。",
    zhihuQuery: "出海美妆 美白 Whitening Colorism 欧美公关 避坑",
    options: [
      { id: "opt-col-a", label: "改为匀净光泽表达（推荐）", preview: "Supports a visibly brighter, more even-looking glow." },
      { id: "opt-col-b", label: "聚焦水润健康肌感", preview: "Deep hydration for a fresh, radiant finish." },
    ],
  },
  {
    id: "pr-gcc-halal",
    scenario: "both",
    markets: ["GCC"],
    dimension: "宗教与节庆",
    severity: "blocker",
    pattern: /(香槟|红酒|喝酒|敬酒|露肩礼服|比基尼|猪肉|champagne|wine)/i,
    title: "饮酒/猪肉/暴露着装在中东（GCC）触碰宗教与文化红线",
    reason: "海湾六国（沙特/阿联酋等）严禁公开宣扬酒精、猪肉与暴露着装，违者不仅内容下架，还会对品牌造成长期负面舆情。",
    prCaseNote: "出海公关案例：出海短剧与游戏在中东本地化时，通常将香槟敬酒改为气泡椰枣汁/阿拉伯咖啡，并替换为得体礼服描述。",
    zhihuQuery: "中东出海 沙特 阿联酋 宗教禁忌 酒精 着装 本地化",
    options: [
      { id: "opt-gcc-a", label: "替换为无酒精晚宴/气泡饮品（推荐）", preview: "Raise a glass of sparkling date juice to tonight's gala." },
      { id: "opt-gcc-b", label: "改为纯对话推进规避敏感道具", preview: "Welcome everyone—let's celebrate tonight's milestone together." },
    ],
  },
  {
    id: "pr-jp-numbers",
    scenario: "both",
    markets: ["JP"],
    dimension: "符号数字色彩",
    severity: "high",
    pattern: /(4\s*大必买|第\s*4\s*条|不买就亏了|白菊|送钟)/i,
    title: "日本受众忌讳数字「4/9」、白菊意象及压迫式催单",
    reason: "日语中 4（し）谐音“死”，且日本消费者反感强压迫式推销口吻，偏好克制礼貌的建议语气。",
    prCaseNote: "出海公关提示：日本出海文案将“4大卖点”改为“3大核心亮点”并使用礼貌提案体，转化率与好感度显著更高。",
    zhihuQuery: "日本出海 文化禁忌 数字4 营销语气 本地化",
    options: [
      { id: "opt-jp-a", label: "改为 3 大亮点 + 礼貌提案语气（推荐）", preview: "3 Thoughtful Features — Designed to fit your daily routine." },
      { id: "opt-jp-b", label: "取消数字编号改为场景描述", preview: "Crafted for effortless comfort throughout your day." },
    ],
  },
  {
    id: "pr-context-culture",
    scenario: "drama",
    markets: ["US", "EU", "JP", "GCC"],
    dimension: "幽默与语境",
    severity: "medium",
    pattern: /(彩礼|金丹|宗门大比|大梁古国|破译.{0,4}文字|文史研究院)/i,
    title: "中式文化专有词/历史机构名需对齐海外认知锚点",
    reason: "若直接音译或生硬直译古代国号、修仙境界或研究机构名，海外观众在 2 秒字幕内无法理解人物权威感与戏剧冲突。",
    prCaseNote: "出海公关提示：用海外熟悉的等价锚点（如 National Institute of History / Ancient Liang Script / Golden Core）一秒建立权威感。",
    zhihuQuery: "中文影视 短剧 专有名词 历史古国 英文 字幕翻译",
    options: [
      { id: "opt-ctx-a", label: "转为海外秒懂的权威锚点译法（推荐）", preview: "Ms. Shen deciphered the ancient Liang script—she's the top scholar at the National History Institute." },
      { id: "opt-ctx-b", label: "精简背景信息突出人物冲突", preview: "She cracked the ancient script—the institute's top expert is right here today." },
    ],
  },
  {
    id: "pr-eu-units",
    scenario: "product",
    markets: ["EU"],
    dimension: "度量衡习惯",
    severity: "medium",
    pattern: /([0-9.]+\s*(?:lbs|oz|°F))/i,
    title: "欧盟市场检测到英制单位（lbs/oz/°F），需换算为公制（g/ml/°C）",
    reason: "欧洲大陆用户习惯公制单位，直接照搬北美英制规格会降低本地信任感。",
    prCaseNote: "出海公关提示：欧盟法规同时要求产品参数以公制为主标注，英国可括号附注英制。",
    zhihuQuery: "欧洲独立站 本地化 公英制单位 合规",
    options: [
      { id: "opt-euu-a", label: "换算为标准公制单位（推荐）", preview: "Lightweight 360g portable body with USB-C fast charging." },
      { id: "opt-euu-b", label: "公英制双标兼容英欧市场", preview: "360g (0.8 lbs) portable body with USB-C fast charging." },
    ],
  },
];

// Auto-extract real matched Idioms/Proverbs/Tropes in the ACTIVE target language (BOTH literal & localized!)
export function extractMatchedCorpusInsights(rawText: string, market: MarketKey, lang: LangKey = "en"): InsightItem[] {
  const matched: InsightItem[] = [];
  for (const entry of IDIOM_PROVERB_CORPUS) {
    if (entry.markets && !entry.markets.includes(market)) continue;
    if (entry.pattern.test(rawText)) {
      matched.push({
        id: `ins-${entry.id}-${lang}`,
        term: entry.term,
        literal: entry.literalByLang[lang] || entry.literal,
        localized: entry.localizedByLang[lang] || entry.localized,
        reason: `[${entry.packLabel}] ${entry.reason}`,
        zhihuCite: `知乎站内检索：${entry.zhihuQuery.slice(0, 18)}`,
        zhihuUrl: buildZhihuSearchUrl(entry.zhihuQuery),
        enabled: true,
        lang,
        origin: "auto",
      });
    }
  }
  return matched;
}

// Pick ONE specific corpus item chosen by creator inside the collapsible drawer (in active target language!)
export function buildSingleCorpusInsight(entryId: string, lang: LangKey = "en"): InsightItem | null {
  const e = IDIOM_PROVERB_CORPUS.find((x) => x.id === entryId);
  if (!e) return null;
  return {
    id: `ins-pick-${e.id}-${Date.now().toString(36).slice(-3)}`,
    term: e.term,
    literal: e.literalByLang[lang] || e.literal,
    localized: e.localizedByLang[lang] || e.localized,
    reason: `[${e.packLabel}] ${e.reason}`,
    zhihuCite: `知乎站内检索：${e.zhihuQuery.slice(0, 18)}`,
    zhihuUrl: buildZhihuSearchUrl(e.zhihuQuery),
    enabled: true,
    lang,
    origin: "corpus",
  };
}

// Keep pack helper strictly scoped to Step 2 semantic idioms/tropes AND active target language
export function getPresetPackInsights(
  pack: CorpusPackKey,
  existingTerms: Set<string>,
  lang: LangKey = "en"
): InsightItem[] {
  return IDIOM_PROVERB_CORPUS.filter((e) => e.pack === pack && !existingTerms.has(e.term))
    .slice(0, 5)
    .map((e) => ({
      id: `ins-pack-${e.id}-${Date.now().toString(36).slice(-3)}`,
      term: e.term,
      literal: e.literalByLang[lang] || e.literal,
      localized: e.localizedByLang[lang] || e.localized,
      reason: `[${e.packLabel}] ${e.reason}`,
      zhihuCite: `知乎站内检索：${e.zhihuQuery.slice(0, 18)}`,
      zhihuUrl: buildZhihuSearchUrl(e.zhihuQuery),
      enabled: true,
      lang,
      origin: "corpus",
    }));
}

export interface PlatformAlgoRule {
  id: string;
  platforms: PlatformKey[];
  scenario: "both" | ScenarioKey;
  severity: "blocker" | "high" | "medium";
  pattern: RegExp;
  badge: string;
  title: string;
  reason: string;
  zhihuQuery: string;
  options: { id: string; label: string; preview: string }[];
}

// 4. Platform-Specific Anti-Shadowban & Trending Algospeak Database (基于创作者实战与平台指南调研)
export const PLATFORM_ALGORITHMIC_RULES: PlatformAlgoRule[] = [
  // --- TikTok / ReelShort Algospeak & Viral Replacements ---
  {
    id: "plat-tt-violence",
    platforms: ["tiktok"],
    scenario: "both",
    severity: "high",
    pattern: /(弄死|杀了[你他她]|去死|跳楼|割腕|毁了我们|对我下手|血腥|kill|murder|suicide)/i,
    badge: "TikTok 防限流 · Algospeak",
    title: "TikTok 机审高危暴力/毁灭词，建议替换为当下爆火安全表达",
    reason: "TikTok 算法会隐形限流（Shadowban）直白暴力或死亡词汇；海外爆款短剧常用 cooked / done for / take them down 保持爽感且不掉推荐流。",
    zhihuQuery: "TikTok 防限流 Algospeak 敏感词 替代词 短剧出海",
    options: [
      { id: "opt-ttv-a", label: "TikTok 爆火热词替换（推荐）", preview: "You realize we're totally cooked if this gets out?" },
      { id: "opt-ttv-b", label: "ReelShort 强冲突商战表达", preview: "This move is going to end everything we built." },
    ],
  },
  {
    id: "plat-tt-ableism",
    platforms: ["tiktok"],
    scenario: "both",
    severity: "high",
    pattern: /(疯子|神经病|傻子|智障|残废|crazy|psycho|insane)/i,
    badge: "TikTok 防限流 · 爆款口语",
    title: "精神污名词易触发 TikTok 骚扰限流，建议替换为当下流行热词",
    reason: "直译 psycho / lunatic 易被 TikTok 反骚扰算法降权；换成 Z 世代高频热词 unhinged / out of pocket / delulu 既合规又更有爆款网感。",
    zhihuQuery: "TikTok 英文热词 unhinged delulu out of pocket 短剧字幕",
    options: [
      { id: "opt-tta-a", label: "替换为 TikTok 高频热词 unhinged（推荐）", preview: "Who let this unhinged troublemaker crash the party?" },
      { id: "opt-tta-b", label: "替换为热词 out of pocket", preview: "That guy is completely out of pocket—get him out." },
    ],
  },
  {
    id: "plat-tt-id-bait",
    platforms: ["tiktok"],
    scenario: "both",
    severity: "medium",
    pattern: /(回我\s*ID|有她\s*ID|加微信|加V|私聊|扣1|免费看全集)/i,
    badge: "TikTok 导流合规",
    title: "站外引流/要 ID/诱导词易触发 TikTok 营销限流",
    reason: "核对实际观看入口和授权范围。没有确认免费范围时，用不带价格的观看提示。",
    zhihuQuery: "TikTok 站外引流 限流 link in bio 短剧投流",
    options: [
      { id: "opt-tti-a", label: "转为 TikTok 原生社媒热词（推荐）", preview: "Drop her @ in the comments—or tag me right now!" },
      { id: "opt-tti-b", label: "移除收费和跳转承诺", preview: "Keep watching for the next part." },
    ],
  },

  // --- YouTube Advertiser-Friendly (防黄标 / 黄金 30 秒) ---
  {
    id: "plat-yt-yellow-violence",
    platforms: ["youtube"],
    scenario: "both",
    severity: "blocker",
    pattern: /(弄死|杀了[你他她]|去死|跳楼|割腕|毁了我们|对我下手|战争|血|kill|death|war|blood)/i,
    badge: "YouTube 防黄标 · 黄金 30 秒",
    title: "触碰 YouTube 广告主友好指南（前 30 秒出现极易触发黄标 Limited Ads）",
    reason: "YouTube 机审对视频前 7–30 秒内的死亡/暴力/战争直白词汇审查最严，极易导致广告收益归零（黄标）；建议改用 take down / eliminate / clash 等安全表达。",
    zhihuQuery: "YouTube 黄标 敏感词 前30秒 规避 字幕翻译",
    options: [
      { id: "opt-ytv-a", label: "替换为 YT 绿标安全表达（推荐）", preview: "Looks like they're moving to take us down—this will ruin everything." },
      { id: "opt-ytv-b", label: "转为悬疑冲突表述（零黄标风险）", preview: "This clash could cost us everything we worked for." },
    ],
  },
  {
    id: "plat-yt-profanity",
    platforms: ["youtube"],
    scenario: "both",
    severity: "high",
    pattern: /(疯子|神经病|闭嘴|滚蛋|贱人|他妈|shit|fuck|damn)/i,
    badge: "YouTube 防黄标 · 语言分级",
    title: "强攻击/粗口台词在 YouTube 开头易触发广告降权",
    reason: "YouTube CC 字幕会直接参与广告分级机审；将粗口或污名骂词转为克制但锋利的戏剧台词（cut it out / lose control / out of line）可稳保绿标收益。",
    zhihuQuery: "YouTube 字幕 粗口 黄标 审核机制 创作者避坑",
    options: [
      { id: "opt-ytp-a", label: "转为 YT 绿标高张力台词（推荐）", preview: "Enough—stop making a scene before this gets out of hand." },
      { id: "opt-ytp-b", label: "改为冷静压迫感表达", preview: "Watch your tone. You have no idea who you're dealing with." },
    ],
  },
  {
    id: "plat-yt-money-bait",
    platforms: ["youtube"],
    scenario: "both",
    severity: "medium",
    pattern: /(暴富|稳赚|免费看全集|300亿|70万|赚钱)/i,
    badge: "YouTube 商业内容合规",
    title: "夸大金钱/免费噱头易被 YouTube 判定为低质诱导（Clickbait）",
    reason: "YouTube 近年来严打夸大收益与诱导点击；短剧剧情中保留具体资产设定即可，避免在标题/引导字幕里出现“免费全集/暴富”类投流词。",
    zhihuQuery: "YouTube 标题党 诱导点击 限流 避坑",
    options: [
      { id: "opt-ytm-a", label: "保留剧情资产细节，去诱导词（推荐）", preview: "This limited piece just arrived—valued at 700K." },
      { id: "opt-ytm-b", label: "改为客观剧情叙述", preview: "High-stakes family wealth at the center of tonight's clash." },
    ],
  },

  // --- Bilibili (B站 防隐形限流 / 弹幕社区热词) ---
  {
    id: "plat-bili-violence",
    platforms: ["bilibili"],
    scenario: "both",
    severity: "high",
    pattern: /(弄死|杀了[你他她]|去死|跳楼|割腕|毁了我们|对我下手|血腥)/i,
    badge: "B站 防限流 · 弹幕友好",
    title: "B站审片对直白暴力/死亡词敏感，建议替换为 B站高热安全说法",
    reason: "B站自动审片会拦截或限流直白暴力威慑词；UP 主普遍用「领盒饭 / 杀青 / 凉透 / 寄了」或商战隐喻替代，既过审又自带弹幕玩梗氛围。",
    zhihuQuery: "B站 敏感词 限流 替代词 领盒饭 避坑指南",
    options: [
      { id: "opt-bv-a", label: "B站热门安全梗替换（推荐）", preview: "We're completely done for—looks like it's game over for us. (要彻底凉透了)" },
      { id: "opt-bv-b", label: "转为克制剧情冲突词", preview: "They're making a move against us—stay sharp." },
    ],
  },
  {
    id: "plat-bili-toxic",
    platforms: ["bilibili"],
    scenario: "both",
    severity: "high",
    pattern: /(疯子|神经病|滚蛋|开盒|人肉|拉踩|网暴|闭嘴)/i,
    badge: "B站 社区公约 · 防引战",
    title: "人身攻击/引战词易触发 B站社区限流，建议转为 B站爆火委婉表达",
    reason: "B站重点打击网暴与极端辱骂；把直白骂词软化为 B站高赞热词「破防 / 急了 / 太抽象了」（英文 lost it / completely unhinged）既安全又容易引发弹幕共鸣。",
    zhihuQuery: "B站 引战 敏感词 破防 抽象 视频限流",
    options: [
      { id: "opt-bt-a", label: "替换为 B站高共鸣热词（推荐）", preview: "Look how rattled they are—this is getting absurd. (这波属实破防/抽象了)" },
      { id: "opt-bt-b", label: "改为克制讽刺台词", preview: "Quiet down—you're only embarrassing yourself here." },
    ],
  },
  {
    id: "plat-bili-guide",
    platforms: ["bilibili"],
    scenario: "both",
    severity: "blocker",
    pattern: /(三连必回|点赞送|加微信|加V|群号|私聊|扣1|免费看全集|全网最低)/i,
    badge: "B站 导流与诱导红线",
    title: "站外私域导流/物质诱导互动会触发 B站隐形限流（沉默池）",
    reason: "B站严禁「加V/扣1送资料/点赞抽奖/免费看全集」等强诱导与站外导流，且切忌短时间内频繁修改稿件；建议改为「主页合集追更 / 评论区置顶」。",
    zhihuQuery: "B站 诱导三连 私域导流 限流 沉默池 规则",
    options: [
      { id: "opt-bg-a", label: "改为 B站合规引导（推荐）", preview: "Full series in our profile playlist—check the pinned comment." },
      { id: "opt-bg-b", label: "转为轻量互动口播", preview: "Drop your thoughts in the comments if you want Ep 2 next." },
    ],
  },

  // --- Meta / Instagram Reels ---
  {
    id: "plat-meta-ads",
    platforms: ["meta"],
    scenario: "both",
    severity: "blocker",
    pattern: /(你是不是也[^\n。？！]{0,14}|免费看全集|脸黄|脱发|肥胖|暴富|100%\s*有效)/i,
    badge: "Meta / Reels 投流防拒审",
    title: "核对 Meta 广告中的个人特征描述和收费承诺",
    reason: "将针对观众的个人特征推断改为中性描述。片尾收费条件以实际发行简报为准。",
    zhihuQuery: "Meta 广告 拒审 个人特征 Instagram Reels 避坑",
    options: [
      { id: "opt-ma-a", label: "转为正向悬念/体验表达（推荐）", preview: "Keep watching to find out what happens next." },
      { id: "opt-ma-b", label: "引导观众预测情节", preview: "How do you think this ends?" },
    ],
  },
];

// Accurate, scenario-aware + platform-aware compliance & PR scanner (ZERO fabricated fake findings!)
export function scanWithKnowledgeBase(
  fullText: string,
  market: MarketKey,
  projectName: string,
  scenario: ScenarioKey,
  platform: PlatformKey = "general"
): { adLaw: AdLawFinding[]; cultural: CulturalFinding[] } {
  const adLaw: AdLawFinding[] = [];
  const cultural: CulturalFinding[] = [];
  const uid = Date.now().toString(36);
  const claimText = fullText.replace(/[（(]注[：:][^）)]*[）)]/g, "");

  // 0. Scan Target Platform Anti-Shadowban / Algospeak Rules FIRST when a specific platform is chosen!
  if (platform !== "general") {
    for (const prule of PLATFORM_ALGORITHMIC_RULES) {
      if (!prule.platforms.includes(platform)) continue;
      if (prule.scenario !== "both" && prule.scenario !== scenario) continue;
      const m = claimText.match(prule.pattern);
      if (!m) continue;
      adLaw.push({
        id: `${prule.id}-${uid}`,
        market,
        severity: prule.severity,
        clause: prule.badge,
        title: prule.title,
        location: `${projectName} · 平台限流扫描`,
        excerpt: m[0],
        reason: prule.reason,
        zhihuCite: `知乎站内检索：${prule.zhihuQuery.slice(0, 20)}`,
        zhihuUrl: buildZhihuSearchUrl(prule.zhihuQuery),
        options: prule.options,
        selectedOption: null,
      });
    }
  }

  // 1. Scan Platform & Country Legal Redlines (only when truly matched!)
  for (const rule of PLATFORM_LEGAL_RULES) {
    if (rule.scenario !== "both" && rule.scenario !== scenario) continue;
    if (!rule.markets.includes(market)) continue;
    const m = claimText.match(rule.pattern);
    if (!m) continue;
    // Avoid duplicating exact same excerpt already flagged by platform-specific algospeak rule
    if (adLaw.some((existing) => existing.excerpt === m[0])) continue;
    adLaw.push({
      id: `${rule.id}-${uid}`,
      market,
      severity: rule.severity,
      clause: rule.clauseByMarket[market] ?? rule.clauseByMarket.default,
      title: rule.title,
      location: `${projectName} · 实测检出片段`,
      excerpt: m[0],
      reason: `${rule.reason} ${rule.prCaseNote}`,
      zhihuCite: `知乎站内检索：${rule.zhihuQuery.slice(0, 20)}`,
      zhihuUrl: buildZhihuSearchUrl(rule.zhihuQuery),
      options: rule.options,
      selectedOption: null,
    });
  }

  // If genuinely clean, show honest pass card tailored to scenario (never fake beauty Meta links!)
  if (adLaw.length === 0) {
    const query =
      scenario === "drama"
        ? `短剧出海 ${market} TikTok ReelShort 字幕审核 违禁词`
        : `产品出海 ${market} 广告法 合规 避坑`;
    adLaw.push({
      id: `law-pass-${uid}`,
      market,
      severity: "medium",
      clause:
        scenario === "drama"
          ? `${market} 短剧平台审核基线（TikTok / ReelShort / YouTube）`
          : market === "JP"
            ? "日本《景品表示法》合规基线"
            : market === "EU"
              ? "EU Omnibus Directive 合规基线"
              : market === "GCC"
                ? "UAE Media Council 合规基线"
                : "US FTC Truth-in-Advertising 合规基线",
      title: "当前正文未检出高危违禁词（已通过预置法规库扫描）",
      location: `${projectName} · 全文扫描`,
      excerpt: "未命中高危平台违禁词或广告法红线",
      reason:
        scenario === "drama"
          ? "当前剧集台词未检出暴力威胁、诱导免费解锁或残障污名化违禁词，可直接进入双语字幕精译。"
          : "当前产品文案未检出医疗越界或绝对化违禁词，建议保留标准适用条件脚注。",
      zhihuCite: `知乎站内检索：${query.slice(0, 20)}`,
      zhihuUrl: buildZhihuSearchUrl(query),
      options:
        scenario === "drama"
          ? [
              { id: "opt-pass-a", label: "保持当前台词进入精译（推荐）", preview: "All lines cleared against platform policy baseline." },
              { id: "opt-pass-b", label: "在片尾追加分级提示", preview: "Viewer discretion advised. Fictional drama." },
            ]
          : [
              { id: "opt-pass-a", label: "保持当前合规文案（推荐）", preview: "Standard terms apply based on verified specifications." },
              { id: "opt-pass-b", label: "追加实测条件脚注", preview: "Results based on internal lab testing conditions." },
            ],
      selectedOption: "opt-pass-a",
    });
  }

  // 2. Scan Cultural Customs & PR Redlines (strictly matched against actual content!)
  for (const rule of CULTURAL_PR_RULES) {
    if (rule.scenario !== "both" && rule.scenario !== scenario) continue;
    if (!rule.markets.includes(market)) continue;
    const m = claimText.match(rule.pattern);
    if (!m) continue;
    cultural.push({
      id: `${rule.id}-${uid}`,
      market,
      dimension: rule.dimension,
      severity: rule.severity,
      title: rule.title,
      location: `${projectName} · 实测检出片段`,
      excerpt: m[0],
      reason: `${rule.reason} ${rule.prCaseNote}`,
      zhihuCite: `知乎站内检索：${rule.zhihuQuery.slice(0, 20)}`,
      zhihuUrl: buildZhihuSearchUrl(rule.zhihuQuery),
      options: rule.options,
      selectedOption: null,
    });
  }

  if (cultural.length === 0) {
    const query =
      scenario === "drama"
        ? `中国短剧出海 ${market} 文化差异 礼节风俗 本地化`
        : `跨境出海 ${market} 跨文化礼节 公关避坑`;
    cultural.push({
      id: `cul-pass-${uid}`,
      market,
      dimension: "幽默与语境",
      severity: "medium",
      title: "未检出明显礼节红线（已通过 5 维文化风俗库扫描）",
      location: `${projectName} · 5 维文化排查`,
      excerpt: "未命中宗教禁忌、DEI 污名或符号忌讳",
      reason:
        scenario === "drama"
          ? "当前剧集未检出明显跨国公关红线；建议在下一步精译中保留已启用的成语/谚语语料库，提升美剧口语地道度。"
          : "当前文案未触碰目标市场文化禁忌，建议保持本地化度量衡与克制语气。",
      zhihuCite: `知乎站内检索：${query.slice(0, 20)}`,
      zhihuUrl: buildZhihuSearchUrl(query),
      options: [
        { id: "opt-cpass-a", label: "采用自然本地语境（推荐）", preview: "Keep culturally natural phrasing aligned with target market." },
        { id: "opt-cpass-b", label: "强化本地口语习惯", preview: "Adapt idiomatic expressions for native readability." },
      ],
      selectedOption: "opt-cpass-a",
    });
  }

  return { adLaw, cultural };
}
