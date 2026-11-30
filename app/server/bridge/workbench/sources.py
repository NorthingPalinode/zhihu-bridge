"""资料解析：.txt / .md / .csv / .docx / .pdf 抽取纯文本，并能给出“第几段 / 第几行 / 哪一节 / 第几页”的定位。

扫描件 PDF 或不支持的格式返回 status="unsupported"，损坏或加密 PDF 返回 status="failed"，均不计入依据也不阻断其他资料。
"""
from __future__ import annotations

import csv
import hashlib
import io
import re
import unicodedata
import zipfile
from dataclasses import dataclass, field
from difflib import SequenceMatcher
from typing import Optional
from xml.etree import ElementTree

SUPPORTED = (".txt", ".md", ".csv", ".docx", ".pdf", ".srt")
MAX_BYTES = 10 * 1024 * 1024
MAX_PDF_PAGES = 60
MAX_EXTRACTED_CHARS = 200_000
_W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"


@dataclass(frozen=True)
class SourceMatch:
    locator: str
    block: str
    start: int
    end: int
    alignment: str

    @property
    def quote(self) -> str:
        return self.block[self.start:self.end]


def _fold(text: str) -> tuple[str, list[int]]:
    chars, offsets = [], []
    for idx, original in enumerate(text):
        for char in unicodedata.normalize("NFKC", original).casefold():
            if char.isalnum() or char in ".%/-":
                chars.append(char)
                offsets.append(idx)
    return "".join(chars), offsets


@dataclass
class ParsedSource:
    filename: str
    kind: str                      # txt | md | csv | docx | pdf | other
    status: str                    # parsed | unsupported | failed
    text: str = ""
    note: str = ""
    blocks: list[tuple[str, str]] = field(default_factory=list)   # (locator, text)

    locations: dict[str, dict] = field(default_factory=dict)
    pdf_id: str | None = None
    pdf_bytes: bytes | None = field(default=None, repr=False)

    @property
    def size_label(self) -> str:
        if self.kind == "csv":
            return f"{max(0, len(self.blocks))} 行"
        if self.kind == "srt":
            return f"{max(0, len(self.blocks))} 条字幕"
        chars = len(re.sub(r"\s", "", self.text))
        if self.kind == "pdf":
            return f"{len({loc.split(chr(183))[0].strip() for loc, _ in self.blocks})} 页 · {chars:,} 字"
        return f"{chars:,} 字"

    def locate(self, quote: str) -> Optional[str]:
        if not quote:
            return None
        for loc, block in self.blocks:
            if quote in block:
                return loc
        # PDF 表格/正文行尾可能软折行：只在相邻换行处折叠（不跨双换行分段），避免跨列误拼
        norm_q = re.sub(r"[ \t]*\n[ \t]*", "", quote).strip()
        if len(norm_q) >= 4:
            for loc, block in self.blocks:
                for para in re.split(r"\n\s*\n", block):
                    if norm_q in re.sub(r"[ \t]*\n[ \t]*", "", para):
                        return loc
        return None

    def match_quote(self, quote: str, *, approximate: bool = False, locator: str | None = None) -> SourceMatch | None:
        if not quote:
            return None
        blocks = self.blocks if locator is None else [(loc, text) for loc, text in self.blocks if loc == locator]
        query, _ = _fold(quote)
        near_matches: list[tuple[float, SourceMatch]] = []
        for loc, text in blocks:
            idx = text.find(quote)
            if idx >= 0:
                return SourceMatch(loc, text, idx, idx + len(quote), "exact")
            if len(query) < 4:
                continue
            offset = 0
            # A match never spans unrelated paragraphs or table rows.
            for paragraph in re.split(r"(\n\s*\n)", text):
                if not paragraph.strip():
                    offset += len(paragraph)
                    continue
                folded, mapping = _fold(paragraph)
                idx = folded.find(query)
                if idx >= 0:
                    return SourceMatch(loc, text, offset + mapping[idx], offset + mapping[idx + len(query) - 1] + 1, "normalized")
                if approximate and len(query) >= 8 and len(folded) <= 7000:
                    matching = SequenceMatcher(None, query, folded, autojunk=False).get_matching_blocks()[:-1]
                    if matching:
                        start, last = matching[0].b, matching[-1]
                        end = last.b + last.size
                        count = sum(m.size for m in matching)
                        coverage, density = count / len(query), count / (end - start)
                        if coverage >= 0.82 and density >= 0.8 and max(m.size for m in matching) >= 4:
                            near_matches.append((coverage * density, SourceMatch(loc, text, offset + mapping[start],
                                                                                offset + mapping[end - 1] + 1, "approximate")))
                offset += len(paragraph)
        if not near_matches:
            return None
        near_matches.sort(key=lambda hit: hit[0], reverse=True)
        if len(near_matches) > 1 and near_matches[0][0] - near_matches[1][0] < 0.06:
            return None
        return near_matches[0][1]

    def to_record(self) -> dict:
        return {
            "filename": self.filename,
            "kind": self.kind,
            "status": self.status,
            "text": self.text,
            "note": self.note,
            "blocks": [[loc, blk] for loc, blk in self.blocks],
            "locations": self.locations,
            "pdf_id": self.pdf_id,
        }

    @classmethod
    def from_record(cls, rec: dict) -> "ParsedSource":
        return cls(
            filename=rec["filename"],
            kind=rec["kind"],
            status=rec["status"],
            text=rec.get("text", ""),
            note=rec.get("note", ""),
            blocks=[(b[0], b[1]) for b in rec.get("blocks", [])],
            locations=rec.get("locations", {}),
            pdf_id=rec.get("pdf_id"),
        )


def _decode(data: bytes) -> str:
    for enc in ("utf-8-sig", "utf-8", "gb18030"):
        try:
            return data.decode(enc)
        except UnicodeDecodeError:
            continue
    raise ValueError("文件编码无法识别，请另存为 UTF-8 后再上传")


def _paragraphs(text: str) -> list[tuple[str, str]]:
    paras = [p.strip() for p in re.split(r"\n\s*\n", text) if p.strip()]
    return [(f"第 {i} 段", p) for i, p in enumerate(paras, 1)]


def _markdown_blocks(text: str) -> list[tuple[str, str]]:
    blocks: list[tuple[str, str]] = []
    heading = "开头"
    buf: list[str] = []

    def flush():
        if buf:
            blocks.append((heading, "\n".join(buf)))
            buf.clear()

    for line in text.splitlines():
        m = re.match(r"^#{2,6}\s+(.*)$", line)
        if m:
            flush()
            title = m.group(1).strip()
            num = re.match(r"^(\d+)[.、]", title)
            appendix = re.match(r"^(附录\s*[A-Z一二三四五六七八九十]+)", title)
            heading = f"第 {num.group(1)} 节" if num else (appendix.group(1) if appendix else title)
            continue
        if line.strip() and not line.startswith("# "):
            buf.append(line.strip())
    flush()
    return blocks


def _csv_blocks(text: str) -> list[tuple[str, str]]:
    rows = list(csv.reader(io.StringIO(text)))
    return [(f"第 {i} 行", "，".join(c.strip() for c in row if c.strip())) for i, row in enumerate(rows, 1) if any(c.strip() for c in row)]


def docx_text(data: bytes) -> list[str]:
    """抽取 .docx 正文段落（只读 word/document.xml，不依赖第三方库）。"""
    with zipfile.ZipFile(io.BytesIO(data)) as zf:
        xml = zf.read("word/document.xml")
    root = ElementTree.fromstring(xml)
    def content(element: ElementTree.Element) -> str:
        return "".join(node.text or "" for node in element.iter(f"{_W}t")).strip()

    paras: list[str] = []
    body = root.find(f"{_W}body")
    for child in body if body is not None else root:
        if child.tag == f"{_W}tbl":
            rows = [[content(cell) for cell in row.findall(f"{_W}tc")] for row in child.findall(f"{_W}tr")]
            if rows:
                paras.append(" | ".join(rows[0]))
                paras.extend(" | ".join(f"{header}：{value}" for header, value in zip(rows[0], row) if value) for row in rows[1:])
        elif child.tag == f"{_W}p" and (text := content(child)):
            paras.append(text)
    return paras


def pdf_layout(data: bytes) -> tuple[list[tuple[str, str]], dict[str, dict]]:
    """Extract page text and labeled table rows with their original page geometry."""
    import pdfplumber
    from pdfminer.pdfdocument import PDFPasswordIncorrect

    blocks, geometry, total = [], {}, 0
    try:
        with pdfplumber.open(io.BytesIO(data), password="") as pdf:
            if not pdf.pages:
                raise RuntimeError("PDF 文件缺少页面结构，无法读取")
            for index, page in enumerate(pdf.pages[:MAX_PDF_PAGES], 1):
                locator = f"第 {index} 页"
                raw = (page.extract_text() or "").strip()
                remaining = MAX_EXTRACTED_CHARS - total
                if raw and remaining > 0:
                    text = raw[:remaining]
                    total += len(text)
                    blocks.append((locator, text))
                    geometry[locator] = {"page": index, "bbox": list(page.bbox), "width": page.width, "height": page.height}
                for table_index, table in enumerate(page.find_tables(), 1) if remaining > 0 else []:
                    rows = table.extract()
                    if not rows:
                        continue
                    headers = rows[0]
                    for row_index, row in enumerate(rows[1:], 1):
                        text = " | ".join(f"{header}：{value}" if header else str(value)
                                          for header, value in zip(headers, row) if value).strip()
                        remaining = MAX_EXTRACTED_CHARS - total
                        if not text or remaining <= 0:
                            continue
                        text = text[:remaining]
                        row_locator = f"{locator} · 表 {table_index} 第 {row_index + 1} 行"
                        blocks.append((row_locator, text))
                        geometry[row_locator] = {"page": index, "bbox": list(table.rows[row_index].bbox),
                                                 "width": page.width, "height": page.height}
                        total += len(text)
                page.close()
    except PDFPasswordIncorrect as exc:
        raise ValueError("PDF 已加密，请先解除密码后再上传") from exc
    except Exception as exc:
        # Some older PDF producers have recoverable xref offsets.
        from pypdf import PdfReader

        try:
            reader = PdfReader(io.BytesIO(data), strict=False)
            if not reader.is_encrypted and reader.pages and not any(p.extract_text().strip() for p in reader.pages[:MAX_PDF_PAGES]):
                return [], {}
        except Exception:
            pass
        raise RuntimeError("PDF 文件已损坏或结构不完整，无法读取") from exc
    return blocks, geometry


def pdf_excerpt_image(data: bytes, page_no: int, quote: str, box: list[float] | None) -> bytes:
    import pdfplumber

    with pdfplumber.open(io.BytesIO(data), password="") as pdf:
        page = pdf.pages[page_no - 1]
        resolution = min(110, 1100 * 72 / max(page.width, page.height))
        image = page.to_image(resolution=resolution)
        matched = page.search(re.escape(re.sub(r"\s+", " ", quote)), return_chars=False, return_groups=False)
        wanted = [(m["x0"], m["top"], m["x1"], m["bottom"]) for m in matched]
        if not wanted and box and list(page.bbox) != box:
            wanted = [tuple(box)]
        for rect in wanted[:8]:
            image.draw_rect(rect, fill=(250, 198, 65, 90), stroke=(209, 122, 20, 225), stroke_width=2)
        output = io.BytesIO()
        image.save(output, format="PNG", quantize=False)
        return output.getvalue()


def parse_source(filename: str, data: bytes) -> ParsedSource:
    name = filename.strip() or "未命名资料"
    ext = ("." + name.rsplit(".", 1)[-1].lower()) if "." in name else ""
    if len(data) > MAX_BYTES:
        return ParsedSource(name, "other", "failed", note="文件超过 10 MB，请拆分后再上传")
    if ext not in SUPPORTED:
        return ParsedSource(name, "other", "unsupported", note=f"暂不支持 {ext or '这种'} 格式，所以没有用作依据，不影响其他内容。")
    try:
        if ext == ".pdf":
            if not data.lstrip().startswith(b"%PDF"):
                return ParsedSource(name, "pdf", "failed", note="文件已损坏或不是有效的 PDF 文档")
            pages, locations = pdf_layout(data)
            if not pages:
                return ParsedSource(name, "pdf", "unsupported", note="PDF 为扫描件或不含可提取文字，未用作依据，不影响其他内容。")
            text = "\n\n".join(p for _, p in pages)
            return ParsedSource(name, "pdf", "parsed", text, blocks=pages, locations=locations,
                                pdf_id=hashlib.sha256(data).hexdigest(), pdf_bytes=data)
        if ext == ".docx":
            paras = docx_text(data)
            text = "\n\n".join(paras)
            blocks = [(f"第 {i} 段", p) for i, p in enumerate(paras, 1)]
            return ParsedSource(name, "docx", "parsed" if text else "unsupported", text, "" if text else "文档里没有读到文字", blocks)
        text = _decode(data)
    except (zipfile.BadZipFile, KeyError, ElementTree.ParseError):
        return ParsedSource(name, ext[1:], "failed", note="文件已损坏或不是有效的 Word 文档")
    except ValueError as exc:
        return ParsedSource(name, ext[1:], "failed", note=str(exc))
    except RuntimeError as exc:
        return ParsedSource(name, ext[1:], "failed", note=str(exc))
    except Exception:  # noqa: BLE001
        return ParsedSource(name, ext[1:], "failed", note="文件解析失败，请检查文件是否完整")
    if ext == ".csv":
        return ParsedSource(name, "csv", "parsed", text, blocks=_csv_blocks(text))
    if ext == ".md":
        return ParsedSource(name, "md", "parsed", text, blocks=_markdown_blocks(text))
    if ext == ".srt":
        return ParsedSource(name, "srt", "parsed", text, blocks=_srt_blocks(text))
    return ParsedSource(name, "txt", "parsed", text, blocks=_paragraphs(text))


def _srt_blocks(text: str) -> list[tuple[str, str]]:
    """Parse standard .srt subtitle blocks with timecode locators."""
    normalized = text.replace("\r\n", "\n").replace("\r", "\n").strip()
    if not normalized:
        return []
    blocks: list[tuple[str, str]] = []
    chunks = re.split(r"\n\s*\n+", normalized)
    idx = 0
    for chunk in chunks:
        lines = [line.strip() for line in chunk.split("\n") if line.strip()]
        if not lines:
            continue
        tc = next((line for line in lines if "-->" in line), None)
        idx += 1
        locator = f"字幕 #{idx:02d} · {tc}" if tc else f"第 {idx} 段"
        blocks.append((locator, "\n".join(lines)))
    return blocks or _paragraphs(text)


def parse_pasted(text: str) -> ParsedSource:
    text = (text or "").strip()
    return ParsedSource("粘贴的文字", "txt", "parsed" if text else "failed", text, "" if text else "没有内容", _paragraphs(text))
