import type { UploadedFilePayload } from "../engine/parser";
import type { LangKey, MarketKey, PlatformKey } from "../mock/store";

import srtUsHeir from "./samples/01_us_en_tiktok_heir_revenge_2m30s.srt?raw";
import srtJpOffice from "./samples/02_jp_ja_youtube_office_comeback_2m20s.srt?raw";
import srtGccGala from "./samples/03_gcc_ar_meta_gala_mystery_2m15s.srt?raw";
import srtEuXianxia from "./samples/04_eu_es_bilibili_xianxia_conflict_2m10s.srt?raw";
import srtLaidOff1 from "./samples/yt_ai_drama_laid_off_girl_ep01.srt?raw";
import srtLaidOff2 from "./samples/yt_ai_drama_laid_off_girl_ep02.srt?raw";
import srtLaidOff3 from "./samples/yt_ai_drama_laid_off_girl_ep03.srt?raw";
import srtHfEp19 from "./samples/hf_microdrama_15725_ep19.srt?raw";
import srtHfEp30 from "./samples/hf_microdrama_15725_ep30.srt?raw";

export interface DramaSamplePreset {
  id: string;
  title: string;
  projectName: string;
  badge: string;
  highlight: string;
  market: MarketKey;
  targetLang: LangKey;
  platform: PlatformKey;
  tone: string;
  files: UploadedFilePayload[];
}

function makeSrtPayload(name: string, content: string): UploadedFilePayload {
  const bytes = new TextEncoder().encode(content).length;
  const size = bytes >= 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${bytes} B`;
  return { name, size, type: "SRT", content };
}

export const DRAMA_SAMPLE_PRESETS: DramaSamplePreset[] = [
  {
    id: "us-tiktok-heir",
    title: "《豪门千金复仇》2分30秒",
    projectName: "《豪门千金复仇》US·TikTok",
    badge: "北美 US · 英语 · TikTok",
    highlight: "34 句 · 0 冲突干净轴 · 8 条成语黑话 + TikTok 防限流 + DEI 红线",
    market: "US",
    targetLang: "en",
    platform: "tiktok",
    tone: "强冲突快节奏",
    files: [makeSrtPayload("01_us_en_tiktok_heir_revenge_2m30s.srt", srtUsHeir)],
  },
  {
    id: "jp-youtube-office",
    title: "《东京职场反杀》2分20秒",
    projectName: "《东京职场反杀》JP·YouTube",
    badge: "日本 JP · 日语 · YouTube",
    highlight: "31 句 · 纯日语链路 · 景品表示法/数字4禁忌 + YouTube 防黄标",
    market: "JP",
    targetLang: "ja",
    platform: "youtube",
    tone: "克制专业",
    files: [makeSrtPayload("02_jp_ja_youtube_office_comeback_2m20s.srt", srtJpOffice)],
  },
  {
    id: "gcc-meta-gala",
    title: "《海湾晚宴谜局》2分15秒",
    projectName: "《海湾晚宴谜局》GCC·Meta",
    badge: "中东 GCC · 阿语 · Meta",
    highlight: "29 句 · 宗教礼节红线（香槟/露肩）+ RTL 阿语排版 + Meta 审核",
    market: "GCC",
    targetLang: "ar",
    platform: "meta",
    tone: "自然生活化",
    files: [makeSrtPayload("03_gcc_ar_meta_gala_mystery_2m15s.srt", srtGccGala)],
  },
  {
    id: "eu-bili-xianxia",
    title: "《仙侠宗门大比》2分10秒",
    projectName: "《仙侠宗门大比》EU·B站",
    badge: "欧盟 EU · 西语 · B站",
    highlight: "30 句 · 内置时间轴重叠 + 短轴（演示方案 A/B 动画对比）+ 仙侠黑话",
    market: "EU",
    targetLang: "es",
    platform: "bilibili",
    tone: "高转化口播",
    files: [makeSrtPayload("04_eu_es_bilibili_xianxia_conflict_2m10s.srt", srtEuXianxia)],
  },
  {
    id: "real-laid-off-3ep",
    title: "《被裁掉的女孩》3 集连播包",
    projectName: "《被裁掉的女孩》EP01–03 真实短剧",
    badge: "3 份真实 SRT · 多集归零演示",
    highlight: "一次载入 3 集真实 AI 短剧 · 实测多集时间码归零冲突动画 + 跨集事实提取",
    market: "US",
    targetLang: "en",
    platform: "tiktok",
    tone: "自然生活化",
    files: [
      makeSrtPayload("yt_ai_drama_laid_off_girl_ep01.srt", srtLaidOff1),
      makeSrtPayload("yt_ai_drama_laid_off_girl_ep02.srt", srtLaidOff2),
      makeSrtPayload("yt_ai_drama_laid_off_girl_ep03.srt", srtLaidOff3),
    ],
  },
  {
    id: "real-microdrama-2ep",
    title: "真实海外微短剧双集包",
    projectName: "海外微短剧 EP19 & EP30",
    badge: "2 份真实 SRT · 开源微短剧",
    highlight: "真实微短剧双集时间轴 · 体验人物称谓锁定与多集批量精译",
    market: "US",
    targetLang: "en",
    platform: "tiktok",
    tone: "自然生活化",
    files: [
      makeSrtPayload("hf_microdrama_15725_ep19.srt", srtHfEp19),
      makeSrtPayload("hf_microdrama_15725_ep30.srt", srtHfEp30),
    ],
  },
];

export function getDramaSamplePreset(id: string): DramaSamplePreset | undefined {
  return DRAMA_SAMPLE_PRESETS.find((item) => item.id === id);
}
