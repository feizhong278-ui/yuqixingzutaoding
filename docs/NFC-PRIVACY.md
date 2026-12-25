# NFC 卡片链接、身份与隐私说明

## 1. URL 约定

本站是鱼鳍形足陶鼎专题站，三个主要页面由 `slug = taoding` 驱动：

| 页面 | 本站 URL |
| --- | --- |
| 首页 | `/yuqixingzutaoding/artifact/taoding` |
| 文物故事 | `/yuqixingzutaoding/artifact/taoding/story` |
| 我的记忆 | `/yuqixingzutaoding/artifact/taoding/memory` |

系列五件中，本站只承载鱼鳍形足陶鼎；另外四件通过系列抽屉链接到良渚灵韵主站：

| 序号 | 文物 | slug | IP | 本站入口 |
| --- | --- | --- | --- | --- |
| 01 | 玉琮 | `yucong` | 小玉 | 主站 |
| 02 | 陶袋足鬶 | `taogui` | 陶陶 | 主站 |
| 03 | 嵌玉漆杯 | `qibei` | 漆瑶 | 主站 |
| 04 | 彩绘贯耳壶 | `caihu` | 彩壶 | 主站 |
| 05 | 鱼鳍形足陶鼎 | `taoding` | 鼎禾 | **本站** |

本站带卡片唯一编号：

```text
https://feizhong278-ui.github.io/yuqixingzutaoding/artifact/taoding?card=LZ-TD-2026-0001
```

主站的四件卡片仍可继续使用：

```text
https://feizhong278-ui.github.io/liangzhulingyun/artifact/yucong?card=LZ-YC-2026-0001
https://feizhong278-ui.github.io/liangzhulingyun/artifact/taogui?card=LZ-TG-2026-0001
https://feizhong278-ui.github.io/liangzhulingyun/artifact/qibei?card=LZ-QB-2026-0001
https://feizhong278-ui.github.io/liangzhulingyun/artifact/caihu?card=LZ-CH-2026-0001
```

根地址 `https://feizhong278-ui.github.io/yuqixingzutaoding/?card=LZ-TD-2026-0001` 会保留查询参数并跳转到本站首页。

URL 参数：

- `slug` 是**文物类型**编号，决定内容、主色、IP 与档案；它不是用户卡号。
- `card` 是**每张实体卡片的唯一编号**；本项目仅做前端识别与本地绑定，不把它作为登录凭证。
- 在本站选择 `slug` 后，当前页面与其他入口会保留 `card` 参数；进入系列抽屉中的主站文物时，只会带上本机为那件文物绑定的卡号。
- `card` 接受 4–48 位字母、数字、下划线与连字符；不符合格式的参数会被忽略。

## 2. 原型阶段如何识别卡片

1. 用户用手机触碰卡片，打开上面的 URL。
2. `src/context/ArtifactContext.tsx` 读取 `card` 参数，并通过 `src/services/identity.ts` 将其存入 `localStorage` 的 `lz.cards.v1`。
3. `getBoundCard(slug)` 在系列抽屉与页面中显示「NFC · 卡片编号」；首页页脚与记忆页顶部会显示「NFC 已识别」。
4. 私密记忆不属于卡片，而属于**本机档案**（随机 `ownerId`，localStorage `lz.owner.v1`）。
5. 本机档案把记忆按 `${ownerId}:${artifactSlug}` 隔离：同一设备上的不同文物拥有不同记忆空间；同一文物下的所有 NFC 卡片在当前原型中共用同一个本机档案。

## 3. 原型阶段的隐私边界

- 记忆、图片、视频、信笺与草稿全部保存在当前浏览器的 IndexedDB（`liangzhu-lingyun`）中；本地工作区使用 `Blob` 存放媒体，**不会**把大体积媒体写进 localStorage。数据库属于同源，因此本站与主站、陶袋足鬶专题、嵌玉漆杯专题共用这个数据库；条目通过 `artifactSlug = taoding` 与其他器物隔离。
- localStorage 只保存：匿名本机 ID、已绑定卡号、开场动画会话标记。
- 没有服务端数据库、没有登录、没有跨设备同步、没有服务器端分析。
- 清除浏览器站点数据、卸载浏览器、换手机或使用浏览器无痕模式，会导致本机记忆丢失。
- 记忆页面、创建抽屉和备份对话框都明确说明「仅保存在本机浏览器」，不描述为永久云存储。
- 在 AI 辅助模式下，只有用户明确勾选同意后，才会把有限的文字发送给服务器；图片与视频不会发送。
- 当前数字 IP 尚无真实视频；未来接入的视频只在用户点击后播放，不自动上传。

**原型局限**：如果两位用户共用同一台手机 / 同一浏览器，他们会共享同一个 `ownerId`，因此不能像正式系统那样做到「不同用户严格隔离」。这是本地存储原型的明确边界，不应被理解为已实现身份认证。

## 4. 正式上线必须补齐的身份与授权

1. **用户身份**：接入 OAuth / 手机号 / 微信等登录体系，使用服务器签发的 session cookie 或短期 token；不要用卡片编号或可猜测的 URL 作为访问凭据。
2. **卡片注册与认领**：在服务端建立 `cards` 表，保存实体卡 UID 的哈希、批次、文物类型与未认领 / 已认领状态；卡片真伪校验放在服务端，不能由前端决定。
3. **独立的数据归属**：`memory.owner_id` 来自认证用户；`card_id` 是同步 / 绑定关系，不与权限等同。
4. **私有存储**：图片与视频应放在私有对象存储中，通过短期签名 URL 或受保护的流式接口访问；NFC 卡片不应直接暴露私有对象地址。
5. **跨设备同步**：以用户为维度同步记忆、信笺与媒体索引；本地 IndexedDB 变成离线缓存。
6. **限流与审核**：AI 接口、上传接口、登录接口都需要限流和滥用检测；对上传内容的类型、大小、病毒与不当内容做检查。
7. **审计与告知**：明确收集范围、保存期限、删除机制与导出机制；提供账户注销和数据导出。
8. **付费 / 配额**：AI 调用与媒体存储应有配额与成本控制。
9. **隐私合规**：根据发布地区补齐隐私政策、个人信息处理告知、数据删除与未成年保护策略。

## 5. 卡片制作与测试建议

- 使用 NTAG213/215/216 等支持 NDEF URL 的芯片；写入完整 HTTPS URL，避免 http。
- 每张卡片使用唯一 `card` 值；批量印刷时避免复用同一 URL。
- 卡片上的视觉编号建议与 `card` 参数一致，但不要把敏感信息印在卡片上。
- 生产环境可让 URL 使用不可枚举的随机卡号，而不是 `0001` 这种可预测格式。
- 若使用「卡号 + 用户认领」模式，用户首次扫卡后引导登录并确认认领；未认领的卡不直接暴露他人记忆。
- 离线 / 弱网时，NFC 页面应能通过缓存打开基础文物故事；私人记忆与 AI 可按网络状态降级。当前原型没有 Service Worker，请按正式需求另加。

## 6. 当前代码位置

- 读取卡片参数与生成路由链接：`src/context/ArtifactContext.tsx`
- 卡号校验 / 绑定 / 本机身份：`src/services/identity.ts`
- 卡片展示：`src/pages/HomePage.tsx`、`src/pages/MemoriesPage.tsx`、`src/components/SeriesDrawer.tsx`
- 本地记忆数据库：`src/services/db.ts`
- 备份导出 / 导入：`src/components/BackupDialog.tsx`
- 隐私说明的界面位置：首页页脚、我的记忆页顶部与底部、记忆创建抽屉、AI 同意区域。

> 不要把「NFC 链接」当作安全凭证。真正的访问控制应当在服务端完成。
