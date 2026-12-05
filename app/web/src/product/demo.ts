import productSheet from "../../../../product_materials/PulseRing_X1/PulseRing_X1_产品说明_v1.2.md?raw";
import specSheet from "../../../../product_materials/PulseRing_X1/PulseRing_X1_硬件规格表_EVT3.csv?raw";
import engineeringNotes from "../../../../product_materials/PulseRing_X1/功耗与协议调试工程笔记.txt?raw";
import type { FactItem, SourceFile } from "../mock/store";
import { extractProductFacts } from "./facts";

export const demoPosterLayout = "minimal-spec";

export const demoSources: SourceFile[] = [
  { id: "s1", name: "PulseRing_X1_产品说明_v1.2.md", size: "2.0 KB", type: "MD", content: productSheet, status: "parsed" },
  { id: "s3", name: "PulseRing_X1_硬件规格表_EVT3.csv", size: "1.3 KB", type: "CSV", content: specSheet, status: "parsed" },
  { id: "s4", name: "功耗与协议调试工程笔记.txt", size: "1.3 KB", type: "TXT", content: engineeringNotes, status: "parsed" },
  {
    id: "s2", name: "中文预热营销初稿.docx", size: "1.3 KB", type: "DOCX", status: "parsed",
    content: `PulseRing X1 海外众筹预热文案初稿（市场部 V0.3，待出海审校）

PulseRing X1：72 小时全天续航，行业领先能效，医疗级睡眠监测，已获 FDA 认证。

自研高密度堆料主板，极限压榨功耗，戴上就忘了它的存在，真正做到零订阅费无焦虑佩戴。

航天级钛合金超薄 2.0 mm 机身，5 ATM 防水，洗手游泳全天候陪伴。

支持 Apple Health 双向同步，开箱即用，搭配便携无线充电仓轻松满足长途出行。`,
  },
  {
    id: "s5", name: "PulseRing_X1_认证清单.pdf", size: "162.8 KB", type: "PDF", status: "parsed",
    content: `PulseRing X1 海外认证与测试进度清单（EVT3）

FCC Part 15C 蓝牙射频预扫已通过，正式认证排期中。
RoHS / REACH 材料 BOM 核查通过，第三方整机化学测试随量产首批完成。
ISO 22810 / 5 ATM 浅水测试通过，排除深潜与桑拿蒸汽场景。
标准工况续航测试实验室排期中，DVT 温箱测试完成后方可公布具体天数。
PulseRing X1 是一般健康与运动穿戴产品，非医疗器械。尚未提交 FDA 510(k) 医疗器械注册申请，未获得 FDA 认证或批准。`,
  },
];

const specs = [
  ["PCB 结构", "定制 6 层主板", "主板,自研 6 层高密度 PCB"],
  ["外壳材质", "航天级钛合金 + PVD 镀层", "外壳材质,航天级钛合金 + PVD 镀层"],
  ["防水等级", "5 ATM（浅水泳池测试通过）", "防水等级,5 ATM"],
  ["固件说明", "暂不开源", "调试接口,UART"],
  ["标准工况续航", "标准工况实验室实测中", "电池续航,"],
];

export const demoFacts: FactItem[] = [
  ...extractProductFacts(demoSources)
    .filter((fact) => fact.kind === "conflict")
    .sort((a, b) => Number(b.label === "机身重量冲突") - Number(a.label === "机身重量冲突"))
    .map((fact) => {
      for (const option of fact.options ?? []) {
        if (option.recommended) option.label = fact.label === "机身重量冲突"
          ? "3.6 g（9 号指围）"
          : "照实写：上市支持导出，双向同步计划中";
      }
      return fact;
    }),
  ...specs.map(([label, value, prefix], i): FactItem => ({
    id: "demo-spec-" + i, label, value, source: demoSources[1].name,
    quote: specSheet.split(/\r?\n/).find((line) => line.startsWith(prefix)), status: "confirmed",
  })),
  ...[
    ["全天候医疗级心电预警", "资料里没有医疗器械认证"],
    ["行业领先全天续航", "资料里没有竞品对比或标准工况的续航实测"],
  ].map(([label, why], i): FactItem => ({
    id: "demo-claim-" + i, kind: "unverified_claim", label, value: label, source: "工作台演示宣称", why, status: "pending",
  })),
];
