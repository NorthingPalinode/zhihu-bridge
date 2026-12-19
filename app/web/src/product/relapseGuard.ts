import type { ProductAdCopy, ProjectData } from "../mock/store";
import { normalizeGuardText, scanProductCompliance, type ProductCopyKey } from "./compliance";
import { confirmedProductFacts } from "./evidence";
import { findQuantities } from "./numericGuard";

export const productTextFields = ["brand", "eyebrow", "headline", "subheadline", "bullet:0", "bullet:1", "bullet:2", "disclaimer", "cta"] as const;
export type ProductTextField = typeof productTextFields[number];

export const productFieldLabels = {
  brand: "Brand", eyebrow: "Eyebrow", headline: "Headline", subheadline: "Subheadline", cta: "行动按钮", disclaimer: "免责脚注",
};

export function productFieldLabel(field: ProductCopyKey): string {
  return field.startsWith("bullet:") ? "卖点 " + (Number(field.slice(7)) + 1)
    : productFieldLabels[field as keyof typeof productFieldLabels];
}

export function readProductField(copy: ProductAdCopy, key: ProductCopyKey): string {
  if (key.startsWith("bullet:")) return copy.bullets[Number(key.slice(7))] ?? "";
  return copy[key as Exclude<ProductCopyKey, `bullet:${number}`>] ?? "";
}

export function writeProductField(copy: ProductAdCopy, key: ProductCopyKey, value: string) {
  if (key.startsWith("bullet:")) copy.bullets[Number(key.slice(7))] = value;
  else copy[key as Exclude<ProductCopyKey, `bullet:${number}`>] = value;
}

export function editProductFields(copy: ProductAdCopy, fields: Partial<Record<ProductTextField, string>>) {
  const next = { ...copy, bullets: [...copy.bullets] };
  const edited = new Set(copy.userEditedFields);
  for (const key of productTextFields) {
    const value = fields[key];
    if (value === undefined || value === readProductField(copy, key)) continue;
    writeProductField(next, key, value);
    edited.add(key);
  }
  next.userEditedFields = [...edited];
  return next;
}

export interface ProductGuardWarning {
  id: string;
  fieldKey: ProductCopyKey;
  excerpt: string;
  reason: string;
  safeReplacement: string;
  replacementValue: string;
  fixLabel?: string;
}

export function scanProductCopyGuard(p: ProjectData): ProductGuardWarning[] {
  if (p.scenario !== "product" || !p.productCopy) return [];
  const scan = scanProductCompliance(p, { copyOnly: true });
  return [...scan.adLaw, ...scan.cultural.filter((item) => item.dimension !== "度量衡习惯")].flatMap((finding) => {
    const fieldKey = finding.copyKey;
    if (!fieldKey) return [];
    const value = readProductField(p.productCopy!, fieldKey);
    const excerpt = finding.copyMatch || finding.excerpt;
    const isRecordingConsent = finding.id.includes("law-recording-consent");
    const safeReplacement = /^waterproof$/i.test(excerpt) && !confirmedProductFacts(p).some((fact) =>
      findQuantities(fact.value, fact.label).some((quantity) => ["pressure", "ingress", "depth"].includes(quantity.metric)))
      ? "See the product specifications for operating conditions." : finding.options[0].preview;
    const fragment = (/^water-resistant$/i.test(safeReplacement) && /^waterproof$/i.test(excerpt)) || isRecordingConsent;
    const replaceFragment = fragment ||
      ("category" in finding && finding.category === "numeric_guard" && /^[\d.]+(?:–[\d.]+)?\s*(?:g|m|ATM|IP|hours|days|h)\b|^IP\w+$|^\d+-layer PCB$/i.test(safeReplacement));
    const normalized = normalizeGuardText(value);
    const replacementValue = replaceFragment && normalized.includes(excerpt)
      ? normalized.replaceAll(excerpt, safeReplacement)
      : safeReplacement;
    return [{
      id: finding.id,
      fieldKey,
      excerpt,
      reason: finding.reason,
      safeReplacement,
      replacementValue,
      ...(isRecordingConsent ? { fixLabel: "一键改回事先征得同意" } : {}),
    }];
  });
}

export function fixProductCopy(p: ProjectData, warningId: string) {
  const copy = p.productCopy;
  const warning = scanProductCopyGuard(p).find((item) => item.id === warningId);
  if (!copy || !warning) return;
  const next = { ...copy, bullets: [...copy.bullets] };
  writeProductField(next, warning.fieldKey, warning.replacementValue);
  if (scanProductCopyGuard({ ...p, productCopy: next }).some((item) => item.id === warningId)) {
    writeProductField(next, warning.fieldKey, warning.safeReplacement);
    if (scanProductCopyGuard({ ...p, productCopy: next }).some((item) => item.id === warningId)) {
      writeProductField(next, warning.fieldKey, "");
    }
  }
  next.userEditedFields = [...new Set([...(copy.userEditedFields ?? []), warning.fieldKey])];
  return { copy: next, warning };
}
