"""AI 商业海报：预设风格模板 + Seedream 生成（含模型直接绘制的英文文案）。

模板参考旗舰数码品牌（如大疆官网主视觉）的做法：暗场聚光、运动实拍、透视结构、微距质感等。
提示词只使用前端传来的、已经过 01–03 步核验的文案；模型被要求逐字绘制、不得添加其他文字。
"""
from __future__ import annotations

import asyncio
import base64
import binascii
import hashlib
import re
import time
from pathlib import Path
from typing import Any, Literal

from fastapi import FastAPI, HTTPException
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from ..adapters.siliconflow import SiliconFlowError
from ..adapters.volcengine import ArkError

Subject = Literal["camera", "audio", "ring", "watch", "generic"]

# 每个模板：中文名、一句话说明、按品类的场景、光影与排版。
TEMPLATES: dict[str, dict] = {
    "spotlight": {
        "label": "暗场聚光",
        "hint": "黑色影棚 + 顶部光柱，产品悬浮于暗色岩石之上",
        "scene": {
            "camera": "the camera floating at a dynamic three-quarter angle above jagged dark volcanic rocks, lens facing the viewer",
            "audio": "the earbuds floating in mid-air at a dynamic angle above a dark basalt pedestal, one slightly in front of the other",
            "ring": "the smart ring standing upright on a polished dark stone pedestal, inner sensors catching a glint of light",
            "watch": "the watch floating at a three-quarter angle above dark volcanic rocks",
            "generic": "the product floating at a dynamic three-quarter angle above dark volcanic rocks",
        },
        "light": "pitch-black studio, a single dramatic volumetric spotlight beam from the top, fine dust particles in the beam, crisp rim light on the product edges, deep shadows, subtle reflections",
        "layout": "Top center: the product name {name} as a large, thin, widely tracked uppercase sans-serif title like a flagship launch. Directly below it: the headline {headline} in a smaller medium weight. Bottom area: a clean horizontal row of spec callouts, each a large light-weight numeral or keyword with a small caption beneath: {badges}. {cta_line}",
        "palette": "monochrome black and silver with one cool white highlight",
    },
    "action": {
        "label": "极限运动",
        "hint": "运动实拍场景，阳光与动感，产品在使用中",
        "scene": {
            "camera": "the camera mounted on the helmet of a snowboarder carving through deep powder at golden hour, snow spray frozen in motion, the camera large and sharp in the foreground",
            "audio": "a runner wearing the earbuds sprinting along a coastal cliff road at sunrise, tight close-up on the ear with the earbud sharp and large in the frame",
            "ring": "a rock climber's hand wearing the ring gripping a sunlit granite hold, chalk dust in the air, the ring sharp and prominent",
            "watch": "a trail runner's wrist wearing the watch on a mountain ridge at sunrise, the watch sharp in the foreground",
            "generic": "the product in use during an outdoor adventure at golden hour, sharp in the foreground with a motion-blurred background",
        },
        "light": "natural golden-hour sunlight, lens flare, high dynamic range, motion energy, shallow depth of field",
        "layout": "Top left: the product name {name} in a bold uppercase sans-serif. Lower left over a darker part of the image: the headline {headline} in a big bold condensed sans-serif, two lines at most. Bottom: a compact row of spec callouts: {badges}. {cta_line}",
        "palette": "vivid natural colors with warm sunlight and deep blue shadows",
    },
    "tech": {
        "label": "科技透视",
        "hint": "半透明透视，内部结构发出蓝光，配引线标注",
        "scene": {
            "camera": "the camera rendered partly transparent like an X-ray, revealing glowing blue internal chips, sensor and battery, floating at a three-quarter angle",
            "audio": "the earbuds rendered partly transparent, revealing glowing blue internal drivers, battery and circuit boards",
            "ring": "the smart ring rendered partly transparent, revealing glowing blue internal sensors, battery and circuit layers",
            "watch": "the watch rendered partly transparent, revealing glowing blue internal sensors and circuits",
            "generic": "the product rendered partly transparent, revealing glowing blue internal components",
        },
        "light": "deep black-navy background, cool cyan and electric blue glow, faint holographic grid, thin precise HUD lines",
        "layout": "Top left: the product name {name} in a thin uppercase sans-serif, with the headline {headline} below in medium weight. Around the product: thin white leader lines pointing at parts, each ending in a small label: {badges}. {cta_line}",
        "palette": "black, navy and cyan with white typography",
    },
    "macro": {
        "label": "微距质感",
        "hint": "极近距离特写，展示材质与做工",
        "scene": {
            "camera": "an extreme macro close-up of the camera lens and textured body edge filling most of the frame, tiny water droplets on the surface",
            "audio": "an extreme macro close-up of one earbud's surface and speaker grille filling most of the frame",
            "ring": "an extreme macro close-up of the ring's metal edge and inner sensor window filling most of the frame",
            "watch": "an extreme macro close-up of the watch crown and bezel",
            "generic": "an extreme macro close-up of the product's signature detail filling most of the frame",
        },
        "light": "dark background, sculpted rim lighting, very shallow depth of field, rich material texture, premium finish",
        "layout": "Left third: the headline {headline} in a huge bold sans-serif, stacked over two or three lines. Top left above it: the product name {name} small and uppercase. Bottom left: spec callouts stacked vertically: {badges}. {cta_line}",
        "palette": "graphite black with metallic highlights and one accent color taken from the product",
    },
    "studio-white": {
        "label": "极简白",
        "hint": "纯白无缝影棚，柔光与轻阴影，克制留白",
        "scene": {
            "camera": "the camera standing on a seamless white surface at a three-quarter angle",
            "audio": "the earbuds resting on a seamless white surface next to their open charging case",
            "ring": "the smart ring standing upright on a seamless white surface",
            "watch": "the watch lying on a seamless white surface",
            "generic": "the product on a seamless white surface at a three-quarter angle",
        },
        "light": "bright seamless white studio, large soft diffused light, gentle contact shadow, clean and calm",
        "layout": "Top center: the product name {name} in a thin black uppercase sans-serif, and the headline {headline} below in dark gray. Bottom: a row of spec callouts in dark gray with large light numerals: {badges}. {cta_line} Generous white space.",
        "palette": "white, light gray and black typography",
    },
    "aurora": {
        "label": "星云极光",
        "hint": "深空海军蓝 + 极光 + 地平线弧光",
        "scene": {
            "camera": "the camera floating above the glowing curved horizon of a planet",
            "audio": "the earbuds floating above the glowing curved horizon of a planet",
            "ring": "the smart ring floating above the glowing curved horizon of a planet",
            "watch": "the watch floating above the glowing curved horizon of a planet",
            "generic": "the product floating above the glowing curved horizon of a planet",
        },
        "light": "deep space navy, soft cyan and violet aurora glow, faint stars, a luminous thin horizon arc, gentle glow on the product",
        "layout": "Top center: the product name {name} in a wide-tracked uppercase sans-serif, the headline {headline} below. Bottom: translucent frosted-glass spec cards in a row, each with a glowing numeral or keyword and a small caption: {badges}. {cta_line}",
        "palette": "navy, cyan and violet with white typography",
    },
}

RATIO_SIZES = {"portrait": "2048x2560", "square": "2048x2048", "landscape": "2560x1440", "story": "1440x2560"}
RATIO_WORDS = {"portrait": "vertical 4:5", "square": "square 1:1", "landscape": "horizontal 16:9", "story": "vertical 9:16"}
DATA_URL_RE = re.compile(r"^data:image/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$", re.IGNORECASE)
SAFE_ID_RE = re.compile(r"^[A-Za-z0-9._-]{1,80}$")
MAX_REFERENCE_BYTES = 10 * 1024 * 1024


class AiPosterBody(BaseModel):
    projectId: str = Field(min_length=1, max_length=80)
    template: str = Field(min_length=1, max_length=40)
    ratio: Literal["portrait", "square", "landscape", "story"] = "portrait"
    subject: Subject = "generic"
    productName: str = Field(min_length=1, max_length=120)
    headline: str = Field(default="", max_length=160)
    badges: list[str] = Field(default_factory=list, max_length=3)
    cta: str = Field(default="", max_length=60)
    disclaimer: str = Field(default="", max_length=600)
    notes: str = Field(default="", max_length=300)
    referenceImages: list[str] = Field(default_factory=list, max_length=3)
    regenerate: bool = False


class DramaSceneCue(BaseModel):
    index: int = Field(ge=1, le=9999)
    speaker: str = Field(default="", max_length=60)
    zh: str = Field(default="", max_length=400)


class DramaScenePreviewsBody(BaseModel):
    projectId: str = Field(min_length=1, max_length=80)
    title: str = Field(min_length=1, max_length=160)
    market: str = Field(default="US", max_length=16)
    targetLang: str = Field(default="en", max_length=16)
    cues: list[DramaSceneCue] = Field(default_factory=list, max_length=40)
    count: int = Field(default=4, ge=1, le=4)
    regenerate: bool = False


_DRAMA_PACKS = (
    "heir-ep01",
    "jp-office",
    "gcc-gala",
    "eu-xianxia",
    "real-laid-off",
    "real-microdrama",
)

_DRAMA_PACK_DEFAULT_LABELS: dict[str, list[str]] = {
    "heir-ep01": ["豪宅门前 · 归来", "宴厅交锋 · 立威", "核心反转 · 亮牌", "高潮收尾 · 悬念"],
    "jp-office": ["会议室 · 暗流", "高层复核 · 对峙", "走廊交锋 · 破局", "尘埃落定 · 反转"],
    "gcc-gala": ["晚宴登场 · 初遇", "展厅鉴真 · 试探", "金殿对质 · 揭穿", "全场致敬 · 收官"],
    "eu-xianxia": ["山门归来 · 初现", "崖畔对峙 · 锋芒", "宗门比试 · 破阵", "秘境破晓 · 登顶"],
    "real-laid-off": ["都市起势 · 冲突", "深夜独白 · 发酵", "正面交锋 · 破冰", "晨光重启 · 逆袭"],
    "real-microdrama": ["宴厅初局 · 暗涌", "书房查证 · 线索", "雨夜对质 · 决裂", "露台定局 · 真相"],
}


def _detect_fallback_drama_pack(title: str, market: str, sample_text: str) -> str:
    joined = f"{title} {sample_text}"
    if any(k in joined for k in ("仙侠", "宗门", "炼丹", "灵石", "飞升", "剑气", "筑基", "金丹", "长老")):
        return "eu-xianxia"
    if any(k in joined for k in ("晚宴", "迪拜", "古卷", "鉴宝", "文物", "慈善", "拍卖", "王子", "博物馆")):
        return "gcc-gala"
    if any(k in joined for k in ("职场", "部长", "社长", "加班", "裁员", "会议室", "汇报", "院务", "科长", "东京", "审计")):
        return "jp-office"
    if any(k in joined for k in ("棚拍", "大合照", "直播", "闺蜜", "打工人", "出租屋", "创业", "网红")):
        return "real-laid-off"
    if any(k in joined for k in ("古籍", "书房", "遗产", "悬疑", "古国", "祠堂", "研究院", "家主")):
        return "real-microdrama"
    if market == "JP":
        return "jp-office"
    if market == "GCC":
        return "gcc-gala"
    if market == "EU":
        return "eu-xianxia"
    return "heir-ep01"


def _sample_drama_cues(cues: list[DramaSceneCue], limit: int = 16) -> list[DramaSceneCue]:
    if len(cues) <= limit:
        return cues
    step = max(1, len(cues) // limit)
    picked = [c for i, c in enumerate(cues) if i % step == 0 or i == 0 or i == len(cues) - 1]
    return picked[:limit]


def _fallback_drama_storyboard(title: str, market: str, cues: list[DramaSceneCue], count: int) -> dict[str, Any]:
    sample_text = " ".join(f"{c.speaker} {c.zh}" for c in cues[:12])
    pack_id = _detect_fallback_drama_pack(title, market, sample_text)
    labels = _DRAMA_PACK_DEFAULT_LABELS.get(pack_id, _DRAMA_PACK_DEFAULT_LABELS["heir-ep01"])
    act_moods = [
        "establishing medium shot introducing the main protagonist entering the tense setting",
        "dramatic over-the-shoulder confrontation between two rivals with sharp eye contact",
        "intense close-up revelation moment with key evidence or emotional turning point",
        "climactic wide-to-medium triumph shot with moody rim lighting and unresolved cliffhanger",
    ]
    beats = []
    for i in range(count):
        lbl = labels[i % len(labels)]
        mood = act_moods[i % len(act_moods)]
        beats.append({
            "label": lbl,
            "visualPrompt": (
                f"Cinematic vertical 9:16 live-action short-drama film still for '{_clean(title, 80)}', "
                f"Act {i + 1}: {mood}. Photorealistic 35mm anamorphic cinema photography, shallow depth of field, "
                "rich cinematic color grading, darker clean lower third suitable for subtitle overlay, "
                "no text, no subtitles, no watermark, no logos."
            ),
        })
    return {"packId": pack_id, "beats": beats}


async def _plan_drama_storyboard(deps: Any, body: DramaScenePreviewsBody) -> dict[str, Any]:
    sampled = _sample_drama_cues(body.cues, 16)
    fallback = _fallback_drama_storyboard(body.title, body.market, sampled, body.count)
    if not deps.siliconflow.enabled or not sampled:
        return fallback

    excerpt = "\n".join(f"#{c.index} [{c.speaker or '角色'}] {c.zh}" for c in sampled)
    sys_prompt = (
        "You are an expert vertical short-drama (9:16) storyboard director. "
        f"Analyze the Chinese drama script and plan EXACTLY {body.count} sequential cinematic keyframe scenes "
        "(Act 1 opening -> conflict -> climax -> hook ending) for a real-time bilingual subtitle preview theater.\n"
        "STRICT RULES:\n"
        "1. Pick the closest fallback packId from: heir-ep01 (wealthy family/mansion revenge), "
        "jp-office (modern office/corporate/hospital boardroom intrigue), gcc-gala (luxury gala/museum/antique appraisal), "
        "eu-xianxia (ancient Chinese wuxia/xianxia cultivation), real-laid-off (urban youth/startup/fashion lifestyle), "
        "real-microdrama (modern family mystery/study/courtyard confrontation).\n"
        "2. Keep the lead protagonist(s) appearance, hairstyle, age, and wardrobe consistent across ALL beats.\n"
        "3. Every visualPrompt must be concise vivid English (45-80 words), specifying 'vertical 9:16 live-action cinema still, "
        "photorealistic 35mm film photography, darker lower third for subtitle legibility, no text, no subtitles, no watermark'.\n"
        "4. Every label must be a punchy Chinese scene title (6-14 chars, e.g. '院务会 · 权力摊牌').\n"
        '5. Reply ONLY as valid JSON: {"packId":"...","beats":[{"label":"...","visualPrompt":"..."}]}'
    )
    user_prompt = (
        f"Drama Title: {body.title}\n"
        f"Target Market: {body.market} / Language: {body.targetLang}\n"
        f"Subtitle Excerpt:\n{excerpt}"
    )
    try:
        data, _ = await deps.siliconflow.chat_json(
            sys_prompt,
            user_prompt,
            max_tokens=900,
            temperature=0.25,
            cache_namespace=None if body.regenerate else "drama_storyboard",
        )
    except SiliconFlowError:
        return fallback

    pack_id = str(data.get("packId") or "").strip()
    if pack_id not in _DRAMA_PACKS:
        pack_id = fallback["packId"]

    raw_beats = data.get("beats") if isinstance(data.get("beats"), list) else []
    beats: list[dict[str, str]] = []
    for idx in range(body.count):
        fb = fallback["beats"][idx]
        item = raw_beats[idx] if idx < len(raw_beats) and isinstance(raw_beats[idx], dict) else {}
        label = str(item.get("label") or "").strip()[:18] or fb["label"]
        vp = _clean(str(item.get("visualPrompt") or ""), 480)
        if len(vp) < 24:
            vp = fb["visualPrompt"]
        else:
            if "no text" not in vp.lower():
                vp += ", darker lower third for subtitles, no text, no subtitles, no watermark"
        beats.append({"label": label, "visualPrompt": vp})
    return {"packId": pack_id, "beats": beats}


def _clean(text: str, limit: int) -> str:
    """Quoted text goes into the prompt verbatim; drop characters that would break the quoting."""
    return re.sub(r"\s+", " ", text.replace('"', "'").replace("“", "'").replace("”", "'")).strip()[:limit]


def requested_texts(body: AiPosterBody) -> list[str]:
    texts = [_clean(body.productName, 120), _clean(body.headline, 160)]
    for badge in [b for b in body.badges if b.strip()][:3]:
        texts += [part for part in _clean(badge, 80).split(" · ") if part]
    texts += [_clean(body.cta, 60), _clean(body.disclaimer, 600)]
    return [t for t in texts if t]


def _badge(text: str) -> str:
    """"20 m · Water-resistant" → a large value with a small caption; plain text stays one label."""
    value, sep, caption = _clean(text, 80).partition(" · ")
    if sep and value and caption:
        return f'large "{value}" with small caption "{caption}"'
    # A claim without a measured value stays a text label; otherwise the model invents a numeral to fill the slot.
    return f'the text label "{_clean(text, 80)}" (words only, no numeral above it)'


def build_prompt(body: AiPosterBody, has_reference: bool) -> str:
    tpl = TEMPLATES[body.template]
    q = lambda s: f'"{s}"'  # noqa: E731
    name = _clean(body.productName, 120)
    headline = _clean(body.headline, 160)
    badges = [_clean(b, 80) for b in body.badges if b.strip()][:3]
    cta = _clean(body.cta, 60)
    disclaimer = _clean(body.disclaimer, 600)
    layout = tpl["layout"].format(
        name=q(name),
        headline=q(headline) if headline else "(no headline)",
        badges="; ".join(_badge(b) for b in badges) if badges else "(omit the spec row)",
        cta_line=f"A small rounded button reading {q(cta)}." if cta else "",
    )
    product = (
        "Use the reference image as the exact product: keep its shape, proportions, colors, materials, buttons, screen and logo placement identical; do not redesign it or add other branding."
        if has_reference else f"The product is {name}; design it plausibly and without any brand logos."
    )
    parts = [
        f"High-end commercial advertising poster, {RATIO_WORDS[body.ratio]} format, for the {name}.",
        product,
        f"Scene: {tpl['scene'][body.subject]}.",
        f"Lighting and mood: {tpl['light']}.",
        f"Color palette: {tpl['palette']}.",
        f"Typography layout: {layout}",
        f"At the very bottom edge, tiny legal text: {q(disclaimer)}." if disclaimer else "",
        "Render every quoted text exactly as written, in English, crisp and correctly spelled, using a modern premium sans-serif typeface. Do not add any other words, numbers, separators, icons, trademark logos (such as Dolby, Bluetooth or USB marks), watermarks or QR codes.",
        "Every number, unit and specification on the poster must come from the quoted text; never invent, convert or add a spec value. If a spec slot has no number in its quoted text, show only its words.",
        "Photorealistic flagship tech brand key visual, cinematic composition, product in razor-sharp focus, professional color grading, ultra-detailed.",
        f"Additional direction: {_clean(body.notes, 300)}" if body.notes.strip() else "",
    ]
    return " ".join(p for p in parts if p)


def _decode_reference(url: str) -> bytes:
    match = DATA_URL_RE.match(url.strip())
    if not match:
        raise HTTPException(422, "参考图需为 PNG / JPEG / WebP 的 data URL")
    try:
        raw = base64.b64decode(match.group(2), validate=True)
    except (ValueError, binascii.Error) as exc:
        raise HTTPException(422, "参考图 Base64 数据无效") from exc
    if not raw or len(raw) > MAX_REFERENCE_BYTES:
        raise HTTPException(413, "单张参考图需不超过 10 MiB")
    return raw


def register_poster_ai_api(app: FastAPI) -> None:
    deps = app.state.deps

    @app.get("/api/product/ai-poster/templates")
    def list_poster_templates() -> dict:
        return {
            "ok": True,
            "runtimeMode": deps.get_runtime_mode(),
            "configured": deps.ark.enabled,
            "model": deps.ark.model,
            "templates": [{"id": key, "label": tpl["label"], "hint": tpl["hint"]} for key, tpl in TEMPLATES.items()],
        }

    @app.post("/api/product/ai-poster")
    async def generate_ai_poster(body: AiPosterBody):
        if not SAFE_ID_RE.match(body.projectId):
            raise HTTPException(422, "项目 ID 格式无效")
        if body.template not in TEMPLATES:
            raise HTTPException(422, "未知的海报模板")
        if deps.is_offline():
            msg = "当前处于离线模式，概念海报已切换本地高精引擎"
            return JSONResponse(
                status_code=200,
                content={
                    "ok": False,
                    "mode": "offline",
                    "kind": "offline",
                    "error": msg,
                    "detail": msg,
                },
            )
        refs = [url.strip() for url in body.referenceImages if url.strip()]
        ref_digest = hashlib.sha256(b"".join(_decode_reference(url) for url in refs)).hexdigest()
        prompt = build_prompt(body, bool(refs))
        size = RATIO_SIZES[body.ratio]
        sig = hashlib.sha256(f"{deps.ark.model}|{size}|{prompt}|{ref_digest}".encode("utf-8")).hexdigest()
        texts = requested_texts(body)

        if not body.regenerate:
            cached = deps.store.ai_cache_get("ai_poster", sig, ttl_s=86400 * 30)
            if cached and (deps.settings.assets_dir / cached.get("filename", "")).is_file():
                return {"ok": True, "mode": "cache", "assetUrl": f"/api/assets/{cached['filename']}", "template": body.template,
                        "ratio": body.ratio, "size": cached.get("size", ""), "model": cached.get("model", ""),
                        "prompt": prompt, "texts": texts}

        if not deps.ark.enabled:
            return JSONResponse(status_code=503, content={
                "ok": False, "kind": "disabled",
                "detail": "尚未配置火山引擎 API Key：把 ARK_API_KEY 写入 app/var/local.env 或环境变量后重启服务"})
        started = time.monotonic()
        try:
            raw, meta = await deps.ark.generate(prompt, images=refs or None, size=size, output_format="jpeg")
        except ArkError as exc:
            return JSONResponse(status_code=exc.status, content={"ok": False, "kind": exc.kind, "detail": exc.detail})

        assets_dir: Path = deps.settings.assets_dir
        assets_dir.mkdir(parents=True, exist_ok=True)
        filename = f"{body.projectId}-poster-{body.template}-{hashlib.sha256(raw).hexdigest()[:12]}.jpg"
        (assets_dir / filename).write_bytes(raw)
        deps.store.ai_cache_put("ai_poster", sig, {"filename": filename, "size": meta["size"], "model": meta["model"]})
        return {"ok": True, "mode": "live", "assetUrl": f"/api/assets/{filename}", "template": body.template,
                "ratio": body.ratio, "size": meta["size"], "model": meta["model"], "prompt": prompt, "texts": texts,
                "elapsedMs": round((time.monotonic() - started) * 1000)}

    @app.post("/api/drama/scene-previews")
    async def generate_drama_scene_previews(body: DramaScenePreviewsBody):
        if not SAFE_ID_RE.match(body.projectId):
            raise HTTPException(422, "项目 ID 格式无效")

        started = time.monotonic()
        sampled = _sample_drama_cues(body.cues, 16)
        if deps.is_offline():
            fallback = _fallback_drama_storyboard(body.title, body.market, sampled, body.count)
            pack_id = fallback["packId"]
            beats = fallback["beats"]
            scenes = [
                {
                    "id": f"ai-sc-{idx + 1}",
                    "src": f"/assets/drama/{pack_id}/scene-0{(idx % 4) + 1}.webp",
                    "label": beat["label"],
                    "prompt": beat["visualPrompt"],
                    "generated": False,
                }
                for idx, beat in enumerate(beats)
            ]
            return {
                "ok": True,
                "mode": "offline",
                "model": "local-storyboard",
                "packId": pack_id,
                "generatedCount": 0,
                "scenes": scenes,
                "elapsedMs": round((time.monotonic() - started) * 1000),
            }
        cue_sig_src = "|".join(f"{c.index}:{c.speaker}:{c.zh}" for c in sampled)
        use_ark = deps.ark.enabled
        sf_base = (deps.settings.siliconflow_base_url or "").lower()
        use_sf_img = (not use_ark) and deps.siliconflow.enabled and ("deepseek.com" not in sf_base)
        backend_tag = (
            f"ark:{deps.ark.model}"
            if use_ark
            else (f"sf:{deps.settings.siliconflow_image_model}" if use_sf_img else "matched")
        )
        sig = hashlib.sha256(
            f"{backend_tag}|{body.title}|{body.market}|{body.count}|{cue_sig_src}".encode("utf-8")
        ).hexdigest()

        assets_dir: Path = deps.settings.assets_dir
        if not body.regenerate:
            cached = deps.store.ai_cache_get("drama_scenes", sig, ttl_s=86400 * 30)
            if cached and isinstance(cached.get("scenes"), list) and cached["scenes"]:
                all_ready = True
                for sc in cached["scenes"]:
                    src = str(sc.get("src") or "")
                    if src.startswith("/api/assets/"):
                        if not (assets_dir / src.removeprefix("/api/assets/")).is_file():
                            all_ready = False
                            break
                if all_ready:
                    return {
                        "ok": True,
                        "mode": "cache",
                        "model": cached.get("model", ""),
                        "packId": cached.get("packId", "heir-ep01"),
                        "generatedCount": cached.get("generatedCount", 0),
                        "scenes": cached["scenes"],
                    }

        plan = await _plan_drama_storyboard(deps, body)
        pack_id = plan["packId"]
        beats = plan["beats"]

        def _fallback_src(idx: int) -> str:
            return f"/assets/drama/{pack_id}/scene-0{(idx % 4) + 1}.webp"

        scenes: list[dict[str, Any]] = []
        generated_count = 0
        model_used = deps.settings.siliconflow_model or "storyboard"

        if use_ark:
            model_used = deps.ark.model
            assets_dir.mkdir(parents=True, exist_ok=True)
            results = await asyncio.gather(
                *(
                    deps.ark.generate(beat["visualPrompt"], size=RATIO_SIZES["story"], output_format="jpeg")
                    for beat in beats
                ),
                return_exceptions=True,
            )
            for idx, (beat, res) in enumerate(zip(beats, results)):
                if isinstance(res, Exception):
                    scenes.append({
                        "id": f"ai-sc-{idx + 1}",
                        "src": _fallback_src(idx),
                        "label": beat["label"],
                        "prompt": beat["visualPrompt"],
                        "generated": False,
                    })
                    continue
                raw, meta = res
                digest = hashlib.sha256(raw).hexdigest()[:10]
                filename = f"{body.projectId}-scene-0{idx + 1}-{digest}.jpg"
                (assets_dir / filename).write_bytes(raw)
                generated_count += 1
                model_used = meta.get("model", model_used)
                scenes.append({
                    "id": f"ai-sc-{idx + 1}",
                    "src": f"/api/assets/{filename}",
                    "label": beat["label"],
                    "prompt": beat["visualPrompt"],
                    "generated": True,
                })
        elif use_sf_img:
            assets_dir.mkdir(parents=True, exist_ok=True)
            results = await asyncio.gather(
                *(
                    deps.siliconflow.generate_image_bytes(
                        beat["visualPrompt"],
                        image_size="768x1344",
                        negative_prompt="text, subtitle, watermark, logo, blurry, distorted face, extra limbs",
                    )
                    for beat in beats
                ),
                return_exceptions=True,
            )
            for idx, (beat, res) in enumerate(zip(beats, results)):
                if isinstance(res, Exception):
                    scenes.append({
                        "id": f"ai-sc-{idx + 1}",
                        "src": _fallback_src(idx),
                        "label": beat["label"],
                        "prompt": beat["visualPrompt"],
                        "generated": False,
                    })
                    continue
                raw, sf_model = res
                ext = "jpg" if raw[:3] == b"\xff\xd8\xff" else "png"
                digest = hashlib.sha256(raw).hexdigest()[:10]
                filename = f"{body.projectId}-scene-0{idx + 1}-{digest}.{ext}"
                (assets_dir / filename).write_bytes(raw)
                generated_count += 1
                model_used = sf_model
                scenes.append({
                    "id": f"ai-sc-{idx + 1}",
                    "src": f"/api/assets/{filename}",
                    "label": beat["label"],
                    "prompt": beat["visualPrompt"],
                    "generated": True,
                })
        else:
            for idx, beat in enumerate(beats):
                scenes.append({
                    "id": f"ai-sc-{idx + 1}",
                    "src": _fallback_src(idx),
                    "label": beat["label"],
                    "prompt": beat["visualPrompt"],
                    "generated": False,
                })

        mode = "live" if generated_count > 0 else "matched"
        deps.store.ai_cache_put(
            "drama_scenes",
            sig,
            {"scenes": scenes, "model": model_used, "packId": pack_id, "generatedCount": generated_count},
        )
        return {
            "ok": True,
            "mode": mode,
            "model": model_used,
            "packId": pack_id,
            "generatedCount": generated_count,
            "scenes": scenes,
            "elapsedMs": round((time.monotonic() - started) * 1000),
        }
