# Medical EMC Atlas — 医疗 EMC 跨标准解析与 3D 互动学习平台（v1.10.1）

> [!IMPORTANT]
> **[MIT + Commons Clause 1.0](LICENSE)**
>
> 个人和企业均可免费使用、修改和分享。**禁止直接转售或换名出售**，也不得对价值全部或主要来自本软件功能的产品或服务收费。可以集成到有独立价值的商业产品中，前提是其价值并非全部或主要来自本软件。分发副本或实质性部分时，请保留版权声明和完整许可（含 Commons Clause）。
>
> Free to use, modify and share, including for internal business use. **No direct resale or rebranding for sale.** You may integrate this software into commercial products, but you may not charge for products or services whose value derives entirely or substantially from its functionality. Include the copyright and full license notices, including the Commons Clause, in copies or substantial portions.

**[English · Fork, run and translate](README.en.md)** · 点击页首 **English / 中文** 即可切换语言。离线单文件也包含两种语言。

聚焦现行核心医疗 EMC 标准体系（**`YY 9706.102—2021`** + **`IEC 60601-1-2 Ed 4.1`** + 配套现行基础/环境标准），通过**跨标准全景图、结构化规则与例外对照、Three.js 3D 互动实验室分层教学**帮助工程师与学习者快速掌握医疗器械 EMC 合规知识。

> **安全与版权原则**：本仓库为 Private-First 架构，**严禁提交任何原版标准 PDF 或整本扫描全文 Markdown**（`.gitignore` 已默认拦截 `*.pdf` 与 `parsed_raw/`）。原件 PDF 与一次性转档 Markdown 仅保存在私有 Google Drive。

[更新日志](CHANGELOG.md) · v1.10.1 修订了 EMC 试验参数、适用条件和条款引用。

## 浏览实验室和查表

- **CE 网口传导发射**在「测试目录」中与「CE 电源口传导发射」并列。选择网口查看网线、非对称人工网络、通信对端和接收机。点「表 7 限值」可切换 A 类与 B 类、输入频率或拖动游标。规则页可搜「信号口」「网口」「AAN」或「ISN」。网址或离线文件地址加 `#ce-lan` 可直达演示。
- **网口适用性**按端口用途、预期线缆和产品引用的标准版本评估。`CISPR 11:2024` 表 7 及引用条款已对照 IEC CMV 原版核实，GB 4824—2025 中文原版与 CISPR 32 原版仍标为「待核原版」。[出处、条款与核对范围](docs/ce-lan.md)列出限值和方法的来源。
- **EFT 和 CS 接线**可用 `#eft` 和 `#cs` 直达。EFT 的黑色信号线从辅助设备穿夹接到 EUT，青色同轴线从发生器接到夹板。CS 双端口示例中，两只 CDN 落在参考地平面上，0.10 m 绝缘垫支撑 EUT。L2 显示的 0.20 m 是机壳投影到 CDN 的水平净距。参见[布置与核对记录](docs/immunity-wiring.md)。
- 进入实验室时先看动画。点左上「测试目录」切换测试，点右下「组件解说」查看当前组件的作用、核对状态、条款和实时演示参数。桌面端可以同时打开两栏，再点相同按钮或按 `Esc` 收起。
- 在 EFT、CS 或 CE 电源口的播放栏点「模拟手接线」（手机上为「模拟手」）。紫色斜纹标出金属箔，EUT 铭牌标出样品主机。可切换标准和连接对象，点接线节点放大，点「返回试验布置」回到原视角。**接线待确认 · 非比例**，此示意仅供讨论，不能据此搭台。
- 拖动旋转，双指或滚轮缩放。点场景中的设备或底部组件名称切换组件，点解说标题旁的聚焦图标查看细节。播放栏可以暂停、调速、缩放和重置视角。点右上双箭头放大场景，再点一次或按 `Esc` 返回。
- 打开「组件解说」后，L1 入门介绍组件作用，L2 布置对照尺寸，**L3 原理**按「通俗理解 → 物理机制 → 标准依据」逐层讲解。点动画中的组件标注，解说会跟着切换。
- **L4 整改**覆盖 13 项测试。选择故障现象，回看动画中的相关环节，再根据观测证据比较可能原因、改动和复测方法。案例和简化模型仅供学习，不能据此判定合规或直接修改设备。外部参考资料需联网打开。
- 手机上点「解说」可边看动画边读 L3 和 L4，也可展开阅读。目录或底部面板遮住场景时动画暂停，收起后按原状态继续。横屏时操作栏移到右侧。
- 在规则详情中，可用方向键切换 L1–L4，按 `Home` 或 `End` 跳到首尾。手机上的标准详情可直接返回当前选中的标准卡片。

## 安装与离线使用

用浏览器打开[医疗 EMC 图谱](https://eliolai.github.io/medical-emc-atlas/)，点击页首「安装」。支持直接安装的浏览器会显示「安装应用」，也可以使用浏览器菜单。

- Android、Windows 和其他桌面设备可在 Chrome 或 Edge 中找「安装应用」或「添加到主屏幕」。
- iPhone 和 iPad 在 Safari 中点「分享」→「添加到主屏幕」。如果出现「作为网页 App 打开」，请开启。
- Mac 在 Safari 中点「分享」→「添加到程序坞」。

首次安装后，**联网从桌面图标打开一次**，在页首「应用」中确认「离线可用」。查表、标准全景和五个 3D 实验室都包含中英文。3D 画面需要 WebGL，不支持时仍能查看解说。浏览器回收存储或清除站点数据后需重新联网缓存。

应用启动、恢复联网或长时间离开后返回时会检查更新，也可手动检查。看到「更新」后，可在演示结束时选择「刷新使用新版」，也可以关闭所有窗口后再打开。离线时请留意面板中的数据更新日期。

在允许本地存储时，当前浏览器或应用会记住实验模式、样品形态、选中组件、解说层级、规则筛选和标准卡片。重新打开或刷新时先显示实验室动画，打开解说后再恢复学习层级。搜索词、侧栏开合和场景放大状态不会保存。学习位置不跨设备同步。

## 架构设计（易维护、易升级）

```text
medical-emc-atlas/
├── data/                      # 单一数据源（前端直接消费，零重复拷贝）
│   ├── standards.json         # 标准台账（四档状态、采标关系、Drive 引用）
│   ├── relations.json         # 跨标准层级与引用关系图谱
│   ├── test-items.json        # 13 项核心 EMC 规则、适用条件、例外边界、L1–L3 分层教学
│   └── labs/                        # 3D 实验室数据驱动配置（组件解说、尺寸标尺、条款出处）
│       ├── chamber-3m.json          # 3m 半电波暗室（RE / RE-HF / RS / 无线近场）
│       ├── esd-bench.json           # ESD 静电放电测试台（GB/T 17626.2—2018 图 4/5）
│       ├── ce-power-bench.json      # 屏蔽室传导发射与电源质量（CE / 谐波 / 闪烁）
│       ├── conducted-immunity-bench.json # 传导抗扰度综合台（EFT / Surge / CS / Dips）
│       └── magnetic-lab.json        # 磁场抗扰度（PFMF / 近场磁场）
├── scripts/
│   ├── clean_watermark.py           # CMDE 扫描版 PDF 红通道一键去红章预处理工具
│   └── validate_data.mjs            # 数据完整性、条款溯源与防 OCR 错乱校验脚本
└── web/                             # Vite + React + TypeScript + Vanilla CSS + Three.js
```

### 如何低成本扩展（v2+）
1. **新增一份标准（如 `GB/T 18268` IVD 或新换版基础标准）**：只需在 `data/standards.json` 新增一条元数据，在 `data/relations.json` 加一条引用边，在 `data/test-items.json` 更新对应规则并运行 `node scripts/validate_data.mjs`。
2. **新增一个 3D 互动实验场景（如专用患者耦合或现场大型设备布置）**：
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
npm --prefix web run test:lan
npm --prefix web run test:immunity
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
