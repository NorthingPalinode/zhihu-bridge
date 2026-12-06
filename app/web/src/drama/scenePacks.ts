import type { DramaScene, ProjectData } from "../mock/store";

export type DramaScenePackId =
  | "heir-ep01"
  | "jp-office"
  | "gcc-gala"
  | "eu-xianxia"
  | "real-laid-off"
  | "real-microdrama";

interface SceneTemplate {
  id: string;
  file: string;
  label: string;
}

const SCENE_TEMPLATES: Record<DramaScenePackId, { dir: string; cover: string; scenes: SceneTemplate[] }> = {
  "heir-ep01": {
    dir: "/assets/drama/heir-ep01",
    cover: "/assets/drama/heir-ep01/cover.webp",
    scenes: [
      { id: "sc1", file: "scene-01.webp", label: "豪宅门前 · 归来" },
      { id: "sc2", file: "scene-02.webp", label: "前厅 · 继母刁难" },
      { id: "sc3", file: "scene-03.webp", label: "玄关 · 争锋相对" },
      { id: "sc4", file: "scene-04.webp", label: "宴厅 · 亮出信托函" },
      { id: "sc5", file: "scene-05.webp", label: "宴厅 · 全场震惊" },
      { id: "sc6", file: "scene-06.webp", label: "席间 · 顾沉登场" },
      { id: "sc7", file: "scene-07.webp", label: "主桌 · 揭露彩礼骗局" },
      { id: "sc8", file: "scene-08.webp", label: "大厅 · 股权交割" },
      { id: "sc9", file: "scene-09.webp", label: "庄园露台 · 悬念收尾" },
    ],
  },
  "jp-office": {
    dir: "/assets/drama/jp-office",
    cover: "/assets/drama/jp-office/cover.webp",
    scenes: [
      { id: "jp1", file: "scene-01.webp", label: "东京会议室 · 裁员风波" },
      { id: "jp2", file: "scene-02.webp", label: "高层复核会 · 正面交锋" },
      { id: "jp3", file: "scene-03.webp", label: "高空走廊 · 冷静交接" },
      { id: "jp4", file: "scene-04.webp", label: "东京签约 · 逆袭破局" },
    ],
  },
  "gcc-gala": {
    dir: "/assets/drama/gcc-gala",
    cover: "/assets/drama/gcc-gala/cover.webp",
    scenes: [
      { id: "gcc1", file: "scene-01.webp", label: "迪拜晚宴 · 优雅登场" },
      { id: "gcc2", file: "scene-02.webp", label: "文物展厅 · 细鉴古卷" },
      { id: "gcc3", file: "scene-03.webp", label: "金殿对质 · 揭穿赝品" },
      { id: "gcc4", file: "scene-04.webp", label: "主展厅致敬 · 荣誉顾问" },
    ],
  },
  "eu-xianxia": {
    dir: "/assets/drama/eu-xianxia",
    cover: "/assets/drama/eu-xianxia/cover.webp",
    scenes: [
      { id: "xx1", file: "scene-01.webp", label: "青云山门 · 三年归来" },
      { id: "xx2", file: "scene-02.webp", label: "松崖对峙 · 锋芒初露" },
      { id: "xx3", file: "scene-03.webp", label: "宗门擂台 · 剑气争锋" },
      { id: "xx4", file: "scene-04.webp", label: "秘境破晓 · 内门首席" },
    ],
  },
  "real-laid-off": {
    dir: "/assets/drama/real-laid-off",
    cover: "/assets/drama/real-laid-off/cover.webp",
    scenes: [
      { id: "lo1", file: "scene-01.webp", label: "时尚棚拍 · 合照出圈" },
      { id: "lo2", file: "scene-02.webp", label: "雨夜阳台 · 舆论发酵" },
      { id: "lo3", file: "scene-03.webp", label: "都市派对 · 圈层破冰" },
      { id: "lo4", file: "scene-04.webp", label: "清晨工作室 · 独立重启" },
    ],
  },
  "real-microdrama": {
    dir: "/assets/drama/real-microdrama",
    cover: "/assets/drama/real-microdrama/cover.webp",
    scenes: [
      { id: "md1", file: "scene-01.webp", label: "豪门宴厅 · 暗流涌动" },
      { id: "md2", file: "scene-02.webp", label: "古籍书房 · 学者鉴真" },
      { id: "md3", file: "scene-03.webp", label: "雨夜庭院 · 家族对质" },
      { id: "md4", file: "scene-04.webp", label: "城市露台 · 真相大白" },
    ],
  },
};

export function detectBuiltInDramaPackId(input: {
  name?: string;
  sourceNames?: string[];
  rawText?: string;
}): DramaScenePackId | null {
  const joined = [
    input.name ?? "",
    ...(input.sourceNames ?? []),
    (input.rawText ?? "").slice(0, 1200),
  ].join(" ");

  if (/02_jp_ja_youtube|东京职场|林溪|佐藤社长|人员优化|副总.*实习生/i.test(joined)) return "jp-office";
  if (/03_gcc_ar_meta|drama_gcc_banquet|海湾晚宴|迪拜.*晚宴|沈知意|哈立德王子|古卷/i.test(joined)) return "gcc-gala";
  if (/04_eu_es_bilibili|drama_xianxia|仙侠|青云宗|陆沉|金丹|杂役峰|灵石/i.test(joined)) return "eu-xianxia";
  if (/yt_ai_drama_laid_off|被裁掉的女孩|可丽|桃子|Ken哥|大合照评论/i.test(joined)) return "real-laid-off";
  if (/hf_microdrama_15725|江风|丁轩|大梁古国.*文史研究院|微短剧实测|海外微短剧/i.test(joined)) return "real-microdrama";
  if (/01_us_en_tiktok|drama_us_heir|豪门真千金|豪门千金复仇|林晚|顾沉|三年之期/i.test(joined)) return "heir-ep01";
  return null;
}

export function detectDramaScenePackId(input: {
  name?: string;
  market?: string;
  sourceNames?: string[];
  rawText?: string;
}): DramaScenePackId {
  const exact = detectBuiltInDramaPackId(input);
  if (exact) return exact;

  if (input.market === "JP") return "jp-office";
  if (input.market === "GCC") return "gcc-gala";
  if (input.market === "EU") return "eu-xianxia";
  return "heir-ep01";
}

export function buildDramaScenesForPack(packId: DramaScenePackId, totalSec = 135): DramaScene[] {
  const pack = SCENE_TEMPLATES[packId] ?? SCENE_TEMPLATES["heir-ep01"];
  const dur = Math.max(12, totalSec);
  const count = pack.scenes.length;
  const slice = dur / count;
  return pack.scenes.map((sc, idx) => ({
    id: sc.id,
    src: `${pack.dir}/${sc.file}`,
    startSec: +(idx * slice).toFixed(2),
    endSec: +(idx === count - 1 ? dur + 2 : (idx + 1) * slice).toFixed(2),
    label: sc.label,
  }));
}

export function getDramaPackCover(packId: DramaScenePackId): string {
  return (SCENE_TEMPLATES[packId] ?? SCENE_TEMPLATES["heir-ep01"]).cover;
}

export function resolveDramaScenesForProject(p: ProjectData, totalSec: number): DramaScene[] {
  if (p.dramaScenes && p.dramaScenes.length > 0) return p.dramaScenes;
  const packId = detectDramaScenePackId({
    name: p.name,
    market: p.market,
    sourceNames: p.sources.map((s) => s.name),
    rawText: (p.dramaCues ?? []).slice(0, 12).map((c) => `${c.speaker} ${c.zh}`).join(" "),
  });
  return buildDramaScenesForPack(packId, totalSec);
}
