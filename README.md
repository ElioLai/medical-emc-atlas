# Medical EMC Atlas — 医疗 EMC 跨标准解析与 3D 互动学习平台（v1）

**[English · Fork, run and translate](README.en.md)** · 点击页首 **English / 中文** 即可切换语言。离线单文件也包含两种语言。

聚焦现行核心医疗 EMC 标准体系（**`YY 9706.102—2021`** + **`IEC 60601-1-2 Ed 4.1`** + 配套现行基础/环境标准），通过**跨标准全景图、结构化规则与例外对照、Three.js 3D 互动实验室分层教学**帮助工程师与学习者快速掌握医疗器械 EMC 合规知识。

> **安全与版权原则**：本仓库为 Private-First 架构，**严禁提交任何原版标准 PDF 或整本扫描全文 Markdown**（`.gitignore` 已默认拦截 `*.pdf` 与 `parsed_raw/`）。原件 PDF 与一次性转档 Markdown 仅保存在私有 Google Drive。

## 架构设计（易维护、易升级）

```text
medical-emc-atlas/
├── data/                      # 单一数据源（前端直接消费，零重复拷贝）
│   ├── standards.json         # 标准台账（四档状态、采标关系、Drive 引用）
│   ├── relations.json         # 跨标准层级与引用关系图谱
│   ├── test-items.json        # 12 项核心 EMC 规则、适用条件、例外边界、L1–L3 分层教学
│   └── labs/                  # 3D 实验室数据驱动配置（组件解说、尺寸标尺、条款出处）
│       ├── chamber-3m.json    # 3m 半电波暗室（RE / RS）
│       └── esd-bench.json     # ESD 静电放电测试台（GB/T 17626.2—2018 图 4）
├── scripts/
│   ├── clean_watermark.py     # CMDE 扫描版 PDF 红通道一键去红章预处理工具
│   └── validate_data.mjs      # 数据完整性、条款溯源与防 OCR 错乱校验脚本
└── web/                       # Vite + React + TypeScript + Vanilla CSS + Three.js
```

### 如何低成本扩展（v2+）
1. **新增一份标准（如 `YY 9706.111` 细项或 `GB/T 18268` IVD）**：只需在 `data/standards.json` 新增一条元数据，在 `data/relations.json` 加一条引用边，在 `data/test-items.json` 更新对应规则并运行 `node scripts/validate_data.mjs`。
2. **新增一个 3D 互动实验场景（如传导发射 CE / LISN 或浪涌 Surge）**：
   - 在 `data/labs/` 新增场景 JSON 配置；
   - 在 `web/src/components/labs/` 新增对应 Three.js 构建模块并注册到 `sceneRegistry.ts`；
   - 在 `data/test-items.json` 中把对应测试项的 `labSceneId` 指向新场景即可自动打通联动！

## 本地开发与构建

```bash
# 1. 校验数据一致性与条款溯源
node scripts/validate_data.mjs

# 2. 启动前端开发服务
cd web && npm install && npm run dev

# 3. 构建静态产物（含单文件离线模式）
cd web && npm run build
```
