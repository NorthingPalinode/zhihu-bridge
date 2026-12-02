import type { UploadedFilePayload } from "../engine/parser";

export const PRODUCT_FILE_ACCEPT = ".srt,.md,.txt,.csv,.docx,.pdf";
const MAX_BYTES = 20 * 1024 * 1024;
const MAX_TEXT_CHARS = 200_000;

function describe(file: File): UploadedFilePayload {
  return {
    name: file.name,
    size: file.size >= 1024 ? (file.size / 1024).toFixed(1) + " KB" : file.size + " B",
    type: file.name.includes(".") ? file.name.split(".").at(-1)!.toUpperCase() : "文件",
    content: "",
    bytes: file.size,
  };
}

function offline(payload: UploadedFilePayload): UploadedFilePayload {
  const note = payload.type === "PDF"
    ? "扫描件或离线模式无法直接读取 PDF，请粘贴文字补录"
    : "文档解析服务暂不可用，请粘贴 Word 正文补录";
  return { ...payload, status: "unsupported", note };
}

async function readText(file: File, payload: UploadedFilePayload): Promise<UploadedFilePayload> {
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
    if (/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffd]/.test(text)) throw new Error("binary");
    if (!text.trim()) return { ...payload, status: "unsupported", note: "文件里没有读到文字，请粘贴补录" };
    const note = text.length > MAX_TEXT_CHARS ? "已读取前 20 万字符，可补录剩余内容" : undefined;
    return { ...payload, content: text.slice(0, MAX_TEXT_CHARS), status: "parsed", note };
  } catch {
    return { ...payload, status: "failed", note: "文件无法以 UTF-8 读取，请另存为 UTF-8 或粘贴补录" };
  }
}

function readBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",", 2)[1] ?? "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export async function parseProductFiles(files: File[], existing: UploadedFilePayload[] = []): Promise<UploadedFilePayload[]> {
  const total = files.reduce((sum, file) => sum + file.size, 0) +
    existing.reduce((sum, file) => sum + (file.bytes ?? 0), 0);
  if (files.length + existing.length > 10 || total > MAX_BYTES) {
    throw new Error("一次最多上传 10 份文件，总大小不能超过 20 MiB");
  }

  const payloads = files.map(describe);
  const binary: { index: number; name: string; content_b64: string }[] = [];
  await Promise.all(files.map(async (file, index) => {
    const payload = payloads[index];
    if (["MD", "TXT", "CSV", "SRT"].includes(payload.type)) {
      payloads[index] = await readText(file, payload);
    } else if (["PDF", "DOCX"].includes(payload.type)) {
      try {
        binary.push({ index, name: file.name, content_b64: await readBase64(file) });
      } catch {
        payloads[index] = { ...payload, status: "failed", note: "无法读取文件，请重新选择或粘贴补录" };
      }
    } else {
      payloads[index] = { ...payload, status: "unsupported", note: "暂不支持此文件格式，请粘贴补录" };
    }
  }));
  if (!binary.length) return payloads;

  try {
    const response = await fetch("/api/product/parse-files", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ files: binary.map(({ name, content_b64 }) => ({ name, content_b64 })) }),
      signal: AbortSignal.timeout(18000),
    });
    if (!response.ok) throw new Error("parse service unavailable");
    const data = await response.json() as { ok?: boolean; files?: Pick<UploadedFilePayload, "status" | "content" | "note">[] };
    if (!data.ok || data.files?.length !== binary.length) throw new Error("invalid parse response");
    binary.forEach(({ index }, i) => {
      const result = data.files![i];
      payloads[index] = {
        ...payloads[index], status: result.status, note: result.note,
        content: result.status === "parsed" ? result.content.slice(0, MAX_TEXT_CHARS) : "",
      };
    });
  } catch {
    for (const { index } of binary) payloads[index] = offline(payloads[index]);
  }
  return payloads;
}
