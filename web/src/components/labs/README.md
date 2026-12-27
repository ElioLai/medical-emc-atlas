# 3D 设备外观维护

每个实验室创建一个 [`LabAssets`](assets.ts)。场景在 `build*.ts` 中传入尺寸、朝向和位置，表面图案由共用部件生成。改外观时可以从下表直接找到对应文件。

| 想调整的细节 | 修改入口 | 复用范围 |
| --- | --- | --- |
| 金属板的拉丝、板缝、紧固件 | [metalPanel.ts](metalPanel.ts) 的 `createMetalPanel` | 暗室地板、参考地平面、参考墙、水平和垂直耦合板 |
| 样品主机的面框、提手、铭牌、机柜 | [devicePanels.ts](devicePanels.ts) 的 `paintDevicePanel` | 五个实验室的台式和落地式样品 |
| 旋钮、插座、螺钉、散热槽、配色 | [surfaceAtlas.ts](surfaceAtlas.ts) 的 `panelTools` 和 `equipment` | 主机和使用这些部件的测试仪器 |
| 机壳的表面质感和圆角 | [surfaceAtlas.ts](surfaceAtlas.ts) 的 `applyCaseFinish` 与 [lighting.ts](lighting.ts) 的 `mouldedCase` | 主机和采用 `'case'` 的仪器外壳 |
| 测试仪器独有的面板 | [instrumentAtlas.ts](instrumentAtlas.ts)、[benchInstruments.ts](benchInstruments.ts)、[magneticSurfaces.ts](magneticSurfaces.ts) | 网络、耦合夹、静电枪、天线、发生器、接收机、线圈和探头 |

## 一块金属板的两种用法

- `assets.plate(size)` 让一张纹理覆盖整块板。最薄的轴决定板面方向，窄边只取金属底色。接收地面阴影和标记地面轮廓用 `assets.ground(size)`。
- [3 米暗室](buildChamber3m.ts) 的 `assets.ground(size, gridSpan / gridDivisions)` 按原网格间距从中心平铺纹理。改变铺设范围无需逐块创建网格。每个场景中的板共用一张纹理，单独控制各自的高亮。
- 贴图中的坐标以像素计。试验尺寸、设备位置、放电目标、接线和运动保留在各自场景中。圆角只用于以原点为中心、每面未细分的盒形外壳。

改完后可轮流聚焦暗室与传导发射的主机，检查两个朝向的正面和侧面。再比较静电放电的水平板、竖板和暗室地板，确认板缝与紧固件都落在板面上。

## 模拟手接线细节

EFT、CS 和 CE 的局部示意共用 [接线选项](../hand/rules.ts) 和 [模型](../hand/parts.ts)。每条支路的标注、聚焦点和接线顺序使用相同的节点编号。主机屏幕、支架和底板复用实验室外观。底板使用 `createPanelTexture(false)`，因为细节模型已经画出了螺钉。

进入细节时[临时复用原画布](../hand/sharedCanvas.ts)，停止原场景的绘制，退出时恢复原视角。局部坐标只用于说明连接关系。接线待确认，保留界面上的提示。用 `npm --prefix web run test:hand` 检查支路显示、线端连接和绝缘层间隙。此检查仅验证模型。
