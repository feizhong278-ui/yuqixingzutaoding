# 数字人口播影像位接入说明

当前状态：**影像位已预留，角色设定已呈现；完整口播文稿、成片、封面与字幕待项目方提供。**

## 1. 当前页面如何呈现

- 故事页「数字IP讲解」Tab 默认打开。
- 左侧是一个 9:16、与将来视频播放器等宽的深色展柜屏，显示：
  - `DIGITAL IP · RESERVED`
  - 「鼎」方印与 IP 名 **鼎禾**
  - 「数字人口播影像位 · 已预留」
  - `9:16 · 口播影像位`
  - 配音风格「坚定、明朗，带有工匠武士气质的讲述」
- 右侧已有角色引语、角色介绍与角色设定；**没有完整口播文稿**，也没有视频。
- 角色设定来自项目方论文：工匠武士，勇敢、坚毅、机敏；造型提取自圆腹、鱼鳍形足与陶裂，手持弓箭，守护家园。
- 不在页面上放置角色头像、假人、不可播放的播放按钮或空视频请求。
- 首页、记忆页、信笺与档案不依赖这段视频，已可独立使用。

## 2. 需要项目方提供的文件

放在 `public/assets/artifacts/taoding/`：

```text
digital-human.mp4     # 必需；9:16，H.264/AAC 或浏览器通用编码
poster.webp           # 必需（当前自定义播放器）；与成片同比例
subtitle.vtt          # 可选；UTF-8 WebVTT 字幕
```

建议：

- 画面至少 704×1248，优先 1080×1920。
- MP4 启用 fast-start，使手机可以边下边播。
- 不要把人物头部或身体裁掉；播放器会完整 contain。
- 封面可用 ffmpeg 从首帧导出：

```bash
ffmpeg -i digital-human.mp4 -frames:v 1 poster.png
# 再压缩成 poster.webp（同比例）
```

- 如果暂时没有字幕，删除 JSON 中的 `subtitles` 与 `captionNote` 字段即可；页面不会显示字幕开关。
- 如果视频是 3:4 / 1:1 / 16:9，也可接入；更新 `aspectRatio` 并检查布局。
- 如果只有视频、没有封面，可以先从成片导出首帧作为 `poster.webp`。

## 3. 修改数据

打开 `src/data/artifacts/taoding.json`。

把：

```json
"status": "reserved"
```

改为：

```json
"status": "ready"
```

保留 `name`、`englishName`、`role`、`quote`、`intro`、`voiceStyle`、`pendingNote`，并补充最终审定的 `transcript` 与 `transcriptNote`，再增加：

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

将 `duration` 改为实际秒数（如 `420`）。如果最终成片与文稿有差异，同步修改 `transcript` 与 `transcriptNote`。

## 4. 页面会自动发生什么

- 左侧占位屏替换为 `VideoPlayer`，显示成片封面与圆形播放钮。
- 不自动播放；用户点击后播放。
- 点击后才有声音；支持播放/暂停、进度、静音、字幕、全屏与原生控件回退。
- 切换到「文物文化档案」Tab 时自动暂停；返回「数字IP讲解」时保留进度。
- 口播逐字稿仍在同一位置，展开可见。
- 页脚从「数字人口播影像位已预留 · 待接入」变为实际时长。
- 图片/视频不会上传到 AI 信笺或服务器；仍然只在本机浏览器内读取。

## 5. 验收清单

- 360、375、390、414 / 430 像素宽度下，视频不横向溢出、不遮挡 Tab 与标题。
- 9:16 人物头部、身体完整，无拉伸、无裁切。
- 手机 Safari / Android Chrome 中 `playsInline` 生效。
- 点击播放后无自动跳转；暂停后返回 Tab 仍保留进度。
- 字幕开关与 `.vtt` 时间轴一致。
- 全屏与原生控件回退可用。
- `ip.status: "ready"` 时页面不再显示 `DIGITAL IP · RESERVED` 占位。
- 未提供视频时保持 `reserved`，不要回退成空白区域。

## 6. 当前代码位置

- 数据：`src/data/artifacts/taoding.json` → `ip`
- 预留态：`src/pages/StoriesPage.tsx` → `.ip-placeholder--reserved`
- 视频播放器：`src/components/VideoPlayer.tsx`
- 预留屏样式：`src/styles/story.css` → `.ip-placeholder--reserved`
- 视频播放器样式：`src/styles/story.css` → `.ip-display`、`.video-controls`
- 本说明的业务背景：`README.md`、`docs/ARTIFACT-CONTENT.md`、`docs/ASSET-GUIDE.md`
