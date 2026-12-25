# 素材与替换指南

## 1. 目录结构

```text
public/assets/
├── artifacts/
│   └── taoding/
│       ├── artifact.webp      # 主图 759×746，透明底
│       ├── detail-01.webp     # 器身与圆腹，640×480
│       ├── detail-02.webp     # 鱼鳍形足与陶裂，640×480
│       └── （待接入）digital-human.mp4 / poster.webp / subtitle.vtt
├── series/                    # 系列抽屉中其他四件的缩略图
│   ├── yucong.webp
│   ├── taogui.webp
│   ├── qibei.webp
│   └── caihu.svg
├── brand/
│   ├── logo-light.png
│   ├── logo-dark.png
│   ├── logo-gold.png
│   ├── logo-ochre.png
│   ├── og-image.jpg           # 1200×630，鱼鳍形足陶鼎专用分享图
│   └── app-icon-192.png / 512.png / apple-touch-icon.png
├── patterns/
│   ├── pattern-01.svg
│   ├── pattern-02.svg
│   ├── pattern-03.svg
│   ├── pattern-04.svg
│   └── pattern-05.svg         # 鱼鳍形足陶鼎专用陶裂 / 鱼鳍纹样
└── textures/
    ├── earth.webp
    ├── grain.jpg
    └── paper.webp
```

`docs/source/` 保存项目方原始文件与研究摘录：

```text
docs/source/
├── 鱼鳍形足陶鼎-原图.png
├── 鱼鳍形足陶鼎-项目研究资料.md
├── 提供的文物档案（实为彩绘贯耳壶）.docx   # 仅留档溯源，未用于本页正文
├── logo-original.png
└── fonts/
    ├── Huiwen-mincho.otf
    └── README.md
```

## 2. 器物图像

### 2.1 实物主图

- 源文件：`docs/source/鱼鳍形足陶鼎-原图.png`，759×746，RGBA，已有透明背景。
- 交付图：`public/assets/artifacts/taoding/artifact.webp`，759×746。
- 处理：沿透明边界裁切后加 18px 安全边距（最终保持原透明画幅）并转 WebP；没有改色、没有重绘、没有填补缺损。
- 原图透明边界为 `(16, 9, 755, 737)`；主图保留整器、三足与陶裂 / 修复痕迹。
- 器物为宽体圆鼎，首页不使用嵌玉漆杯的窄长展签比例；手机端六档宽度保持完整。

### 2.2 局部图

两张局部图都来自同一张原图，只做 4:3 裁切与等比缩放：

| 文件 | 裁切区域（原图坐标） | 内容 |
| --- | --- | --- |
| `detail-01.webp` | `(16, 9, 755, 563)` → 640×480 | 器身、圆腹、三足上部与陶裂 |
| `detail-02.webp` | `(16, 183, 755, 737)` → 640×480 | 鱼鳍形足、陶裂与修复痕迹 |

如需新增局部：放入 `public/assets/artifacts/taoding/`，在 `taoding.json` 的 `sections[].details[]` 中添加 `src`、`title`、`caption`、`alt`。图片查看器会自动提供放大、拖动和键盘关闭。

### 2.3 数字人口播（待接入）

项目方尚未提供成片、封面、字幕与完整口播文稿；当前 `ip.status = "reserved"`，页面只显示占位屏，不请求视频资源。收到材料后放到：

```text
public/assets/artifacts/taoding/digital-human.mp4
public/assets/artifacts/taoding/poster.webp
public/assets/artifacts/taoding/subtitle.vtt
```

接入步骤见 [IP-VIDEO-SLOT.md](IP-VIDEO-SLOT.md)。

## 3. 原创图形

- **`pattern-05.svg`**：本项目原创的陶裂 / 鱼鳍背景纹样；使用墨金折线与少量陶土橙点，不作为考古纹样复原。
- **`TaodingFormDiagram`**：在项目方实物图上标记圆腹、鱼鳍形足与陶裂 / 修复；标注「形态示意 · 非考古测绘」。
- **`TaodingFireDiagram`**：以同一张实物图的局部说明三足间生火加热；标注「功能示意 · 非考古测绘」。
- **`TaodingCrackDiagram`**：以不规则裂纹与重复纹理表达 D13 陶裂到 IP 细节的研究转译；标注「研究示意 · 非考古测绘」。
- 这三张图均为本项目原创设计，不替代考古测绘、实测剖面、逐足定位或完整复原方案；也不构成对器物表面原有装饰的学术定名。

## 4. 品牌与图形

- 「良渚灵韵」字标沿用项目方提供的原始标识；四个版本由 Alpha 通道重着色，未改字形。
- 方形圆环标记用于入口箭头、播放钮、关闭按钮、时间轴节点、应用图标与信笺方印。
- 页签、档案目录、按钮、弹层与系列抽屉沿用前三站最终定稿的组件语言。
- 鱼鳍形足陶鼎的器物强调色为 `#A6613F`（设计取值，命名「陶土橙」）；来自项目论文的鼎禾角色配色，不要把它当作官方发布的精确色值。

## 5. 纹理

- 夯土、纸张、颗粒沿用系列最终定稿；全部在 `public/assets/textures/` 本地加载。
- 不引入外部纹理或网络图片。

## 6. 系列缩略图

- 本站系列抽屉中的其他四件使用 `public/assets/series/` 下缩略图；当前鱼鳍形足陶鼎使用本站的 `artifact.webp`。
- 如果未来其他器物也有独立专题站，只改 `src/data/series.ts` 的 `externalUrl` 与缩略图，不影响本器物数据与记忆隔离。

## 7. 字体

- 汇文明朝体完整字体在 `docs/source/fonts/Huiwen-mincho.otf`；上线使用 `src/assets/fonts/huiwen-mincho.woff`。
- 子集覆盖四个站点当前文案中的 1,133 个汉字、ASCII 与常用标点；新增一级标题 / 引文若出现子集外汉字，会自动回退到思源宋体。
- 要重新生成子集，按 `docs/source/fonts/README.md` 执行。

## 8. 压缩与性能

- 主图约 155KB、两张局部图约 104KB / 101KB；所有图片以 WebP 交付。
- 大图/视频只在对应条目懒加载；故事页开场优先使用 `detail-02.webp`。
- 汇文明朝体 WOFF 803KB；思源宋体/黑体通过 Fontsource 分片按需加载。
- 不使用外部 CDN 图片或字体。

## 9. 替换后检查

1. `/artifact/taoding`、`/story`、`/memory` 在 360×800、375×812、390×844、430×932、768×1024、1024×768、1440×900 下无横向溢出。
2. 首页的宽体器物与展签不重叠，两个入口在手机首屏完整出现。
3. 故事页文物名、英文名与题签在同一行组内不溢出。
4. 档案 7 章、3 张解释图、2 张局部图、图片查看器均可见。
5. 记忆、信笺、备份、系列抽屉在替换素材后仍正常。
6. 官方档案补入后，研究预览提示应随 `contentStatus` 更新；若新增标题 / 引言，重新生成字体子集。
