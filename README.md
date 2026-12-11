# OceanFlow 海洋数据工作台

双击即用 · 零环境依赖 · 数据不出本地

OceanFlow 将温盐剖面、流速观测、人工质控和 Excel 成果导出放在同一个离线工作台里，适合海上和现场网络不稳定时使用。

- [在线体验](https://shuoliver.github.io/oceanflow-workbench/)
- 操作演示视频（B站）： https://www.bilibili.com/video/BV1TKCvzMEW5/?share_source=copy_web&vd_source=13c45e154ce210f106d7710fe13f6669
- 技术博文：待补充

<!-- 截图预留：./assets/cover-workbench.png -->
<!-- 曲线操作演示预留：./assets/demo-curve-edit.gif -->

## 快速开始

1. 双击 `index.html`，建议使用桌面 Edge 或 Chrome。
2. 打开任一功能页，点击顶栏的「加载演示数据 (Demo)」。演示只载入当前工具。也可以在「工具中心」点击同一按钮，再选择要演示的工具。
3. 在「温盐报告数据处理」里，先选择「原始数据曲线（单表）」或「多潮次特征统计」，再加载该页签的演示。顶栏的「深海夜航模式」可切换界面主题。
4. 使用自有文件时，从对应模块的文件输入加载。关闭或刷新前请导出成果。导入连续采样原始文件和导入整点温盐报表使用不同入口。

## 适用流程

| 工具 | 可试用的合成样本 |
|---|---|
| 温盐报表 | 两站各 27 时次的温盐观测，核对起止时间后可导出 |
| 水文剖面 | 27 个 CTD 剖面，可复核剖面边界与分层选点 |
| ALEC3 海流 | 流速 CSV 与 CTD 标记工作簿，可完成时间匹配 |
| ALEC数据读取 | 48 条六通道 RAW 记录和参考 CSV |
| 曲线调整 | 27 时次的六层温度，表层含一个可拖拽修正的异常点 |
| 温盐报告数据处理 | 大潮单表曲线和大、中、小潮两站特征值统计 |
| 批量垂线平均 | 两站流速曲线，包含六层、三层和整时次空白 |

连续观测中的异常点会影响后续统计。工作台把自动划分与人工复核放在一起，现场人员可以依据仪器记录调整剖面边界或选点，再导出核对结果。

## 仓库文件

- `index.html`：可单独使用的工作台，包含界面、解析器、演示数据和模板。
- [架构说明](docs/ARCHITECTURE.md)和[数据格式](docs/DATA_FORMAT.md)。
- [发布与脱敏核对](docs/RELEASE_CHECKLIST.md)。
- `sample-data/`：合成样本、配套的 [CTD 标记工作簿](sample-data/demo_ctd_marked.xlsx)及两份通用 Excel 模板。

OceanFlow 自有代码采用 [MIT](LICENSE) 许可证。内嵌第三方组件沿用其原许可证，见 [第三方许可](docs/THIRD_PARTY_NOTICES.md)。
