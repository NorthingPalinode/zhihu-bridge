# RingConn / 玖智科技（Shenzhen Ninenovo Technology Limited）官方原件溯源清单

> **真实性声明**：本目录中的官方 PDF 均为**未经篡改的官方一手原件**，直接从美国 FDA 官网（`accessdata.fda.gov`）与 RingConn 官网（`ringconn.com` / 官方 Shopify CDN）下载保存；同时明确标注了一份额外的「模拟内部待审广告初稿」`.docx`，仅用于演示系统如何用官方原件 PDF 核查广告初稿中的违规宣称。

## 1. 官方一手原件（100% 官方发布原文件）

| 文件名 | 发布机构 | 原始下载 URL | 大小 | SHA-256 | 解析状态 |
|---|---|---|---|---|---|
| `FDA_510k_K260490_Ninenovo_RingConn_Official.pdf` | U.S. Food & Drug Administration (FDA CDRH) | `https://www.accessdata.fda.gov/cdrh_docs/pdf26/K260490.pdf` | 605.6 KB | `a9a770bfbecffee00fca24d7c535c83247f2c7a74ed3376fbe1b2fb9654cbebc` | 可直接解析（24,017 字符） |
| `RingConn_Official_Regulatory_Compliance.pdf` | Shenzhen Ninenovo Technology Limited（RingConn 官网 `https://ringconn.com/pages/user-manual` 直链） | `https://cdn.shopify.com/s/files/1/0850/1769/0420/files/RingConn_regulatory.pdf?v=1741142113` | 1001.8 KB | `15ab2d9539dfc7fdf0fb7db320fc3ce4cf6457fd1a4c11a52b1b7723ccdd02f4` | 可直接解析（20,771 字符） |

### 关于 RingConn 官方“白皮书 / 说明书”的补充说明
- RingConn 官网并未公开发布名为“产品白皮书”的独立 PDF 文档；官网 [User Manual Portal](https://ringconn.com/pages/user-manual) 公开提供的是 `RingConn Gen 2 Instruction Manual` 与 `Quick Guide` PDF（例如 `https://cdn.shopify.com/s/files/1/0850/1769/0420/files/RingConn_Gen_2_Manual_instruction_English_fd3d70fc-e534-42bb-b28a-9f988af63faa.pdf?v=1735012451`），但该组印刷排版 PDF 的文字已全部转曲（无文本层，纯文本解析器提取为 0 字符）。
- 因此本工作台内置的两份官方原件均精选自**带完整文本层、可直接被后端 `pypdf/pdfplumber` 逐字抽取与溯源**的官方公开文件（美国 FDA 510(k) Summary `K260490` 原件 + RingConn 官网 `RingConn_regulatory.pdf` 原件）。

## 2. 模拟内部待审广告初稿（明确标明非官方原件）

| 文件名 | 属性 | 用途 |
|---|---|---|
| `【模拟待审广告初稿】出海预热营销文案_非官方原件.docx` | **模拟内部广告初稿（非官方）** | 故意包含“FDA 全面认证医疗级诊断 / 免处方 / 含充电盒 IP68 / 全球第一”等出海广告常见越界宣称，用于在工作台中与上方两份官方原件对照，触发实时事实冲突与合规拦截。 |
