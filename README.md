# OceanFlow 海洋数据工作台

双击即用 · 零环境依赖 · 数据不出本地

OceanFlow 将温盐剖面、流速观测、人工质控和 Excel 成果导出放在同一个离线工作台里，适合海上和现场网络不稳定时使用。

- [在线体验](https://shuoliver.github.io/oceanflow-workbench/)（GitHub Pages 启用后可用）
- 操作演示视频（B站）：待补充
- 技术博文：待补充

<!-- 截图预留：./assets/cover-workbench.png -->
<!-- 曲线操作演示预留：./assets/demo-curve-edit.gif -->

## 快速开始

1. 双击 `index.html`，建议使用桌面 Edge 或 Chrome。
2. 点击顶栏的「加载演示数据 (Demo)」。页面会载入 **ST-01** 的 27 个 CTD 剖面，完成海流的 CTD 时间匹配，再打开水文剖面页。
3. 在「水文剖面」查看温盐剖面和分层成果。在「ALEC3 海流」查看匹配状态或下载 step3。点击「深海夜航模式」切换主题，再点「日间模式」可恢复。
4. 使用自有文件时，从对应模块的文件输入加载。关闭或刷新前请导出成果。导入连续采样原始文件和导入整点温盐报表使用不同入口。

## 适用流程

| 工作 | 对应工具 |
|---|---|
| 识别原始 CTD 剖面、人工核对边界和分层 | 水文剖面 |
| 转换 INFINITY AEM-USB 六通道 RAW | ALEC数据读取 |
| 将流速分量与 CTD 标记数据按时间匹配 | ALEC3 海流 |
| 交互式拖拽修订曲线、审核并复制 | 曲线调整 |
| 生成温盐报表及统计各潮次特征值 | 温盐报表、温盐报告数据处理 |

连续观测中的异常点会影响后续统计。工作台把自动划分与人工复核放在一起，现场人员可以依据仪器记录调整剖面边界或选点，再导出核对结果。

## 仓库文件

- `index.html`：可单独使用的工作台，包含界面、解析器、演示数据和模板。
- [架构说明](docs/ARCHITECTURE.md)和[数据格式](docs/DATA_FORMAT.md)。
- [发布与脱敏核对](docs/RELEASE_CHECKLIST.md)。
- `sample-data/`：合成样本、配套的 [CTD 标记工作簿](sample-data/demo_ctd_marked.xlsx)及两份通用 Excel 模板。

OceanFlow 自有代码采用 [MIT](LICENSE) 许可证。内嵌第三方组件沿用其原许可证，见 [第三方许可](docs/THIRD_PARTY_NOTICES.md)。
