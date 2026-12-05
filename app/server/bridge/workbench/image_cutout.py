"""纯 Pillow 棚拍产品图自动去背与透明 PNG 裁切工具。

针对纯白或纯色棚拍背景的产品图：
1. 采样四边像素估算背景色；
2. 从四周边缘做广度优先泛洪填充（flood-fill）标记外部背景，避免误伤产品内部高光；
3. 对高亮度且与背景色高度一致的内部封口空洞（如智能戒指内环镂空）做温和二次检测；
4. 对前景边缘做羽化抗锯齿与紧致裁切，输出 <=640px 的清晰 RGBA PNG。
"""
from __future__ import annotations

import math
from collections import deque
from io import BytesIO

from PIL import Image, ImageFilter


def _color_dist(a: tuple[int, int, int], b: tuple[int, int, int]) -> float:
    return math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2)


def _estimate_border_bg(rgb: Image.Image) -> tuple[int, int, int]:
    w, h = rgb.size
    px = rgb.load()
    samples: list[tuple[int, int, int]] = []
    step_x = max(1, w // 32)
    step_y = max(1, h // 32)
    for x in range(0, w, step_x):
        samples.append(px[x, 0])
        samples.append(px[x, h - 1])
    for y in range(0, h, step_y):
        samples.append(px[0, y])
        samples.append(px[w - 1, y])
    r = sorted(c[0] for c in samples)[len(samples) // 2]
    g = sorted(c[1] for c in samples)[len(samples) // 2]
    b = sorted(c[2] for c in samples)[len(samples) // 2]
    return (r, g, b)


def remove_studio_background(raw_bytes: bytes, *, max_dim: int = 640, tolerance: float = 34.0) -> bytes:
    """将纯色棚拍产品图转为带干净透明通道的 RGBA PNG 字节流。"""
    img = Image.open(BytesIO(raw_bytes)).convert("RGBA")

    # 如果原图本身已有明显透明区域（占比 >= 8%），直接做裁切和缩放，不破坏原透明通道。
    alpha_band = img.getchannel("A")
    transparent_px = sum(1 for a in alpha_band.getdata() if a < 20)
    total_px = img.width * img.height
    if total_px > 0 and transparent_px / total_px >= 0.08:
        return _trim_and_encode(img, max_dim=max_dim)

    # 先缩小到工作分辨率以保证毫秒级响应并抑制压缩噪点
    work = img.copy()
    if max(work.width, work.height) > 768:
        work.thumbnail((768, 768), Image.Resampling.LANCZOS)

    rgb = work.convert("RGB")
    w, h = rgb.size
    bg = _estimate_border_bg(rgb)
    px = rgb.load()

    # 检查背景是否足够均匀（棚拍纯色背景）；如果四角差异过大，保守处理仅缩略返回
    corners = [px[0, 0], px[w - 1, 0], px[0, h - 1], px[w - 1, h - 1]]
    if sum(1 for c in corners if _color_dist(c, bg) <= tolerance * 1.6) < 3:
        return _trim_and_encode(work, max_dim=max_dim)

    visited = bytearray(w * h)
    is_bg = bytearray(w * h)
    q: deque[tuple[int, int]] = deque()

    def try_seed(x: int, y: int) -> None:
        idx = y * w + x
        if visited[idx]:
            return
        if _color_dist(px[x, y], bg) <= tolerance * 1.25:
            visited[idx] = 1
            is_bg[idx] = 1
            q.append((x, y))

    for x in range(w):
        try_seed(x, 0)
        try_seed(x, h - 1)
    for y in range(h):
        try_seed(0, y)
        try_seed(w - 1, y)

    # 4-邻域泛洪填充外部棚拍背景
    while q:
        cx, cy = q.popleft()
        for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
            if 0 <= nx < w and 0 <= ny < h:
                nidx = ny * w + nx
                if not visited[nidx]:
                    visited[nidx] = 1
                    if _color_dist(px[nx, ny], bg) <= tolerance:
                        is_bg[nidx] = 1
                        q.append((nx, ny))

    # 针对戒指/手环等中空产品：若存在与纯白背景几乎一模一样的大块内部连通区（面积 >= 0.8%），同步透明化
    bg_is_bright = min(bg) >= 225
    if bg_is_bright:
        hole_tol = min(18.0, tolerance * 0.55)
        hole_visited = bytearray(visited)
        min_hole_pixels = max(64, int(w * h * 0.008))
        for y in range(1, h - 1):
            row_off = y * w
            for x in range(1, w - 1):
                idx = row_off + x
                if hole_visited[idx] or is_bg[idx]:
                    continue
                if _color_dist(px[x, y], bg) > hole_tol:
                    continue
                # BFS 测量该内部纯白连通块大小
                comp: list[int] = [idx]
                hole_visited[idx] = 1
                hq: deque[tuple[int, int]] = deque([(x, y)])
                while hq:
                    cx, cy = hq.popleft()
                    for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                        if 0 <= nx < w and 0 <= ny < h:
                            nidx = ny * w + nx
                            if not hole_visited[nidx] and not is_bg[nidx] and _color_dist(px[nx, ny], bg) <= hole_tol:
                                hole_visited[nidx] = 1
                                comp.append(nidx)
                                hq.append((nx, ny))
                if len(comp) >= min_hole_pixels:
                    for cidx in comp:
                        is_bg[cidx] = 1

    # 生成柔边 Alpha 遮罩，消除白边锯齿
    alpha = Image.new("L", (w, h), 255)
    apx = alpha.load()
    soft_upper = tolerance * 1.45
    for y in range(h):
        row_off = y * w
        for x in range(w):
            idx = row_off + x
            if is_bg[idx]:
                apx[x, y] = 0
            else:
                # 邻接背景的边界像素做平滑过渡
                near_bg = (
                    (x > 0 and is_bg[idx - 1])
                    or (x + 1 < w and is_bg[idx + 1])
                    or (y > 0 and is_bg[idx - w])
                    or (y + 1 < h and is_bg[idx + w])
                )
                if near_bg:
                    d = _color_dist(px[x, y], bg)
                    if d < soft_upper:
                        ratio = max(0.0, min(1.0, (d - tolerance * 0.6) / (soft_upper - tolerance * 0.6)))
                        apx[x, y] = int(255 * ratio)

    # 轻微羽化（0.6px）使边缘在深蓝/深黑 Mondo 海报上更干净
    alpha = alpha.filter(ImageFilter.GaussianBlur(radius=0.6))
    work.putalpha(alpha)

    # 防呆：如果误删过多导致前景不足 3%，回退原图缩略图
    fg_px = sum(1 for a in alpha.getdata() if a > 30)
    if fg_px < w * h * 0.03:
        return _trim_and_encode(img, max_dim=max_dim)

    return _trim_and_encode(work, max_dim=max_dim)


def _trim_and_encode(img: Image.Image, *, max_dim: int = 640) -> bytes:
    rgba = img.convert("RGBA")
    bbox = rgba.getchannel("A").point(lambda a: 255 if a > 16 else 0).getbbox()
    if bbox:
        cropped = rgba.crop(bbox)
        side = max(cropped.width, cropped.height)
        pad = max(8, int(side * 0.06))
        canvas = Image.new("RGBA", (side + pad * 2, side + pad * 2), (0, 0, 0, 0))
        ox = (canvas.width - cropped.width) // 2
        oy = (canvas.height - cropped.height) // 2
        canvas.paste(cropped, (ox, oy), cropped)
        rgba = canvas
    if max(rgba.width, rgba.height) > max_dim:
        rgba.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
    out = BytesIO()
    rgba.save(out, format="PNG", optimize=True)
    return out.getvalue()
