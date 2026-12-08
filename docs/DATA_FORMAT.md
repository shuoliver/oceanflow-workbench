# 数据格式

## CTD 剖面

`sample-data/demo_ctd_station01.csv` 是 UTF-8、逗号分隔的 RBR 风格样本。首行是字段名，时间使用 `YYYY-MM-DD HH:mm:ss.SSS`。主要字段为 `Time`、`Temperature`、`Depth`、`Salinity`。样本还附带 `Conductivity`、`Pressure`、`Sea pressure`、`Turbidity`、`Speed of sound`、`Specific conductivity` 和 `Density anomaly`。

模块根据稳定浅水段和完整的下放、上提周期识别剖面。水深决定采样层位：不超过 1 m 时取 0.6H，超过 1 m 到 5 m 时取表层、0.6H 和底层，超过 5 m 时取表层、0.2H、0.4H、0.6H、0.8H 和底层。表层及底层目标可结合现场样本核对。标记数据 Excel 含 `Time`、`Depth`、`flag` 和 `level`，可用于海流时间匹配。

## ALEC3 海流

样本 `demo_alec3_current.csv` 为 UTF-8，`[Item]` 后的一行是表头，之后为逗号分隔的观测。相同内容另存为 `demo_alec3_current.txt`。文件选择器使用 CSV 版本。

| 字段 | 含义 |
|---|---|
| `Meas date` | 仪器本地日历时间，示例 `2024/01/01 07:00:00` |
| `Velo.-EW[cm/sec]` | 东向流速分量 |
| `Velo.-NS[cm/sec]` | 北向流速分量 |
| `Velo.[cm/sec]`、`Dir.[deg]` | 合成样本的流速、从北顺时针的流向 |
| `Temp.[degC]` | 水温 |

ALEC3 可使用水文剖面模块导出的 CTD 标记工作簿配对。Demo 含同源派生文件 `demo_ctd_marked.xlsx`，演示记录在每个剖面采样窗口内相隔 5 秒，跨窗口存在间隔。另有独立的「ALEC数据读取」入口处理 AEM-USB 六通道 RAW，导出的 CSV 可作为后续海流处理输入。

## 演示数据与模板

CTD 和 ALEC3 样本的虚拟站位、采样间隔及人工异常点见 `demo_metadata.json`。以下样本也全部合成。

- `ST-01-demo-rbr.xlsx`、`ST-02-demo-rbr.xlsx` 各含 27 个整点，分别提供温度、盐度和浊度工作表。
- `demo_大潮温度报表.xlsx`、`demo_中潮温度报表.xlsx`、`demo_小潮温度报表.xlsx` 使用 `fortu` 底表，供单潮次编辑和三潮次统计。
- `demo_curve_temperature.tsv` 含六层温度，16:00 表层额外加了 1.6 ℃，可在曲线页练习拖拽修正。
- 文件名包含「曲线」的两个工作簿以「报表」工作表提供分层流向、流速，平均结果写入「1」工作表。
- `demo_infinity_aem_usb.raw` 含 48 条六通道观测。参考 CSV 由同一组合成记录预先换算生成，用于试用逐行对照功能。

`template_standard.xlsx` 是温盐报表通用模板，`template_feature_statistics.xlsx` 用于潮次特征值统计。两份模板保有表头、单元格坐标、公式和图表结构。
