# Medical EMC Atlas — 医疗 EMC 跨标准解析与 3D 互动学习平台（v1.7）

**[English · Fork, run and translate](README.en.md)** · 点击页首 **English / 中文** 即可切换语言。离线单文件也包含两种语言。

聚焦现行核心医疗 EMC 标准体系（**`YY 9706.102—2021`** + **`IEC 60601-1-2 Ed 4.1`** + 配套现行基础/环境标准），通过**跨标准全景图、结构化规则与例外对照、Three.js 3D 互动实验室分层教学**帮助工程师与学习者快速掌握医疗器械 EMC 合规知识。

> **安全与版权原则**：本仓库为 Private-First 架构，**严禁提交任何原版标准 PDF 或整本扫描全文 Markdown**（`.gitignore` 已默认拦截 `*.pdf` 与 `parsed_raw/`）。原件 PDF 与一次性转档 Markdown 仅保存在私有 Google Drive。

## 浏览实验室和查表

- 在桌面端，点场景标题两侧的侧栏按钮，分别收起测试目录和组件解说。点双箭头放大场景，再点一次或按 `Esc` 返回。切换布局会保留原有视角和播放状态。
- 在手机上，从底栏切换实验室、查表、标准和核对。横滑快捷栏可直接选择测试，点「全部」可按实验室查找。点「解说」查看当前组件，点「回到场景」继续操作。
- 在规则详情中，可用方向键切换 L1–L3，按 `Home` 或 `End` 跳到首尾。手机上的标准详情可直接返回当前选中的标准卡片。

## 安装与离线使用

用浏览器打开[医疗 EMC 图谱](https://eliolai.github.io/medical-emc-atlas/)，点击页首「安装」。支持直接安装的浏览器会显示「安装应用」，也可以使用浏览器菜单。

- Android、Windows 和其他桌面设备可在 Chrome 或 Edge 中找「安装应用」或「添加到主屏幕」。
- iPhone 和 iPad 在 Safari 中点「分享」→「添加到主屏幕」。如果出现「作为网页 App 打开」，请开启。
- Mac 在 Safari 中点「分享」→「添加到程序坞」。

首次安装后，**联网从桌面图标打开一次**，在页首「应用」中确认「离线可用」。查表、标准全景和五个 3D 实验室都包含中英文。3D 画面需要 WebGL，不支持时仍能查看解说。浏览器回收存储或清除站点数据后需重新联网缓存。

应用启动、恢复联网或长时间离开后返回时会检查更新，也可手动检查。看到「更新」后，可在演示结束时选择「刷新使用新版」，也可以关闭所有窗口后再打开。离线时请留意面板中的数据更新日期。

在允许本地存储时，当前浏览器或应用会记住页面、侧栏开合、实验模式、样品形态、选中组件、解说层级、规则筛选和标准卡片。搜索词和场景放大状态不会保存。学习位置不跨设备同步。

## 架构设计（易维护、易升级）

```text
medical-emc-atlas/
├── data/                      # 单一数据源（前端直接消费，零重复拷贝）
│   ├── standards.json         # 标准台账（四档状态、采标关系、Drive 引用）
│   ├── relations.json         # 跨标准层级与引用关系图谱
│   ├── test-items.json        # 13 项核心 EMC 规则、适用条件、例外边界、L1–L3 分层教学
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

node scripts/validate_en.mjs

# 2. 在仓库根目录安装依赖，启动前端开发服务
npm --prefix web ci
npm --prefix web run dev
```

生产构建自动生成安装清单、图标和版本化离线缓存。开发服务不注册 Service Worker。默认部署在站点根目录，子目录部署需在构建前设置 `BASE_PATH`，例如 `/medical-emc-atlas/`。用 HTTPS 或 localhost 测试安装与离线功能。

使用 PowerShell 7 分别构建 PWA 和可直接打开的单文件，并校验两份产物。

```powershell
npm --prefix web run build
$env:SINGLE_FILE = 'true'
npm --prefix web run build
Remove-Item Env:SINGLE_FILE
node scripts/validate_pwa.mjs
```

PWA 发布整个 `web/dist/`。单文件只需复制 `web/dist-single/index.html`，它不注册 Service Worker，也不会自动更新。
