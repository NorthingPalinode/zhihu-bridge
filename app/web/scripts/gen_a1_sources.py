"""Usage: python app/web/scripts/gen_a1_sources.py <repo root>. Generate the sources block of realDemoDingtalk.ts from the verbatim material files."""
import os
import sys

root = sys.argv[1]
d = os.path.join(root, "product_materials", "DingTalk_A1")
out_path = os.path.join(root, "app", "web", "src", "product", "realDemoDingtalk.sources.ts")

SPEC = "DingTalk_A1_硬件参数表_钉钉官方.md"
GUIDE = "DingTalk_A1_快速了解_钉钉官方.md"
DRAFT = "【模拟待审推广初稿】北美投放_DingTalk_A1_非官方.md"


def lit(name: str) -> str:
    with open(os.path.join(d, name), encoding="utf-8") as fh:
        text = fh.read().replace("\r\n", "\n").strip()
    text = text.replace("\\", "\\\\").replace("`", "\\`").replace("${", "\\${")
    return "`" + text + "`"


def size(name: str) -> str:
    return f"{os.path.getsize(os.path.join(d, name)) / 1024:.1f} KB"


ts = f'''// 由 app/web/scripts/gen_a1_sources.py 从 product_materials/DingTalk_A1 逐字生成，请勿手改。
import type {{ SourceFile }} from "../mock/store";

export const A1_SPEC = "{SPEC}";
export const A1_GUIDE = "{GUIDE}";
export const A1_DRAFT = "{DRAFT}";

export const A1_SOURCES: SourceFile[] = [
  {{ id: "a1-s1", name: A1_SPEC, size: "{size(SPEC)}", type: "MD", role: "evidence", category: "官方规格参数", status: "parsed", content: {lit(SPEC)} }},
  {{ id: "a1-s2", name: A1_GUIDE, size: "{size(GUIDE)}", type: "MD", role: "evidence", category: "官方产品说明", status: "parsed", content: {lit(GUIDE)} }},
  {{ id: "a1-s3", name: A1_DRAFT, size: "{size(DRAFT)}", type: "MD", role: "draft", category: "待审宣传文案", status: "parsed", content: {lit(DRAFT)} }},
];
'''
with open(out_path, "w", encoding="utf-8", newline="\n") as fh:
    fh.write(ts)
print("wrote", out_path, len(ts))
