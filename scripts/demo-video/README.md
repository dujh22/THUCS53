# 网站功能演示视频

录制 THUCS53 站点（<https://dujh22.github.io/THUCS53/>）的自动演示视频。
成片：`output/THUCS53-网站功能演示.mp4`（1920×1080 · 30fps · 3 分 14 秒，无音频）。

## 原理

用 Playwright 驱动无头 Chromium 按分镜访问**线上站点**，通过 CDP 截屏流（JPEG 95）取帧，再用 ffmpeg 合成 x264。
页面内注入一层 HUD 绘制模拟光标、点击涟漪、字幕条与进度条（`hud-init.js`）；手势库（`lib.js`）提供平滑移动、
缓动滚动，以及"点击后页面加载卡住时直接导航"的兜底。站点的滚动渐显动画需要真实逐段滚动才能触发，脚本已处理。

## 依赖

- Node.js + 全局安装的 Playwright（`npm i -g playwright && npx playwright install chromium`）
- ffmpeg、Python 3（仅 `splice.py` / `frame_at.py` 需要）

## 重新录制

```bash
export NODE_PATH=$(npm root -g)   # 让脚本能 require 全局安装的 playwright
node record.js                    # 全部场景 → work/frames/（约 4 分钟）
node cards.js                     # 片头 / 片尾卡 → output/cards/
./assemble.sh                     # 合成 → output/THUCS53-网站功能演示.mp4
```

只跑部分场景：`node record.js 1,2,6`。
分镜在 `record.js` 的 `SCENES` 数组里，每项含字幕（`k` 栏目 / `t` 说明）、预估时长（`est`）和操作（`run`）。

## 文件

| 文件 | 作用 |
|---|---|
| `record.js` | 分镜与录制入口 |
| `lib.js` | 录制器（CDP 截屏流、按帧落盘时间日志）与手势库 |
| `hud-init.js` | 页面内叠加层：光标、涟漪、字幕、进度条（跨页面导航保持状态） |
| `cards.js` | 生成片头 / 片尾卡，配色取自站点 `extra.css` |
| `assemble.sh` | 帧序列 → 成片（BT.709 色彩归一化、片头片尾交叉淡入淡出） |
| `splice.py` | 局部补录后按时间段拼接帧序列 |
| `frame_at.py` | 查询某一时间点对应的帧文件 |
| `output/` | 成片与片头 / 片尾卡 |

`work/`（帧与中间编码，每次录制约 1 GB）已在本目录 `.gitignore` 中忽略。

## 注意

- 线上搜索对**中文查询无结果**（默认分词器丢弃 CJK 词元），搜索演示用的是 `INFO`；修复中文搜索后可改用中文关键词。
- 场景「班级成员通讯录」会滚动展示含手机号、学号的表格，对外发布前视需要剪掉或打码。
- 录制依赖线上页面的 DOM 结构（Material for MkDocs 9.7）。升级主题或调整导航文字后，`record.js` 中的选择器可能需要更新。
