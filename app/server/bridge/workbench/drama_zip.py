"""短剧原始素材 ZIP 自动解包与结构化解析接口。"""
from __future__ import annotations

import io
import re
import uuid
import zipfile
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException, Request
from starlette.concurrency import run_in_threadpool

MAX_ZIP_BYTES = 120 * 1024 * 1024
MAX_UNCOMPRESSED_BYTES = 250 * 1024 * 1024
MAX_TEXT_BYTES = 5 * 1024 * 1024

TEXT_EXTS = {".srt", ".md", ".txt", ".csv"}
IMAGE_EXTS = {".webp", ".png", ".jpg", ".jpeg"}
VIDEO_EXTS = {".mp4", ".webm", ".mov"}


def _decode_zip_name(info: zipfile.ZipInfo) -> str:
    if info.flag_bits & 0x800:
        return info.filename
    raw = info.filename.encode("cp437", errors="replace")
    for enc in ("utf-8", "gb18030"):
        try:
            return raw.decode(enc)
        except UnicodeDecodeError:
            continue
    return info.filename


def _decode_text(raw: bytes) -> str:
    for enc in ("utf-8-sig", "utf-8", "gb18030"):
        try:
            return raw.decode(enc)
        except UnicodeDecodeError:
            continue
    return raw.decode("utf-8", errors="replace")


def _safe_filename(name: str, fallback: str) -> str:
    stem = Path(name).stem
    ext = Path(name).suffix.lower()
    clean_stem = re.sub(r"[^\w\u4e00-\u9fa5\-]+", "_", stem).strip("_") or fallback
    return f"{clean_stem[:64]}{ext}"


def _classify_text(filename: str) -> str:
    low = filename.lower()
    if low.endswith(".srt"):
        return "subtitle"
    if "readme" in low or "清单" in low or "说明" in low:
        return "readme"
    if "人物" in filename or "角色" in filename or "cast" in low or "character" in low:
        return "characters"
    if "分时" in filename or "分镜" in filename or "调度" in filename or "storyboard" in low or "beat" in low:
        return "schedule"
    if "大纲" in filename or "脉络" in filename or "前情" in filename or "outline" in low:
        return "outline"
    return "doc"


def _format_size(n: int) -> str:
    if n >= 1024 * 1024:
        return f"{n / (1024 * 1024):.1f} MB"
    if n >= 1024:
        return f"{n / 1024:.1f} KB"
    return f"{n} B"


def _extract_drama_zip(raw: bytes, upload_name: str, assets_dir: Path) -> dict[str, Any]:
    if len(raw) > MAX_ZIP_BYTES:
        raise HTTPException(413, "ZIP 素材包大小超过 120 MB 上限")

    try:
        zf = zipfile.ZipFile(io.BytesIO(raw))
    except zipfile.BadZipFile as exc:
        raise HTTPException(400, "无法识别该压缩包，请确认上传的是标准 .zip 文件") from exc

    upload_id = uuid.uuid4().hex[:12]
    upload_root = assets_dir / "uploads" / upload_id
    char_dir = upload_root / "characters"
    video_dir = upload_root / "videos"

    text_files: list[dict[str, Any]] = []
    portraits: list[dict[str, Any]] = []
    videos: list[dict[str, Any]] = []
    top_dirs: set[str] = set()
    total_uncompressed = 0

    with zf:
        for info in zf.infolist():
            if info.is_dir():
                continue
            decoded = _decode_zip_name(info).replace("\\", "/").lstrip("/")
            parts = [p for p in decoded.split("/") if p]
            if not parts:
                continue
            if any(p in ("..", "__MACOSX") or p.startswith(".") for p in parts):
                continue
            base_name = parts[-1]
            if base_name.startswith("._") or base_name == ".DS_Store":
                continue
            if len(parts) > 1:
                top_dirs.add(parts[0])

            ext = Path(base_name).suffix.lower()
            if ext not in TEXT_EXTS and ext not in IMAGE_EXTS and ext not in VIDEO_EXTS:
                continue

            total_uncompressed += max(0, info.file_size)
            if total_uncompressed > MAX_UNCOMPRESSED_BYTES:
                raise HTTPException(413, "ZIP 解压后总大小超过 250 MB 上限")

            data = zf.read(info)
            rel_path = "/".join(parts)

            if ext in TEXT_EXTS:
                if len(data) > MAX_TEXT_BYTES:
                    continue
                content = _decode_text(data).strip()
                if not content:
                    continue
                category = _classify_text(base_name)
                text_files.append({
                    "name": base_name,
                    "path": rel_path,
                    "type": ext.lstrip("."),
                    "category": category,
                    "size": _format_size(len(data)),
                    "bytes": len(data),
                    "content": content,
                    "status": "parsed",
                })
            elif ext in IMAGE_EXTS:
                char_dir.mkdir(parents=True, exist_ok=True)
                safe_name = _safe_filename(base_name, f"portrait_{len(portraits) + 1}")
                (char_dir / safe_name).write_bytes(data)
                portraits.append({
                    "name": base_name,
                    "stem": Path(base_name).stem,
                    "path": rel_path,
                    "size": _format_size(len(data)),
                    "url": f"/var-assets/uploads/{upload_id}/characters/{safe_name}",
                })
            elif ext in VIDEO_EXTS:
                video_dir.mkdir(parents=True, exist_ok=True)
                safe_name = _safe_filename(base_name, f"video_{len(videos) + 1}")
                (video_dir / safe_name).write_bytes(data)
                low = base_name.lower()
                is_clean = ("无字幕" in base_name) or ("干净" in base_name) or ("clean" in low)
                videos.append({
                    "name": base_name,
                    "path": rel_path,
                    "size": _format_size(len(data)),
                    "isClean": is_clean,
                    "url": f"/var-assets/uploads/{upload_id}/videos/{safe_name}",
                })

    if not text_files and not videos and not portraits:
        raise HTTPException(400, "压缩包内未找到可解析的字幕（.srt）、文稿（.md/.txt）、角色证件照或视频（.mp4）")

    # 排序：SRT 排第一，其次大纲、分时段、人物设定、普通文档、README
    order = {"subtitle": 0, "outline": 1, "schedule": 2, "characters": 3, "doc": 4, "readme": 5}
    text_files.sort(key=lambda x: (order.get(x["category"], 9), x["name"]))

    # 优先选无字幕干净轨，其次任意第一条视频
    clean_video = next((v for v in videos if v["isClean"]), videos[0] if videos else None)

    # 自动推导干净项目名
    raw_title = next(iter(top_dirs)) if len(top_dirs) == 1 else Path(upload_name).stem
    suggested_name = re.sub(r"[_-]*(完整)?原始素材(包)?$", "", raw_title).strip("_- ") or Path(upload_name).stem

    return {
        "ok": True,
        "uploadId": upload_id,
        "suggestedName": suggested_name,
        "files": text_files,
        "portraits": portraits,
        "videos": videos,
        "primaryVideoUrl": clean_video["url"] if clean_video else None,
        "summary": {
            "textCount": len(text_files),
            "hasSrt": any(f["category"] == "subtitle" for f in text_files),
            "portraitCount": len(portraits),
            "videoCount": len(videos),
        },
    }


def register_drama_zip_api(app: FastAPI) -> None:
    @app.post("/api/drama/parse-zip")
    async def parse_drama_zip(request: Request, filename: str = "drama_pack.zip") -> dict[str, Any]:
        raw = await request.body()
        if not raw:
            raise HTTPException(400, "上传内容为空，请选择有效的 .zip 压缩包")
        deps = app.state.deps
        assets_dir: Path = deps.settings.assets_dir
        assets_dir.mkdir(parents=True, exist_ok=True)
        return await run_in_threadpool(_extract_drama_zip, raw, filename, assets_dir)
