# 发布与脱敏核对

| 核对项 | 发布内容 |
|---|---|
| 项目标识 | 界面示例和报表命名使用 OceanFlow 教学航次 |
| 站号 | 模板文字及绘图文本框使用 ST-01 至 ST-14 |
| 模板 | 两份 Excel 清空历史数据缓存、旧署名、作者信息和打印机二进制设置 |
| 演示 | 顶栏按钮载入虚拟站 ST-01 的 27 个剖面和配对海流 |
| CTD 样本 | 页面与样本目录均使用 demo_ctd_marked.xlsx，工作簿不含作者和最后修改者属性 |
| 主题 | 顶栏可切换深海夜航模式和日间模式 |
| 分发 | 页面可脱离仓库目录单独在离线浏览器中打开 |

发布前核对压缩包内容与拟提交文件一致。GitHub 目标为 `shuoliver/oceanflow-workbench`。仓库建立并推送 `main` 后，可在 Settings → Pages 选择 Deploy from a branch，分支选 `main`，目录选 `/ (root)`。部署就绪后访问 [OceanFlow](https://shuoliver.github.io/oceanflow-workbench/)。

从已解压的发布目录手动推送到一个空仓库时，可执行：

```sh
git init -b main
git add index.html README.md LICENSE docs sample-data .nojekyll
git commit -m "Release OceanFlow offline workbench"
git remote add origin https://github.com/shuoliver/oceanflow-workbench.git
git push -u origin main
```
