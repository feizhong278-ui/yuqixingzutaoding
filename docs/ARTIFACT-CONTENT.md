# 文物内容配置说明

本站是「鱼鳍形足陶鼎」的单件专题站，内容由 `src/data/artifacts/taoding.json` 驱动。当前为**研究预览版**，`contentStatus: pending`。

- 数据：`src/data/artifacts/taoding.json`
- 路由：`/artifact/taoding`、`/artifact/taoding/story`、`/artifact/taoding/memory`
- 类型：`src/types/artifact.ts`
- 原始图像与 Logo：`docs/source/`
- 研究摘录：`docs/source/鱼鳍形足陶鼎-项目研究资料.md`

## 1. 关于给定档案的核对

项目文件夹 `鱼鳍形足陶鼎/文物档案.docx` 经核验实际为「彩绘贯耳壶」：标题、13 项基本信息、数字 IP「彩壶」与八章口播全文都属于彩绘贯耳壶。相邻的 `彩绘贯耳壶/` 文件夹还有一份同主题档案。该文件未被用于本器物正文；原始错误文件以 `提供的文物档案（实为彩绘贯耳壶）.docx` 留档。

本页正文来自：

- 项目方提供的 `鱼鳍形足陶鼎.png`（759×746，透明底）与 `logo.png`。
- 项目方《良渚博物院论文》表 11（器物类型 / 功能 / 文化含义）、表 29（D4 器物基因）与 5.6 节「鼎禾」IP 设定。

## 2. 顶层字段

| 字段 | 说明 |
| --- | --- |
| `slug` | `taoding` |
| `order` | `5` |
| `seriesLabel` | `NO. 05 / 05` |
| `archiveCode` | `LZ · TD 05` |
| `name` / `officialName` | `鱼鳍形足陶鼎` |
| `englishName` | `POTTERY DING WITH FIN-SHAPED LEGS` |
| `englishNameShort` | `POTTERY DING` |
| `tagline` | `三足承火，陶裂成纹` |
| `summary` | 首页 / meta 摘要 |
| `contentStatus` | `pending`：研究预览；若后续补齐官方档案可改 `complete` |
| `contentNotice` | 研究预览提示 |
| `heroLine` | 档案概览右侧短题 |
| `visual` | 图像、纹样、强调色、故事页 aside 图 |
| `ip` | 鼎禾角色设定与预留影像位 |
| `overview` / `overviewQuote` | 研究资料整理的概览 |
| `highlights` | 四张数据卡（3 足 / 陶裂 / 鼎禾 / 05 件） |
| `basicInfo` / `basicInfoNote` | 已知基础项与待补说明 |
| `sections` | 四章：器物之形、功能之巧、文化基因、文明之意 |
| `sources` | 研究资料、图像、待补 |
| `cardAccent` | `#A6613F`（陶土橙，设计取值） |

## 3. `visual`

```json
{
  "src": "/assets/artifacts/taoding/artifact.webp",
  "alt": "良渚文化鱼鳍形足陶鼎实物图像",
  "kind": "photograph",
  "status": "provided",
  "note": "项目方提供实物图像 · 研究预览",
  "pattern": "/assets/patterns/pattern-05.svg",
  "accent": "#A6613F",
  "accentName": "陶土橙",
  "heroDetailSrc": "/assets/artifacts/taoding/detail-02.webp"
}
```

- 主图由 759×746 透明底原图裁去多余透明边后转 WebP；没有改色或重绘。
- `detail-01.webp` 为器身 / 圆腹 / 三足局部；`detail-02.webp` 为鱼鳍形足、陶裂与修复局部，均 640×480。
- `accent` 是设计取值，不等同于官方色号；`陶土橙` 来自项目论文的鼎禾角色配色。
- `pattern-05.svg` 为本项目原创背景纹样。

## 4. `ip`

| 字段 | 当前值 |
| --- | --- |
| `name` / `englishName` | `鼎禾` / `DING HE` |
| `gender` | `女` |
| `role` | `良渚灵韵 · 数字讲解人` |
| `status` | `reserved` |
| `voiceStyle` | `坚定、明朗，带有工匠武士气质的讲述` |
| `quote` | `你好，我是鼎禾。三足承火，陶裂成纹；愿我在火光与陶土之间，陪你看见五千年前的匠心与守护。` |
| `pendingNote` | `数字人口播影像位 · 已预留` |
| `transcript` | **尚未提供** |
| `transcriptNote` | 完整口播文稿与最终字幕待补 |

当前没有 `video` 与 `transcript`。页面显示预留屏「DIGITAL IP · RESERVED」、鼎禾角色设定与引语，不请求视频。接入步骤见 [IP-VIDEO-SLOT.md](IP-VIDEO-SLOT.md)。

## 5. 档案章节

| 编号 | 标题 | 内容来源 | 解释图 |
| --- | --- | --- | --- |
| 01 | 文物概览 | 研究资料整理的器物定位 | — |
| 02 | 基础档案 | 论文表 11 / 12 可确认字段；馆藏数据待补 | — |
| 03 | 器物之形 | 圆腹、三足、鱼鳍形足、陶裂 | `TaodingFormDiagram` |
| 04 | 功能之巧 | 炊煮、祭器、随葬；三足间生火 | `TaodingFireDiagram` |
| 05 | 文化基因 | D13 陶裂、鼎禾造型与性格 | `TaodingCrackDiagram` |
| 06 | 文明之意 | 工匠武士、守护、当代转译 | — |
| 07 | 资料来源 | 研究资料、图像、待补 | — |

- `sections` 当前四章；`ArchiveReader` 对 `shape` / `function` / `gene` / `meaning` 分别渲染。
- 三张图均为原创研究解释；图注保留「非考古测绘」。
- 当前 `contentStatus = pending` 时，章节目录和四个章节仍然保留，页首显示研究预览提示；不是用其他器物的文字替代。

## 6. `basicInfo` / `highlights` / `sources`

- `basicInfo` 当前 9 项：文物名称、所属时期、文物类别、文物材质、造型特征、装饰 / 肌理、主要用途、文化主题、数字 IP。
- 已知内容来自项目论文；`basicInfoNote` 明确说明距今、出土地点、尺寸、重量与收藏单位待补。
- `highlights`：3 足、陶裂、鼎禾、05 件。`陶裂` 与 `鼎禾` 是项目研究设定，不是文物纹样的考古定名。
- `sources`：项目研究资料、图像、待补。研究摘录保存在 `docs/source/鱼鳍形足陶鼎-项目研究资料.md`。

## 7. 当前完成度

| 序号 | 器物 | 本站 | 数字 IP | 图像 / 档案 |
| --- | --- | --- | --- | --- |
| 01 | 玉琮 | 主站完整 | 小玉 | 主站 |
| 02 | 陶袋足鬶 | 主站整理中；另有独立专题站 | 陶陶 | 主站 |
| 03 | 嵌玉漆杯 | 主站整理中；另有独立专题站 | 漆瑶 | 主站 |
| 04 | 彩绘贯耳壶 | 主站整理中 | 彩壶 | 主站 |
| 05 | 鱼鳍形足陶鼎 | 本站研究预览 | 鼎禾 | 项目实物图 + 论文研究资料；官方档案待补 |

## 8. 后续更新

1. 取得正确的《鱼鳍形足陶鼎·文物档案.docx》后，补充 `basicInfo`、`overview`、`sections`、`sources`。
2. 更新 `docs/source/` 和研究摘录；把 `contentStatus` 改为 `complete`。
3. 补充 `ip.transcript` / `ip.transcriptNote`，提供视频后按 IP 文档接入。
4. 保持 `artifactSlug = taoding`，不要复用嵌玉漆杯或彩绘贯耳壶的文案。
5. 重新生成 Huiwen 子集（若新增标题/引文字符）、构建并检查全部视口。

## 9. 写作约束

- 不使用彩绘贯耳壶的文字替代本器物；不把项目研究中的 D4 / D13 编号当作馆藏编号。
- 不补写论文和项目档案都没有给出的尺寸、重量、出土地点、收藏单位、修复报告或研究人员姓名。
- 「陶土橙」十六进制只是设计取值，不宣称为官方色号。
- 三张图为研究 / 设计解释，不替代考古测绘、实测剖面或完整复原。
- 数字 IP 的姓名、工匠武士身份、性格、造型与配色仅采用项目论文；不另造其他角色背景。
