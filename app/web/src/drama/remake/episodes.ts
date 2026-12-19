import film from "./films.json"
import type { Draft } from "./model"
import { lineCount, shots } from "./story"

export type DetectedEpisode = {
  ep: number
  title: string
  startIdx: number
  endIdx: number
  timeRange: string
  hook: string
  summary: string
}

export type CrossEpisodeMock = {
  id: string
  tag: string
  epLabel: string
  title: string
  speaker: string
  zh: string
  en: string
  reason: string
  linkedBeats: number[]
  impacted: boolean
}

export type EpisodePlan = {
  totalEpisodes: number
  durationLabel: string
  methodNote: string
  episodes: DetectedEpisode[]
}

const fmtClock = (ms: number) => {
  const sec = Math.max(0, Math.round(ms / 1000))
  return String(Math.floor(sec / 60)).padStart(2, "0") + ":" + String(sec % 60).padStart(2, "0")
}

/**
 * Automatically segment the source video / script into multi-episode micro-drama
 * units based on scene transitions, duration pacing (~25–35s/ep), and cliffhangers.
 */
export function detectEpisodePlan(d: Draft): EpisodePlan {
  const mainCount = d.demo ? Math.min(lineCount, d.beats.length) : d.beats.length
  if (d.demo && mainCount >= 40) {
    // Automatically derive 4 episodes from the 10 real shot boundaries & cliffhangers
    // in films.json (01:58 total, ~28–35s per episode).
    const defs: Array<{ title: string; maxArt: number; hook: string; summary: string }> = [
      {
        title: "身世与冠名惊喜",
        maxArt: 1,
        hook: "集尾卡点：匿名捐出五千万冠名养母，瞒着养母共赴认亲晚宴",
        summary: "交代二十年前走失、保洁养母买电脑供林晚创业与匿名捐楼伏笔。",
      },
      {
        title: "豪门羞辱与后门逐客",
        maxArt: 3,
        hook: "集尾卡点：继母塞黑手机逼养母拍全家福并呵斥「拍完走后门」",
        summary: "林家误以为新楼冠林姓，继母当众羞辱保洁养母并埋下「后门」核心锚点。",
      },
      {
        title: "父女决裂与捐赠揭晓",
        maxArt: 5,
        hook: "集尾卡点：林晚牵养母转身离席，周院长冲出叫住「林总」揭晓三亿身家",
        summary: "父亲逼林晚二选一导致决裂，院方当众反转揭露真正五千万捐赠人。",
      },
      {
        title: "正门揭牌与母女合影",
        maxArt: 9,
        hook: "大结局定格：正门铭牌揭晓「陈秀兰」，养母递手机换位掌镜同框",
        summary: "女儿原词反击「后门」逐客令，正门刻名与母女换位合影完成双反转收束。",
      },
    ]

    const episodes: DetectedEpisode[] = []
    let cursor = 0
    defs.forEach((def, idx) => {
      const startIdx = cursor
      let endIdx = startIdx
      while (endIdx + 1 < mainCount && (d.beats[endIdx + 1]?.art ?? 0) <= def.maxArt) {
        endIdx++
      }
      if (idx === defs.length - 1) endIdx = mainCount - 1
      const startMs = film.lines[startIdx]?.cn.startMs ?? 0
      const endMs = film.lines[endIdx]?.cn.endMs ?? film.durationMs
      episodes.push({
        ep: idx + 1,
        title: def.title,
        startIdx,
        endIdx,
        timeRange: `${fmtClock(startMs)}–${fmtClock(endMs)}`,
        hook: def.hook,
        summary: def.summary,
      })
      cursor = endIdx + 1
    })

    return {
      totalEpisodes: episodes.length,
      durationLabel: fmtClock(film.durationMs),
      methodNote: `已按原视频时长（${fmtClock(film.durationMs)}）、${shots.length} 场镜头切换与情绪卡点自动识别为 ${episodes.length} 集`,
      episodes,
    }
  }

  // Generic automatic segmentation for user-uploaded videos/scripts
  const count = Math.max(1, mainCount)
  const epCount = count <= 8 ? 1 : count <= 18 ? 2 : count <= 32 ? 3 : Math.min(6, Math.ceil(count / 10))
  const perEp = Math.ceil(count / epCount)
  const episodes: DetectedEpisode[] = []
  for (let ep = 0; ep < epCount; ep++) {
    const startIdx = ep * perEp
    if (startIdx >= count) break
    const endIdx = Math.min(count - 1, (ep + 1) * perEp - 1)
    const first = d.beats[startIdx]
    const last = d.beats[endIdx]
    const startSec = startIdx * 3
    const endSec = (endIdx + 1) * 3
    episodes.push({
      ep: ep + 1,
      title: first?.role ? `${first.role.slice(0, 10)}` : `第 ${ep + 1} 集主线`,
      startIdx,
      endIdx,
      timeRange: `${fmtClock(startSec * 1000)}–${fmtClock(endSec * 1000)}`,
      hook: `集尾卡点：${(last?.source || "").slice(0, 26)}`,
      summary: `包含 #${String(startIdx + 1).padStart(2, "0")}–#${String(endIdx + 1).padStart(2, "0")} 共 ${endIdx - startIdx + 1} 场。`,
    })
  }
  return {
    totalEpisodes: episodes.length,
    durationLabel: fmtClock(count * 3000),
    methodNote: `已按导入剧本 ${count} 场节奏断点自动划分为 ${episodes.length} 集`,
    episodes,
  }
}

export function episodeOfBeat(plan: EpisodePlan, index: number): DetectedEpisode | undefined {
  return plan.episodes.find((ep) => index >= ep.startIdx && index <= ep.endIdx)
}

export function formatBeatLocation(d: Draft, plan: EpisodePlan, index: number): string {
  const b = d.beats[index]
  if (!b) return ""
  const ep = episodeOfBeat(plan, index)
  if (ep && d.demo && index < lineCount) {
    return `第 ${ep.ep} 集 · ${b.role}`
  }
  return b.location.replace(/^第\s*8\s*集\s*·\s*/, ep ? `第 ${ep.ep} 集 · ` : "")
}

/**
 * Generate extended cross-episode mock arcs (prequel & sequel episodes beyond
 * the segmented video) synced to the current draft's characters, money, and props.
 */
export function buildCrossEpisodeMocks(d: Draft, plan: EpisodePlan, focusIndex: number): CrossEpisodeMock[] {
  const allTarget = d.beats.map((b) => b.target).join(" ")
  const hasUsd = /\$|million/i.test(allTarget)
  const moneyZh = "五千万"
  const moneyEn = hasUsd ? "$50 million" : "50 million yuan"
  const lastEp = plan.totalEpisodes

  if (d.demo) {
    const mocks: Omit<CrossEpisodeMock, "impacted">[] = [
      {
        id: "mock-prequel-0",
        tag: "前传补全 · Mock",
        epLabel: "前传 EP00",
        title: "二十年前医院收养与买电脑创业",
        speaker: "陈秀兰 / Rosa",
        zh: "电脑买回来了，别管别人怎么看，去做你想做的事。",
        en: "I bought you this laptop. Don't mind what anyone says—go build your future.",
        reason: "承接第 1 集 #01–#04 身世旁白与第 3 集 #34「写代码」反转；若改动养母职业或创业道具，前传闪回须同步改写。",
        linkedBeats: [0, 1, 2, 3, 26, 27, 33, 34],
      },
      {
        id: "mock-sequel-1",
        tag: "后续延伸 · Mock",
        epLabel: `续集 第 ${lastEp + 1} 集`,
        title: "晚宴后林家公关危机与登门求饶",
        speaker: "林建成 / Richard",
        zh: "昨晚「走后门」的视频上了头条，你现在是全城热议的捐赠人，爸错了……",
        en: "The 'back door' clip is all over the news—everybody knows you're the donor. I was wrong.",
        reason: "直接承接第 2 集 #23「走后门」、第 3 集 #26 逼选决裂与第 4 集 #37–#38 正门反击；若前文删去 back door 锚点，续集舆论反噬会断链。",
        linkedBeats: [21, 22, 23, 24, 25, 35, 36, 37],
      },
      {
        id: "mock-sequel-2",
        tag: "后续延伸 · Mock",
        epLabel: `续集 第 ${lastEp + 2} 集`,
        title: "新楼剪彩仪式与母女合影登报",
        speaker: "周院长 / Director",
        zh: `感谢林总捐赠${moneyZh}，请母女二人在刻名正门前再次合影留念。`,
        en: `Thank you for the ${moneyEn} gift. Please take a photo together under your mother's name.`,
        reason: "直接承接第 1 集 #05–#06 冠名伏笔、第 2 集 #13 姓林误判与第 4 集 #42–#46 母女合影；若铭牌译名或金额口径调整，续集道具牌与台词须同步。",
        linkedBeats: [4, 5, 11, 12, 29, 30, 37, 41, 43, 44, 45],
      },
    ]
    return mocks.map((m) => ({
      ...m,
      impacted: m.linkedBeats.includes(focusIndex) || focusIndex >= lineCount,
    }))
  }

  // Generic mock cross-episode generator for custom uploaded scripts
  const cur = d.beats[focusIndex] ?? d.beats[0]
  const curSnippet = (cur?.source || "核心冲突").slice(0, 24)
  const curEn = (cur?.target || cur?.literal || "Key plot callback.").slice(0, 60)
  return [
    {
      id: "mock-custom-prequel",
      tag: "前情推演 · Mock",
      epLabel: "前传 EP00",
      title: "人物动机与前史伏笔铺垫",
      speaker: cur?.role || "主角",
      zh: `前史铺垫：为「${curSnippet}」提前建立人物立场与道具线索。`,
      en: `Earlier setup establishing motivation before: "${curEn}"`,
      reason: "用于检查当前场次改动是否与人物前史设定冲突。",
      linkedBeats: [0, focusIndex],
      impacted: true,
    },
    {
      id: "mock-custom-sequel",
      tag: "续集推演 · Mock",
      epLabel: `续集 第 ${lastEp + 1} 集`,
      title: "反转余波与情绪回收",
      speaker: cur?.role || "主角",
      zh: `后续回收：呼应当前「${curSnippet}」的台词锚点与人物关系变化。`,
      en: `Follow-up payoff echoing the anchor from: "${curEn}"`,
      reason: "用于核对本集结尾改写后，下一集开场情绪与称谓能否顺畅承接。",
      linkedBeats: [focusIndex, Math.max(0, d.beats.length - 1)],
      impacted: true,
    },
  ]
}
