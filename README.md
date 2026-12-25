# 良渚灵韵 · 鱼鳍形足陶鼎

**POTTERY DING WITH FIN-SHAPED LEGS**

[![Deploy to GitHub Pages](https://github.com/feizhong278-ui/yuqixingzutaoding/actions/workflows/deploy.yml/badge.svg)](https://github.com/feizhong278-ui/yuqixingzutaoding/actions/workflows/deploy.yml)

> 三足承火，陶裂成纹。

「良渚灵韵 · 鱼鳍形足陶鼎」是良渚灵韵文物系列的第 **05 / 05** 件，也是继「陶袋足鬶」「嵌玉漆杯」之后的第三件独立专题站。它沿用最终定稿的页面结构与字体层级：首页、文物故事、我的记忆三个主页面，以及数字 IP、文物文化档案、时光信笺、备份、NFC 与系列抽屉全部保留。

线上地址：**https://feizhong278-ui.github.io/yuqixingzutaoding/**<br />
（站点根路径会跳转到 `/artifact/taoding`，并保留 NFC 查询参数。）

**当前状态：研究预览版。** 项目方尚未提供《鱼鳍形足陶鼎》的完整《文物档案.docx》与数字人口播文稿；提供的 `鱼鳍形足陶鼎/文物档案.docx` 实际内容为「彩绘贯耳壶」，不能作为本器物正文。本页只使用项目方提供的鱼鳍形足陶鼎实物图像、Logo、以及《良渚博物院论文》中与鱼鳍形足陶鼎和鼎禾直接相关的研究资料；没有把彩绘贯耳壶的文字错误套用。完整馆藏档案、器物数据与数字人口播影像继续待补。

**当前数字 IP 状态：口播影像位已预留。** 页面已配置「鼎禾」的角色设定、第一人称引语与 9:16 影像位，但尚未配置视频、字幕与完整口播稿。取得材料后按 [IP 口播影像接入](#ip-口播影像接入) 接入即可。

![良渚灵韵 · 鱼鳍形足陶鼎首页](docs/screenshots/01-home-mobile.jpg)

## 当前完成度

- 鱼鳍形足陶鼎专属的首页、文物故事、我的记忆三个主页面，以及数字 IP / 文物文化档案两个 Tab、图片查看器、编辑弹层、时光信笺工作台、备份抽屉与系列抽屉。
- 首页使用项目方提供的透明底实物图；手机端 360×800、375×812、390×844、430×932 四档均完整呈现。器物为宽体圆鼎，不使用嵌玉漆杯的窄长比例。
- **文物文化档案（研究预览）**：概览、基础档案、器物之形、功能之巧、文化基因、文明之意、资料来源七章。由于官方馆藏档案未补，部分信息只呈现项目研究已明确的内容，不以其他器物或网络资料替代。
- **三张原创解释图**：圆腹 / 三足 / 鱼鳍形足 / 陶裂形态示意；三足间生火加热功能示意；陶裂从器物肌理到 IP 细节的研究示意。均标注非考古测绘。
- **数字 IP · 鼎禾**：角色名、论文中的「工匠武士」设定、性格与造型来源、第一人称引语、9:16 影像位已配置；完整口播文稿与字幕待补。
- **我的记忆**：文字、图片、视频记录；图片压缩、排序、逐项说明、草稿自动保存、IndexedDB 持久化、编辑、删除与空 / 错误状态。
- **时光信笺**：四类信笺、四种文案风格、演示模式与远程 AI 模式、用户同意后发送、编辑、保存、重新生成、高清长图导出。
- **备份**：个人记忆 HTML 记忆册导出、完整 JSON 备份、备份导入与清空本机数据。
- **NFC**：`?card=...` 查询参数、本机卡片绑定、系列抽屉与卡片状态提示。
- **系列**：鱼鳍形足陶鼎为本专题；其余四件在系列抽屉中链接至「良渚灵韵」主站。
- 手机、平板与桌面三套构图，含安全区、减少动态效果偏好、低性能设备降级。

## 素材核对与当前边界

项目方提供的文件：

```text
/Users/mashu/Desktop/鱼鳍形足陶鼎/
├── 鱼鳍形足陶鼎.png     # 本页使用的实物图像，759×746，透明底
├── logo.png             # 本页使用的品牌标识
└── 文物档案.docx         # 实际为「彩绘贯耳壶」档案，未用于本器物正文
```

核验结果：该 `文物档案.docx` 的标题、13 项基本信息、数字 IP「彩壶」与八章口播全文均为彩绘贯耳壶，和目标仓库 `yuqixingzutaoding`、器物图像不一致。同目录相邻的 `彩绘贯耳壶/` 文件夹也有一份同主题档案；本页未采用。

本页采用：

- 项目方提供的「鱼鳍形足陶鼎.png」与「logo.png」。
- 项目方《良渚博物院论文》中与鱼鳍形足陶鼎直接相关的部分：表 11 的器物类型 / 功能 / 文化含义、表 29 的 D4 要素、5.6 节鼎禾 IP 设定。
- 研究摘录保存在 `docs/source/鱼鳍形足陶鼎-项目研究资料.md`；原始错误文件以 `提供的文物档案（实为彩绘贯耳壶）.docx` 留档，便于溯源。

仍需项目方提供：

- 正确的《鱼鳍形足陶鼎·文物档案.docx》及官方馆藏档案正文。
- 器物尺寸、重量、完整出土地点、收藏单位等馆藏信息。
- 数字 IP「鼎禾」的完整口播文稿、录制影像、封面与字幕。

## IP 口播影像接入

当前 `src/data/artifacts/taoding.json` 的 `ip.status` 为 `"reserved"`，没有 `video` 字段，也没有 `transcript`。这是有意状态：

- 页面不加载任何不存在的视频或封面。
- `ip.quote`、`ip.intro`、`ip.voiceStyle`、`ip.pendingNote` 已显示；完整口播稿待补。
- 占位屏幕、9:16 比例、角色名「鼎禾」和「DIGITAL IP · RESERVED」按与前一站相同的比例预留。
- 角色设定来自项目论文：工匠武士，勇敢、坚毅、机敏；造型提取自圆腹、鱼鳍形足与陶裂，手持弓箭，守护家园。

收到材料后，把文件放进 `public/assets/artifacts/taoding/`：

```text
digital-human.mp4     # 建议 H.264 / AAC，9:16，口播成片
poster.webp           # 视频封面
subtitle.vtt          # 可选，UTF-8 的 WebVTT 字幕
```

再在 `src/data/artifacts/taoding.json` 中：

1. 将 `ip.status` 改为 `"ready"`。
2. 在 `ip` 下增加 `video`：

```json
"video": {
  "src": "/assets/artifacts/taoding/digital-human.mp4",
  "poster": "/assets/artifacts/taoding/poster.webp",
  "subtitles": "/assets/artifacts/taoding/subtitle.vtt",
  "aspectRatio": "9 / 16",
  "duration": 0,
  "captionNote": "口播文稿见下；字幕请按最终录制定稿。"
}
```

3. 把 `duration` 改成实际秒数。
4. 更新 `ip.transcript`、`ip.transcriptNote`，并视需要把 `contentStatus` 从 `pending` 改为 `complete`；届时文化基因章节上方的研究预览提示会自动消失。

详细步骤见 [docs/IP-VIDEO-SLOT.md](docs/IP-VIDEO-SLOT.md)。

## 完整档案接入

收到正确的《鱼鳍形足陶鼎》档案后：

1. 在 `src/data/artifacts/taoding.json` 中补充 `basicInfo`（尺寸、重量、出土地点、收藏单位等）、`overview`、`sections` 与 `sources`。
2. 替换或补充 `docs/source/` 中的档案与原始图像，更新 `docs/ARTIFACT-CONTENT.md`。
3. 根据最终资料校对 `basicInfoNote`、`sources` 与三张解释图；不要直接引用来自彩绘贯耳壶的文字。
4. 运行 `npm run build`，并按 README 的验收尺寸检查。

当前 `sections` 中已经预留四个章节的完整结构：`shape`、`function`、`gene`、`meaning`；接入后可继续沿用现有 `ArchiveReader` 与三张图示。

## 文物系列

本站在文物系列中的位置是第五件（`NO. 05 / 05`）。系列抽屉保持完整五件：

| 序号 | 器物 | 本站状态 | 入口 |
| --- | --- | --- | --- |
| 01 | 玉琮 | 主站完整档案 | [良渚灵韵主站](https://feizhong278-ui.github.io/liangzhulingyun/artifact/yucong) |
| 02 | 陶袋足鬶 | 主站整理中（另有独立专题站） | [良渚灵韵主站](https://feizhong278-ui.github.io/liangzhulingyun/artifact/taogui) |
| 03 | 嵌玉漆杯 | 主站整理中（另有独立专题站） | [良渚灵韵主站](https://feizhong278-ui.github.io/liangzhulingyun/artifact/qibei) |
| 04 | 彩绘贯耳壶 | 主站整理中 | [良渚灵韵主站](https://feizhong278-ui.github.io/liangzhulingyun/artifact/caihu) |
| 05 | 鱼鳍形足陶鼎 | 本站研究预览 | 当前专题 |

抽屉把「本专题」与「主站已开放 / 整理中」分开标注；进入其他四件时会在同一标签页跳转到主站。若未来四件也各有独立专题站，只需调整 `src/data/series.ts` 中的 `externalUrl`。

## 视觉设计

- **首页 · 安静展柜**：暗色夯土墙与柔和局部光，让鱼鳍形足陶鼎成为唯一主角。器物为宽体圆鼎，桌面端展签落在器物下方；手机端以 759×746 的实物比例适配，不采用嵌玉漆杯的窄长缩放。
- **文物故事 · 从暗到亮**：以鱼鳍形足局部作为故事页开场；数字 IP 被收进深色 9:16 屏幕，档案是一张逐渐亮起的旧纸。
- **我的记忆 · 纸上来信**：保留前几站的纸张、方形圆环节点与信笺邀请，器物图缩小为与文物连接的展签。
- **图形母题**：玉琮的「外方内圆」继续作为良渚灵韵的品牌标记；鱼鳍形足陶鼎以圆腹、三足、鱼鳍形足、陶裂与「鼎禾」为母题，新增 `pattern-05.svg` 与三张原创解释图。
- **色彩**：沿用低饱和暗赭、墨金、烟玉与旧纸；本项目从论文的陶器角色配色提取「陶土橙」作为设计强调色（`#A6613F`，设计取值），与红褐、灰白和器物实物图呼应。
- **字体**：沿用最终定稿——汇文明朝体用于一级栏目、文化故事引言与信笺引文；思源宋体 Medium 用于二级栏目与文物名称；思源宋体 Regular 用于档案正文；思源黑体 Regular / Medium 用于导航、基本参数、辅助说明、按钮。
- **材质**：沿用 2026 视觉重构后的手工纸纤维与夯土分层纹理；纸张、土墙、颗粒、纹样全部为项目内本地资源。

设计规范见 [docs/DESIGN-SYSTEM.md](docs/DESIGN-SYSTEM.md)。

## 业务预览

截图中的个人记忆、信笺与时间为验收用测试数据，不预置到项目中。

| 页面 | 截图 |
| --- | --- |
| 首页（手机） | [01-home-mobile.jpg](docs/screenshots/01-home-mobile.jpg) |
| 首页（桌面） | [02-home-desktop.jpg](docs/screenshots/02-home-desktop.jpg) |
| 故事页 · 口播影像位（桌面） | [03-story-ip-reserved-desktop.jpg](docs/screenshots/03-story-ip-reserved-desktop.jpg) |
| 故事页 · 口播影像位（手机） | [04-story-ip-reserved-mobile.jpg](docs/screenshots/04-story-ip-reserved-mobile.jpg) |
| 档案 · 器物之形（桌面） | [05-archive-form-desktop.jpg](docs/screenshots/05-archive-form-desktop.jpg) |
| 档案 · 文化基因（桌面） | [06-archive-gene-desktop.jpg](docs/screenshots/06-archive-gene-desktop.jpg) |
| 我的记忆（手机） | [07-memory-mobile.jpg](docs/screenshots/07-memory-mobile.jpg) |
| 时光信笺（手机） | [08-letter-mobile.jpg](docs/screenshots/08-letter-mobile.jpg) |
| 我的记忆 · 纸本信笺（桌面） | [09-memory-letter-desktop.jpg](docs/screenshots/09-memory-letter-desktop.jpg) |
| 文物系列（手机） | [10-series-drawer-mobile.jpg](docs/screenshots/10-series-drawer-mobile.jpg) |
| 故事页 · 器物开场（桌面） | [11-story-hero-desktop.jpg](docs/screenshots/11-story-hero-desktop.jpg) |

## 技术栈

- **React 19 + TypeScript 5.8 + Vite 7**
- 原生 CSS 变量设计系统（不使用 Tailwind）
- **IndexedDB**（`idb`）保存记忆、媒体、信笺与草稿；存储键与前几站保持兼容，并按 `artifactSlug` 隔离
- 自托管字体：Noto Serif SC、Noto Sans SC（Fontsource 变量字体）与汇文明朝体本地子集（`src/assets/fonts/huiwen-mincho.woff`，803KB）
- Lucide 线性图标 + 原创 SVG 几何系统、入口图标、系列图形与三张器物解释图
- Canvas 2D 生成 2400px 宽的 3:4 信笺长图
- GitHub Pages / Vercel / Netlify 部署配置；服务端 AI 代理（`server/letter.mjs`、`api/letter.js`）密钥只在服务端

## 本地运行

环境：Node.js ≥ 20.19（已在 Node 26.12 上验证），npm。

```bash
npm install
npm run dev
```

打开：

```text
http://127.0.0.1:5179/artifact/taoding
```

> 新项目使用 5179（开发）与 4178（预览），避免与玉琮站的 5173 / 4173、陶袋足鬶站的 5175 / 4174、嵌玉漆杯站的 5177 / 4176 冲突。

常用路由：

```text
/artifact/taoding                  鱼鳍形足陶鼎首页
/artifact/taoding/story            文物故事
/artifact/taoding/memory           我的记忆
/artifact/taoding/story?card=...   NFC 卡片查询
```

`/` 会自动跳到 `/artifact/taoding`，保留 `?card=` 参数。

生产构建与预览：

```bash
npm run build
npm run preview
```

> 部署到 GitHub Pages 的项目路径 `/yuqixingzutaoding/` 时，构建与预览都要带同一个 `VITE_BASE`：
>
> ```bash
> VITE_BASE=/yuqixingzutaoding/ npm run build
> VITE_BASE=/yuqixingzutaoding/ npm run preview
> ```

### 可选：开启远程 AI 模式

默认是**演示模式**，不会联网。需要接入 DeepSeek 时：

1. 复制 `.env.example` 为 `.env.local`，设置 `VITE_AI_MODE=remote` 与 `DEEPSEEK_API_KEY`。
2. 终端 A 运行 `npm run api`（本地 8787）。
3. 终端 B 运行 `npm run dev`（Vite 将 `/api` 代理到本地 API）。
4. 细节与 Vercel 部署见 [docs/AI-SERVICE.md](docs/AI-SERVICE.md)。

**永远不要把 API Key 写进前端代码或 `VITE_*` 变量。**

## 项目结构

```text
.
├── public/
│   └── assets/
│       ├── artifacts/taoding/       主图、圆腹局部、鱼鳍形足局部
│       ├── series/                  系列抽屉中其他四件的缩略图
│       ├── brand/                   图标、分享图、Logo 变体
│       ├── patterns/                原创几何纹样（含 pattern-05）
│       └── textures/                夯土、纸张、颗粒
├── src/
│   ├── components/                  视频、档案、信笺、备份等
│   ├── components/taoding/          TaodingFormDiagram / TaodingFireDiagram / TaodingCrackDiagram
│   ├── context/                     文物上下文与系列抽屉
│   ├── data/
│   │   ├── artifacts/taoding.json   鱼鳍形足陶鼎全部内容与 IP 预留状态
│   │   ├── series.ts                系列五件的卡片与外部入口
│   │   └── options.ts               心情、信笺类型与风格
│   ├── pages/                       首页、故事页、我的记忆、404
│   ├── services/                    IndexedDB、媒体处理、身份、AI 信笺
│   ├── styles/                      tokens、base、shared、页面样式
│   ├── types/                       数据接口
│   └── utils/                       资产路径、信笺画布、记忆导册
├── server/                          本地 AI 代理与共享核心
├── api/letter.js                    Vercel Serverless Function
├── docs/                            设计规范、内容、素材、AI、NFC、IP 影像位
├── .github/workflows/deploy.yml     GitHub Pages 自动部署
├── netlify.toml / vercel.json       Netlify / Vercel 配置
└── scripts/copy-404.mjs             GitHub Pages SPA 回退
```

## 内容与素材

### 器物档案

全部内容在 `src/data/artifacts/taoding.json`。字段说明见 [docs/ARTIFACT-CONTENT.md](docs/ARTIFACT-CONTENT.md)。

- 原始文件保存在 `docs/source/`：`鱼鳍形足陶鼎-原图.png`、`logo-original.png`、`鱼鳍形足陶鼎-项目研究资料.md`，以及作为溯源保留的错误档案 `提供的文物档案（实为彩绘贯耳壶）.docx`。
- 实物主图保持透明底，仅裁去多余透明边；两张局部图均由同一张项目方实物图裁切，没有外部图片。
- 基础档案只使用研究资料已经明确的内容。完整尺寸、重量、出土地点、收藏单位与官方《文物档案》正文等待项目方补充，页面没有补写。
- 器物形态描述、功能与文化含义来自项目论文表 11；鱼鳍形足、圆腹、三足、陶裂与鼎禾 IP 设定来自论文表 29、5.6 节。
- 三张器物解释图为原创设计解释，不替代考古测绘、实测剖面或完整复原方案。

### 数字 IP

- 角色：**鼎禾**，女，良渚灵韵 · 数字讲解人。
- 角色设定：工匠武士，勇敢、坚毅、机敏；造型提取自圆腹、鱼鳍形足与陶裂，手持弓箭，守护家园。
- 文稿：**待补**；当前没有 `ip.transcript`。
- 当前：`ip.status = "reserved"`，`ip.video` 未配置。
- 接入方式见 [IP 口播影像接入](#ip-口播影像接入) 与 [docs/IP-VIDEO-SLOT.md](docs/IP-VIDEO-SLOT.md)。

### 图片与视频

- 图片压缩、透明背景与本地裁切沿用前几站流程；图片查看器支持 100%–400% 缩放、拖动、双指缩放与按钮控制。
- 当前没有真实数字人视频、字幕与封面，因此故事页不会请求或自动播放不存在的视频。
- 接入后播放器尝试比例自适应、暂停保留进度、Tab 切换暂停、字幕开关、静音、全屏与原生控件回退。

### 个人记忆

- 文字、图片、视频保存在本机浏览器的 IndexedDB；条目按 `artifactSlug = taoding` 隔离。
- 存储数据库与 localStorage 键沿用前几站，因此若同一浏览器曾在主站或其他专题为鱼鳍形足陶鼎写下记忆，本专题可以继续看到同一文物的条目；其他器物的条目不会出现在本站。
- 清除浏览器数据或更换浏览器会丢失未备份内容。

## 部署方法

### GitHub Pages（已上线）

仓库 `feizhong278-ui/yuqixingzutaoding` 已配置 GitHub Actions。推送到 `main` 后自动构建并发布到：

```text
https://feizhong278-ui.github.io/yuqixingzutaoding/
```

工作流在 `.github/workflows/deploy.yml`，通过 `VITE_BASE=/${{ github.event.repository.name }}/` 注入路径。`scripts/copy-404.mjs` 会生成 `404.html`，为直接打开的深链做 SPA 回退。

> GitHub Pages 对静态深链仍返回 HTTP 404 状态，再由 `404.html` 完整渲染；这是平台限制。根路径、站内跳转及带 `?card=` 的深链均可正常使用。

### 其他平台

- Vercel：`vercel.json` 已包含 `api/letter.js` 与 SPA 重写。
- Netlify：`netlify.toml` 与 `public/_redirects` 已配置。
- 静态托管：`npm run build` 后上传 `dist/`；子路径部署时把 `VITE_BASE` 设为对应路径。

## 原型阶段与正式上线功能的区别

当前已实现：本地记忆、本地备份、演示信笺、可切换的远程 AI 模式、NFC 查询参数与本机绑定、系列跨站链接。

仍属于原型或待补边界：

- 正确的《鱼鳍形足陶鼎·文物档案.docx》与官方馆藏档案正文。
- 数字人口播影像、完整口播文稿、封面与字幕。
- 器物尺寸、重量、完整出土地点与收藏单位。
- 用户登录、账号体系、服务端记忆库、跨设备同步。
- 实体 NFC 卡片的服务端注册、真伪校验与用户认领。
- 真人配音与最终字幕校对。
- AI 对图片 / 视频的理解；信笺只依据用户文字。
- 摄像头实时录制；当前使用系统文件选择器的 `capture` 能力。
- 服务端视频转码、CDN、断点上传与安全扫描。
- 真实 AI 的限额、滥用防护、内容审核、日志脱敏与计费。
- 离线 Service Worker / PWA 缓存（已有 manifest 与图标，但未注册 Service Worker）。
- 管理后台 / CMS：目前直接编辑 JSON 与素材文件。
- 评论、点赞、粉丝、排行榜：本系列有意不做这些社交功能。
- 多语言切换：当前界面中文，英文用于版式与档案识别。

## 质量验收

已在真实 Chrome 中运行并检查：

- 视口：**360×800、375×812、390×844、430×932、768×1024、1024×768、1440×900**。
- 页面：首页、故事页两个 Tab、档案页、我的记忆、弹层、备份与信笺。
- 横向溢出：上述页面与弹层在所有验收尺寸下均无横向溢出。
- 首页：开场、跳过、同一 session 不重复、系列抽屉、两个入口、浏览器前进 / 后退；方鼎首页在六档尺寸完整呈现。
- 视频：当前走预留态；不请求不存在的视频，播放器代码路径沿用前几站。
- 档案：七章、目录高亮、三张器物解释图、两张局部图、图片查看器、研究预览提示。
- 记忆：文字 + 图片、草稿保存 / 恢复、保存 / 编辑 / 删除、刷新后恢复、时间轴分组。
- 信笺：演示模式、四种文案风格、用户同意门禁、生成、编辑、保存、重新生成、JPEG 导出。
- 备份：JSON 导出、导入、清空、HTML 记忆册导出（功能沿用前几站）。
- 启动与构建：生产构建、GitHub Pages 子路径、根路径、深链回退、静态资源。
- 控制台：无脚本错误。

> 验收使用自动化 Playwright 流程与人工截图双轨；截图中的记忆与时间为测试数据，不写入项目初始状态。

## 设计与内容文档

- [设计规范](docs/DESIGN-SYSTEM.md)
- [文物内容配置](docs/ARTIFACT-CONTENT.md)
- [素材与替换指南](docs/ASSET-GUIDE.md)
- [IP 口播影像位](docs/IP-VIDEO-SLOT.md)
- [AI 服务接口](docs/AI-SERVICE.md)
- [NFC 链接与隐私架构](docs/NFC-PRIVACY.md)
- [原始素材档案](docs/source/README.md)

## 素材与许可

- 鱼鳍形足陶鼎实物图像与「良渚灵韵」Logo 由项目方提供；原始文件保存在 `docs/source/`，权利归项目方所有。
- 项目方提供的 `文物档案.docx` 经核验为彩绘贯耳壶档案，未用于本页正文；以 `提供的文物档案（实为彩绘贯耳壶）.docx` 留档。
- 本页研究预览中的器物类型、功能、文化含义与鼎禾 IP 设定引用项目方论文表 11、表 29、5.6 节；完整馆藏档案与口播文稿待补齐。
- 三张器物解释图（形态、功能、文化基因）、入口图标、系列图形与纸张 / 夯土 / 颗粒纹理为本项目原创设计或生成，明确标注为示意，不作为考古测绘、复原或实物替代。
- 字体：Noto Serif SC、Noto Sans SC（SIL Open Font License，通过 `@fontsource-variable/*` 自托管）；汇文明朝体由项目方提供，授权以项目方与字体权利人的约定为准。完整 OTF 保存在 `docs/source/fonts/`，上线使用覆盖站内文案的 1133 个汉字 + ASCII 子集，新增文案若缺少字形自动回退到思源宋体。
- 图标：Lucide（ISC License）。
- 除自托管字体、图标库与项目方素材外，没有引用外部网络图片或字体素材。
