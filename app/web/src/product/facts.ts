import claimRules from "../../../fixtures/workbench/claim_rules.json";
import type { FactItem, SourceFile } from "../mock/store";

const claims = claimRules.zh_claims.map((rule) => ({ ...rule, pattern: new RegExp(rule.cue, "i") }));
const negatedClaim = /(?:尚未|未曾|未获|未申请|未通过|没有|无|不具备|不属于|非|禁止|严禁|不得|不能|勿|避免)\s*(?:["“「『]|宣称|承诺|使用|通过|获得|出现|提交|申请|\s){0,8}$/;
const planCue = /计划中|计划于|开发中|后续\s*(?:通过\s*)?OTA|暂未上线|预计支持|尚未上线|量产后.*?OTA/;
const planSubject = /^(?:软件路线图[：:]\s*)?(.{2,45}?)\s*(?:[（(]?\s*(?:计划中|计划于|开发中|后续\s*(?:通过\s*)?OTA|暂未上线|预计支持|尚未上线))/;

type FactOption = NonNullable<FactItem["options"]>[number];
type Candidate = { label: string; value: string; source: SourceFile; quote: string; metric?: Metric };
type Metric = { label: string; normalized: string };

const MAX_AUTO_SPECS = 16;

// Noise filters for real-world multi-page PDF manuals, release notes, FDA letters & EU DoCs
const NOISE_LABEL_RE = new RegExp(
  [
    // URL schemes & broken URL splits
    "^(?:https?|ftp|mailto)$",
    "https?$",
    // Standard numbers & wrapped IEC/ISO standard sub-clauses split on colon
    "^(?:BS\\s+)?(?:EN|IEC|ISO|GB/?T|UL|FCC|ETSI|ANSI|CISPR|ASTM)\\b",
    "^(?:Part\\s+\\d|equipment\\b)",
    // Ratio/time/changelog-prefix false key splits (e.g. "新增 4:3 ...")
    "^(?:新增|优化|修复|扩展|支持|连续|当|若|如果|使用|安装|清洁|充电时)",
    "(?:长按|短按|单击|双击|实体按键|音乐/通话)",
    // Admin / legal / contact / filing boilerplate (EN & ZH)
    "^(?:Address|TEL|Tel|Phone|Fax|Email|E-mail|Website|Contact(?:\\s+person)?|Submitter.?s?\\s*Name|Applicant|Manufacturer|Country|City|Date(?:d|\\s+of\\s+Prepared)?|Received|Place\\s+and\\s+date\\s+of\\s+issue|Signature|Name,?\\s*function|Name|Re|Sterilization\\s+facility|Review\\s+panel|Type|Remark|Note\\s*\\d*|DHT\\w+|OHT\\w+)$",
    // Multi-language EU DoC labels (FR/DE/ES/IT/NL/PL/PT/SE/etc.)
    "^(?:Nom|Adresse|Pays|Fabricant|Mod\\.?|Désignation|Hersteller|Anschrift|Land|Modell|Nombre|Dirección|País|Fabricante|Produttore|Indirizzo|Paese|Naam|Adres|Nazwa|Producent|Tillverkare|Valmistaja|Fabrikant|Výrobce|Gyártó|Κατασκευαστής|Üretici|Declaraci[oó]n|D[eé]claration|Konformit[aä]tserkl[aä]rung|Conformit[aà]|Conformidade|Overensstemmelse|Samsvarserkl[aä]ring|Yhteensopivuus|Uyumluluk|Prohl[aá][sš]en[ií]|Megfelel[oő]s[eé]gi|Zgodno[sś][cć]|Συμμόρφωση)",
    // Changelog / firmware / app version metadata
    "^(?:发布日期|更新日期|固件版本|软件版本|文档版本|版本号|修订日期|升级说明|本次更新|更新内容|更新日志)$",
    "App\\s*(?:iOS|Android)?\\s*版本$",
    // Operation steps, button guides & generic notes
    "^(?:注意|注意事项|温馨提示|提示|重要提示|备注|说明|阅读提示|使用建议|符号说明|目录|开机|关机|配对|长按|短按|单击|双击|三击|操作|步骤\\s*\\d*|方法\\s*\\d*|FAQ|常见问题|开启|关闭|打开|售后服务|联系我们|客服热线|在线技术支持|邮箱|网址|扫码|下载|清洁|清洁耳机|清洁充电盒|重置耳机|恢复出厂设置|自动回连|查找耳机|状态指示灯|充电提示|闪灯方式)$",
    // Verbose sentence-like keys (not real spec labels)
    "[.。?!！？,，;；()（）]",
  ].join("|"),
  "i"
);

const NOISE_VALUE_RE = new RegExp(
  [
    "^//", // remainder of https://...
    "^https?://\\S+$",
    "^<[^>]+>$", // <Shenzhen,China,2025/07/01>
    "^(?:修复部分已知问题|优化系统稳定性|提升系统稳定性|提升使用体验|详情请见|请访问|请参考|扫描下方二维码|联系\\s*DJI|请联系|重启|重新打开|重新连接)",
    "(?:若.{0,12}遇到问题|请按照以下步骤|扫描二维码下载|拨打售后服务热线|微信扫一扫|版权所有|Copyright\\s*©|All\\s+Rights\\s+Reserved|未经.{0,10}书面授权)",
    "^(?:按住|长按|短按|单击|双击|三击|从触摸屏|点击图标|进入相机|打开.{0,12}App|在\\s*Shokz\\s*App\\s*中|将两只耳机|首先将耳机|操作前，请先确保)",
  ].join("|"),
  "i"
);

// High-signal cues for deciding whether an unlabeled PDF bullet or general spec is truly useful for overseas marketing / compliance
const HIGH_SIGNAL_SPEC_RE = new RegExp(
  [
    // Quantitative specs & units
    "\\d+(?:\\.\\d+)?\\s*(?:mm|cm|m\\b|米|ft|g\\b|kg|克|oz|mAh|Wh|W\\b|V\\b|A\\b|fps|Hz|kHz|MHz|GHz|dB|nm|ppm|%|℃|°C|°F|bar|ATM|小时|分钟|天|日|年|GB|TB|倍|层)",
    // Core hardware, certification, waterproof, wireless, compliance & hard boundaries
    "(?:IP\\d{2}|IPX\\d|防水|防尘|抗汗|潜水|水下|蓝牙|Bluetooth|BLE|Wi-?Fi|USB-?C|Type-?C|无线充电|快充|续航|电池|工作.*温度|充电.*温度|钛合金|环氧树脂|材质|传感器|压力传感器|麦克风|杜比|Dolby|EQ|双设备|多点连接|慢动作|语音控制|时间码|SpO2|血氧|脉率|FDA|510\\(k\\)|K\\d{6}|21\\s*CFR|Class\\s+II|RED\\s*2014/53|RoHS|UKCA|FCC|CE|ISO\\s*\\d+|IEC\\s*\\d+|GB/T\\s*\\d+|TÜV|TUV|SGS|不防水|仅适用于|不支持|请勿|严禁|禁止|非永久|缩短约|处方|Prescription|no\\s+alarms|not\\s+for\\s+swimming|not\\s+fully\\s+waterproof)",
  ].join("|"),
  "i"
);

// Low-priority manual prose cues to demote/exclude from unlabeled bullets
const MANUAL_TUTORIAL_RE = /(?:请先|按照以下步骤|按照如下步骤|点击右上角|进入系统设置|回到可连接范围|下载至手机|下载至电脑|升级失败|重新连接|若超过\s*10\s*天|清洁手法|用气吹|软毛刷|大力拉扯|延长杆|防雾泡棉|放入水中约\s*5\s*分钟|朝下打开|擦拭|晾干|彻底放完电|每隔\s*3\s*个月|低功耗模式|文件命名格式|数字后缀|直播中断|eBike|相册密码锁|响铃功能|重置完成|指示灯闪烁|自动关机|第\s*1\.5\s*秒|最多可以添加|查看\s*App\s*支持|持续更新|实际呈现效果|以实际使用为准)/i;

// Non-English/Non-Chinese European DoC duplicate sections
const NON_EN_ZH_DOC_RE = /\b(?:Déclaration|Konformitätserklärung|Declaración|Dichiarazione|Conformiteitsverklaring|Deklaracja|Declaração|Försäkran|Vaatimustenmukaisuusvakuutus|Samsvarserklæring|Prohlášení|Megfelelőségi|Uygunluk|Δήλωση)\b/i;

function idFor(...parts: string[]): string {
  let hash = 2166136261;
  for (const ch of parts.join("\0")) hash = Math.imul(hash ^ ch.codePointAt(0)!, 16777619);
  return (hash >>> 0).toString(36);
}

function rank(source: SourceFile): number {
  const name = source.name;
  const version = Number(name.match(/(?:EVT|DVT|PVT|v)(\d+(?:\.\d+)?)/i)?.[1] ?? 0);
  if (source.role === "draft") return version;
  if (/规格表|spec|BOM/i.test(name)) return 300 + version;
  if (/工程|实测|EVT|DVT|PVT|官方|FDA|手册|指南/i.test(name)) return 200 + version;
  if (source.role !== "evidence" && /营销|初稿|推广|文案/.test(name)) return version;
  return 100 + version;
}

const quantities: { label: string; field: RegExp; units: RegExp }[] = [
  { label: "机身重量", field: /重量|净重|自重|\bweight\b/i, units: /(-?\d+(?:\.\d+)?)\s*(kg|克|g\b|oz\b|盎司)/gi },
  { label: "电池续航", field: /续航|battery\s*life/i, units: /(\d+(?:\.\d+)?)(?:\s*[-–—~～至]\s*(\d+(?:\.\d+)?))?\s*(天|日|小时|分钟|days?\b|hours?\b|hrs?\b|h\b|min\b)/gi },
  { label: "防水等级", field: /防水|防护等级|water.resistance/i, units: /(\d+(?:\.\d+)?)\s*(ATM\b)|IP\s*(X?\d{1,2})/gi },
  { label: "宽度", field: /宽度|(?:^|[×xX*])\s*宽|\bwidth\b/i, units: /(\d+(?:\.\d+)?)\s*(毫米|厘米|mm\b|cm\b|in\b)/gi },
  { label: "厚度", field: /厚度|(?:^|[×xX*])\s*厚|\bthickness\b/i, units: /(\d+(?:\.\d+)?)\s*(毫米|厘米|mm\b|cm\b|in\b)/gi },
  { label: "长度", field: /长度|(?:^|[×xX*])\s*长|\blength\b/i, units: /(\d+(?:\.\d+)?)\s*(毫米|厘米|mm\b|cm\b|in\b)/gi },
  { label: "高度", field: /高度|(?:^|[×xX*])\s*高|\bheight\b/i, units: /(\d+(?:\.\d+)?)\s*(毫米|厘米|mm\b|cm\b|in\b)/gi },
  { label: "外形尺寸", field: /尺寸|\bdimensions?\b/i, units: /(\d+(?:\.\d+)?)\s*(毫米|厘米|mm\b|cm\b|in\b)/gi },
];

function canonicalNumber(value: string, unit: string): string {
  const factor = /^(?:oz|盎司)$/i.test(unit) ? 28.349523125
    : /^kg$/i.test(unit) ? 1000
    : /^(?:天|日|days?)$/i.test(unit) ? 24
    : /^(?:分钟|min)$/i.test(unit) ? 1 / 60
    : /^(?:cm|厘米)$/i.test(unit) ? 10
    : /^in$/i.test(unit) ? 25.4 : 1;
  return String(Number((Number(value) * factor).toPrecision(5)));
}

function pickMetrics(label: string, value: string, source: SourceFile, quote: string): Candidate[] {
  const out: Candidate[] = [];
  const text = value.normalize("NFKC");
  for (const rule of quantities) {
    if (!rule.field.test(label) && !rule.field.test(text)) continue;
    if (rule.label === "电池续航" && /离线|缓存|充电|实测中|待.{0,8}(?:实测|测试)|竞品|同级|缩短/.test(label + text)) continue;
    const extracts = rule.label === "外形尺寸" && /[宽厚长高](?:度)?\s*\d/.test(text)
      ? []
      : [...text.matchAll(rule.units)];
    if (!extracts.length) continue;
    const matches = ["宽度", "厚度", "长度", "高度"].includes(rule.label)
      ? extracts.filter((match) => {
          const prefix = text.slice(0, match.index);
          const axis = prefix.match(/([宽厚长高])(?:度)?\s*$/)?.[1];
          return axis ? rule.label.startsWith(axis) : extracts.length === 1 && rule.field.test(label || text);
        })
      : extracts;
    if (!matches.length) continue;
    const normalized = matches.map((m) => {
      if (rule.label === "防水等级") return m[3] ? "IP" + m[3].toUpperCase() : Number(m[1]) + "ATM";
      if (rule.label === "电池续航") return [m[1], m[2]].filter(Boolean).map((n) => canonicalNumber(n, m[3])).join("–");
      return canonicalNumber(m[1], m[2]);
    }).sort().join(" × ");
    out.push({
      label: rule.label, value: label && matches.length === extracts.length ? value : matches.map((m) => m[0]).join(" × "),
      source, quote, metric: { label: rule.label, normalized },
    });
  }
  return out;
}

function isNoisyFact(label: string, value: string, source: SourceFile): boolean {
  const cleanLabel = label.trim();
  const cleanValue = value.trim();
  const isLongPdf = source.type.toUpperCase() === "PDF" && (source.content?.length ?? 0) > 2500;
  if (!cleanLabel || !cleanValue) return true;
  if (cleanLabel.length > (isLongPdf ? 18 : 24) || cleanValue.length < 2 || cleanValue.length > 180) return true;
  if (NOISE_LABEL_RE.test(cleanLabel)) return true;
  if (NOISE_VALUE_RE.test(cleanValue)) return true;
  // Japanese/other-locale sections and garbled PDF glyph runs are not usable EN/ZH evidence
  if (/[぀-ヿ]{3,}|[ऀ-෿]/.test(cleanLabel + cleanValue)) return true;
  // Drop broken mid-sentence wraps (ends with dangling preposition/article or incomplete Chinese fragment)
  if (/(?:\b(?:of|and|for|the|to|in|with|or|a|an)$|的$)/i.test(cleanValue)) return true;
  // Drop purely numeric/punctuation garbage values like "1" or "—"
  if (/^[\d\s.,:/\-–—]+$/.test(cleanValue) && !/^\d{4}\.\d{2}\.\d{2}$/.test(cleanValue)) return true;
  // For large PDF manuals (> 2,500 chars), skip unlabeled tutorial/prose bullets unless they contain real product specs or hard boundaries
  if (isLongPdf) {
    if (MANUAL_TUTORIAL_RE.test(cleanValue)) return true;
    if (cleanLabel === "素材要点" && !HIGH_SIGNAL_SPEC_RE.test(cleanValue)) return true;
    // Drop release-note changelog items that aren't core hardware specs
    if (/发布记录|release.?notes/i.test(source.name) && !HIGH_SIGNAL_SPEC_RE.test(cleanLabel + " " + cleanValue)) return true;
  }
  return false;
}

function smartLabelForBullet(value: string, fallback: string): string {
  if (/防水深度|防水壳|不防水|IP\d{2}|防尘.*抗汗/.test(value)) return "防水与防护边界";
  if (/温泉|腐蚀性|吹风机|浸入水中|用水冲洗|水上运动|游泳/.test(value)) return "涉水使用禁忌";
  if (/超级慢动作|960fps/.test(value)) return "超级慢动作规格";
  if (/无线麦克风|3\.5\s*mm\s*TRS/.test(value)) return "外接麦克风拓展";
  if (/深度.*海拔|压力传感器/.test(value)) return "深度与海拔传感";
  if (/杜比音效|Dolby\s+Audio/i.test(value)) return "杜比音效与续航影响";
  if (/工作环境温度|充电环境温度|工作温度/.test(value)) return "工作与充电温度";
  if (/USB\s*输出|USB\s*输入|充电|电池|电压/.test(value)) return "电池与供电规格";
  if (/双设备连接|蓝牙|Bluetooth/i.test(value)) return "无线连接能力";
  if (/SpO2|血氧|pulse\s+oximeter|Arms/i.test(value)) return "血氧测量与临床精度";
  if (/titanium|epoxy|钛合金|环氧树脂/i.test(value)) return "接触材质规格";
  if (/2014\/53\/EU|RoHS|UKCA|21\s*CFR|Class\s+II|510\(k\)|NB\s*\d+|ISO\s*\d+/i.test(value)) return "官方合规认证";
  return fallback;
}

function scoreSpec(fact: FactItem, source: SourceFile | undefined): number {
  const combined = `${fact.label} ${fact.value}`;
  let score = 0;
  if (source?.type.toUpperCase() === "CSV") score += 45;
  if (/规格表|spec|BOM/i.test(fact.source)) score += 35;
  if (/防水|防护|IP\d{2}|ATM|温度|电池|续航|电压|输出|充电|重量|尺寸|宽度|厚度|材质|钛合金|环氧树脂|成分|胜肽|玻尿酸|包装|颜色/i.test(combined)) score += 40;
  if (/FDA|510\(k\)|21\s*CFR|Class\s+II|K\d{6}|RED\s*2014\/53|UKCA|RoHS|FCC|CE|ISO\s*\d+|GB\/T|预扫|认证/i.test(combined)) score += 38;
  if (/不防水|仅适用于|不支持|请勿|严禁|禁止|缩短约|非永久|无警报|no\s+alarms|not\s+for\s+swimming|Prescription/i.test(combined)) score += 35;
  if (/960fps|慢动作|麦克风|杜比|Dolby|压力传感器|深度|海拔|双设备|无线充电|SpO2|660\s*nm|940\s*nm|Bluetooth/i.test(combined)) score += 32;
  if (/\d+(?:\.\d+)?\s*(?:mm|cm|m\b|米|ft|g\b|kg|克|oz|mAh|W\b|V\b|A\b|fps|%|℃|°C|bar|ATM|小时|天|年)/i.test(fact.value)) score += 25;
  if (/Product\s+Name|Trade\/Device\s+Name|Model|型号|产品名称|Regulation\s+Name|Regulatory\s+Class/i.test(fact.label)) score += 28;
  if (fact.label === "素材要点") score -= 18;
  if (/发布记录|release.?notes/i.test(fact.source)) score -= 22;
  if (fact.value.length > 90) score -= 10;
  return score;
}

// PDF text extraction hard-wraps sentences at the page width ("…防水深度最大为" / "60 米。").
// Re-join a line with the following plain lines until the sentence ends, so one fact is one full sentence.
const SENTENCE_END_RE = /[。！？；.!?;）)」”]$/;
const BLOCK_START_RE = /^(?:#{1,6}\s|[-*+•·⚫]\s?|>|\d+[.)、]\s)/;
const SECTION_HEADING_RE = /^\d+(?:\.\d+)*\s+\S/;

function joinWrappedPdfLines(text: string): string[] {
  const lines = text.split(/\r?\n/).map((line) => line.trim());
  const out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    // Only near-full-width prose lines are hard wraps; short lines are headings or spec-table cells.
    const wrappable = line.length >= 24 && /[一-鿿]/.test(line) && !/^#{1,6}\s/.test(line)
      && !SECTION_HEADING_RE.test(line) && !/https?:\/\/\S+$/.test(line);
    for (let joined = 0; wrappable && joined < 3 && !SENTENCE_END_RE.test(line); joined++) {
      const next = lines[i + 1];
      if (!next || BLOCK_START_RE.test(next) || (SECTION_HEADING_RE.test(next) && !SENTENCE_END_RE.test(next))) break;
      // A continuation is either the sentence's tail (ends it) or another full-width line; anything else is a page header/footer.
      if (!SENTENCE_END_RE.test(next) && next.length < 24) break;
      line += /[A-Za-z0-9]$/.test(line) || /^[A-Za-z0-9]/.test(next) ? " " + next : next;
      i++;
    }
    // A run-on paragraph that still has no ending: keep it up to its last complete sentence.
    if (wrappable && !SENTENCE_END_RE.test(line)) {
      const cut = line.lastIndexOf("。");
      if (cut > 8) line = line.slice(0, cut + 1);
    }
    out.push(line);
  }
  return out;
}

function structuredRows(source: SourceFile): { label: string; value: string; quote: string }[] {
  const text = (source.content ?? "").replace(/^\uFEFF/, "");
  if (source.type.toUpperCase() === "CSV") {
    return [...text.matchAll(/(?:^|\r?\n)((?:"(?:[^"]|"")*"|[^,"\r\n]*)(?:,(?:"(?:[^"]|"")*"|[^,"\r\n]*))+)(?=\r?\n|$)/g)]
      .flatMap(([, quote]) => {
        const cells = (quote.match(/(?:^|,)(?:"(?:[^"]|"")*"|[^,]*)/g) ?? [])
          .map((cell, i) => (i === 0 ? cell : cell.slice(1)).trim().replace(/^"|"$/g, "").replace(/""/g, '"'));
        const [label, value, remark] = cells;
        if (!label || !value || /^(项目|字段|指标|规格|名称|item|key|name|field)$/i.test(label) && /^(参数|数值|值|value|spec)$/i.test(value)) return [];
        return [{ label, value: remark && /实测|测试通过/.test(remark) && !/待|参考/.test(remark) ? value + "（" + remark + "）" : value, quote }];
      });
  }

  const isLongPdf = source.type.toUpperCase() === "PDF" && text.length > 2500;
  let heading = "";
  let skippedForeignDoc = false;
  const rows: { label: string; value: string; quote: string }[] = [];

  for (const line of isLongPdf ? joinWrappedPdfLines(text) : text.split(/\r?\n/)) {
    const quote = line.trim();
    if (!quote || quote.startsWith(">")) continue;
    // In multilingual EU DoC PDFs, stop once translated non-EN/ZH declarations begin (keeps English + UK sections cleanly)
    if (isLongPdf && /Declaration_of_Conformity|DoC/i.test(source.name) && NON_EN_ZH_DOC_RE.test(quote)) {
      skippedForeignDoc = true;
    }
    if (skippedForeignDoc) continue;

    const header = quote.match(/^#{1,6}\s+(.*)$/);
    const body = (header?.[1] ?? quote).replace(/^(?:[-*+•·⚫]|\d+[.)、])\s*/, "").replace(/\*\*/g, "").trim();
    if (!body) continue;

    // Avoid splitting URLs (https://...), aspect ratios (4:3, 16:9), or standard numbers (EN 55032:2015) as key:value
    const kv = !/^https?:\/\//i.test(body) ? body.match(/^([^:：]{2,32})([:：])\s*(.+)$/) : null;
    if (kv) {
      const k = kv[1].trim();
      const sep = kv[2];
      const v = kv[3].trim();
      const isRatio = sep === ":" && /\d$/.test(k) && /^\d/.test(v);
      if (!isRatio && !v.startsWith("//") && !/https?$/i.test(k)) {
        rows.push({ label: k, value: v, quote });
        continue;
      }
    }
    // Also detect clean two-column PDF spec lines (e.g. "型号 OSMO-AF-457", "工作环境温度 -20℃至 45℃", "USB 输出 5 V/1.5 A")
    if (isLongPdf) {
      const pdfSpec = body.match(/^(型号|电压|USB\s*输入|USB\s*输出|工作环境温度|充电环境温度|适用.*充电器|防水等级|电池容量|蓝牙版本)\s+(.{2,60})$/);
      if (pdfSpec) {
        rows.push({ label: pdfSpec[1].trim(), value: pdfSpec[2].trim(), quote });
        continue;
      }
      // Capture key standalone waterproof/safety/clinical sentences in long official PDFs
      if (
        /(?:产品裸机防水深度最大为|搭配.*遮光罩使用时不防水|产品不防水，请勿在水下使用|开启杜比音效后，耳机续航|IP55防尘、抗汗、抗水条件仅适用于|本产品不支持用水冲洗|Arms\s+less\s+than\s+3%)/i.test(body)
      ) {
        rows.push({ label: smartLabelForBullet(body, "核心规格与边界"), value: body, quote });
        continue;
      }
    }
    if (header) {
      heading = body;
      continue;
    }
    const isBullet = /^[-*+•·⚫]\s/.test(quote);
    const label = isBullet ? (heading || smartLabelForBullet(body, "素材要点")) : "";
    rows.push({ label, value: body, quote });
  }
  return rows;
}

function asFact(item: Candidate): FactItem {
  const { label, value, source, quote } = item;
  return { id: "auto-" + idFor(source.id, label, value), kind: "fact", label, value, source: source.name, quote, status: "pending" };
}

function conflict(label: string, options: FactOption[], quote: string): FactItem {
  return {
    id: "auto-" + idFor(label, ...options.map((option) => option.id)), kind: "conflict",
    label, value: "", status: "pending", selectedOption: null, source: options[0].source, quote, options,
  };
}

export function extractProductFacts(sources: SourceFile[]): FactItem[] {
  const items = new Map<string, FactItem>();
  const metrics = new Map<string, Candidate[]>();
  const sourceByName = new Map(sources.map((s) => [s.name, s]));

  for (const source of sources) {
    if (source.status && source.status !== "parsed") continue;
    for (const { label, value, quote } of structuredRows(source)) {
      const clauses = value.split(/[，,。；;！？\n]/);
      let hasClaim = false;
      for (const clause of clauses) {
        if (/^\s*(?:如|如果|若).{0,30}(?:初稿|营销|市场|宣称|写入)/.test(clause)) continue;
        const hits = claims.filter(({ pattern }) => {
          const hit = pattern.exec(clause);
          if (!hit || negatedClaim.test(clause.slice(0, hit.index))) return false;
          return !/^(?:环氧树脂|材料|硅胶|不锈钢)/.test(clause.slice(hit.index + hit[0].length));
        });
        if (!hits.length) continue;
        hasClaim = true;
        const text = clause.trim();
        const id = "auto-" + idFor(source.id, "claim", text);
        items.set(id, {
          id, kind: "unverified_claim", label: text, value: text, source: source.name, quote,
          why: [...new Set(hits.map((hit) => hit.why))].join("；"), status: "pending",
        });
      }
      if (hasClaim) continue;
      if (planCue.test(value)) {
        const prefix = value.match(/^(?:预计支持|后续\s*(?:通过\s*)?OTA\s*支持)[：:\s]*(.{2,45})$/)?.[1];
        const subject = planSubject.exec(value)?.[1]?.trim() || label || prefix?.trim();
        if (subject) {
          const options = [
            { id: "plan-" + idFor(source.id, value), label: "照实写计划中", value: value.split("。")[0] + "。", source: source.name, recommended: true },
            { id: "omit", label: "暂不提及", value: "", source: source.name },
          ];
          const item = conflict(subject, options, quote);
          items.set(item.id, item);
          continue;
        }
      }
      const found = clauses.flatMap((clause) => pickMetrics(label, clause.trim(), source, quote));
      for (const item of found) {
        const key = item.metric!.label;
        const bucket = metrics.get(key) ?? [];
        bucket.push(item);
        metrics.set(key, bucket);
      }
      if (!found.length && label && !isNoisyFact(label, value, source)) {
        const item = asFact({ label, value, source, quote });
        items.set(item.id, item);
      }
    }
  }

  for (const [label, bucket] of metrics) {
    bucket.sort((a, b) => rank(b.source) - rank(a.source) || a.source.name.localeCompare(b.source.name));
    const values = new Set(bucket.map((item) => item.metric!.normalized));
    const files = new Set(bucket.map((item) => item.source.id));
    if (values.size > 1 && files.size > 1) {
      const seen = new Set<string>();
      const options: FactOption[] = [];
      for (const item of bucket) {
        const key = item.metric!.normalized + "|" + item.source.id;
        if (seen.has(key)) continue;
        seen.add(key);
        options.push({
          id: "option-" + idFor(key, item.value), label: item.value, value: item.value, source: item.source.name,
          recommended: item.metric!.normalized === bucket[0].metric!.normalized && options.length === 0,
        });
      }
      const item = conflict(label + "冲突", options, bucket[0].quote);
      items.set(item.id, item);
    } else {
      const seen = new Set<string>();
      for (const candidate of bucket) {
        const value = candidate.metric!.normalized;
        if (seen.has(value)) continue;
        seen.add(value);
        const item = asFact(candidate);
        items.set(item.id, item);
      }
    }
  }

  // Separate conflicts & claims (always preserved 100%) from spec facts (deduplicated + relevance-ranked + capped)
  const all = [...items.values()];
  const conflicts = all.filter((f) => f.kind === "conflict");
  const unverified = all.filter((f) => f.kind === "unverified_claim");
  const rawSpecs = all.filter((f) => !f.kind || f.kind === "fact");

  // Deduplicate semantically identical specs (same normalized label+value or duplicate boilerplate labels in long PDFs)
  const dedupedSpecs: FactItem[] = [];
  const seenValue = new Set<string>();
  const labelCounts = new Map<string, number>();
  const hasLongPdf = sources.some((s) => s.type.toUpperCase() === "PDF" && (s.content?.length ?? 0) > 2500);

  const rankedSpecs = hasLongPdf
    ? [...rawSpecs].sort((a, b) => scoreSpec(b, sourceByName.get(b.source)) - scoreSpec(a, sourceByName.get(a.source)))
    : rawSpecs;

  const canonicalLabel = (raw: string) => {
    const low = raw.toLowerCase().trim();
    if (/^(?:trade\/)?device\s*name$/.test(low)) return "device name";
    if (/^(?:regulatory|device)\s*class$/.test(low)) return "regulatory class";
    return low;
  };

  for (const spec of rankedSpecs) {
    const normVal = spec.value.toLowerCase().replace(/[\s，,。；;：:]/g, "");
    const normLabel = canonicalLabel(spec.label);
    if (seenValue.has(normVal)) continue;
    const maxPerLabel = hasLongPdf ? (normLabel === "device name" || normLabel === "regulatory class" ? 1 : 2) : 99;
    const curCount = labelCounts.get(normLabel) ?? 0;
    if (curCount >= maxPerLabel) continue;
    seenValue.add(normVal);
    labelCounts.set(normLabel, curCount + 1);
    dedupedSpecs.push(spec);
    if (hasLongPdf && dedupedSpecs.length >= MAX_AUTO_SPECS) break;
  }

  return [...conflicts, ...dedupedSpecs, ...unverified];
}

export function isSpecification(fact: FactItem): boolean {
  return !fact.kind || fact.kind === "fact";
}

export function isFactPending(fact: FactItem): boolean {
  if (fact.kind === "conflict") return !fact.selectedOption;
  return isSpecification(fact) && fact.status === "pending";
}
