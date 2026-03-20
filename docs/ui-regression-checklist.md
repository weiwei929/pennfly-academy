# UI 主题化 · 回归排查清单

在「未跑完整 E2E」的前提下，按下面路径可快速定位常见问题。**先看「高风险」**，再按需扫页面。

---

## 高风险（易坏 / 易漏）

| 区域 | 文件/位置 | 可能现象 | 怎么查 |
|------|-----------|----------|--------|
| **侧栏搜索下拉** | `SearchBox.astro` 内脚本 `innerHTML` + `mark.search-highlight` | 高亮无样式（若去掉 `is:global`）或暗色对比差 | 侧栏输入关键词，看结果列表与黄色高亮；暗色主题下再看一遍 |
| **后台主栏宽度** | `Layout` `hideRightSidebar` | 右栏仍出现或布局错位 | 打开 `/admin`、`/admin/content`，应无右侧「快速入口」栏，主栏变宽 |
| **搜索页动态 HTML** | `src/pages/search.astro` 内 `<script>` 结果模板 | 结果卡片样式丢失、查询词或标题被错误转义 | 打开 `/search?q=…`，看结果卡片、空状态与含特殊字符的查询词是否正常显示 |
| **内容列表表格行** | `ContentList.astro` → `renderContent()` | 编辑/删除无反应 | 行内按钮已改为 `data-action` + 事件委托；若点击无响应，优先查初始化和事件绑定 |
| **产品筛选按钮** | `products/index.astro` 脚本 `setBtnActive` | 切换标签后样式错乱 | 多点几次「全部」与各 tag，看 `border-theme-*` 是否叠加冲突 |
| **新闻筛选** | `news/index.astro` `.filter-btn.active` | 暗色下主按钮对比度 | 亮/暗切换，看 active 是否为 `brand-primary` + `foreground-inverse` |
| **标签详情动态色** | `tags/[tag].astro` `--badge-color` / 脚本写 `--badge-color-rgb` | 徽章对比度异常 | 打开带自定义颜色的标签页，看列表徽章是否可读 |
| **标签页 404** | `tags/[tag].astro` 的 `getStaticPaths` 须覆盖**所有**在内容中出现过的标签（与 `buildTagMap()` 一致） | 标签云里有链接但打开 404；日志 `[router] ... no matching static path` | 静态路径用 `buildTagMap()` 全量键名；**首页等**仅用 `TagCloud` 前 20 +「浏览更多」→ `/tags`，**`/tags` 总览**用 `showAllTags` 展示全部 |
| **后台登录 / 内容 API** | `middleware.ts` + `admin/login` + `api/admin/login` + `api/content/*` | 未登录仍可访问后台数据接口；Cookie 无 HttpOnly | 匿名访问 `/admin` 与 `/api/content/list` 均应被拦截；登录后再验证列表、搜索、统计、单篇读取 |
| **Fuse 搜索索引** | `/search-index.json` 构建与字段 | 搜不到、报错 | 网络面板看 JSON；`search.astro` 里字段与索引一致 |

---

## 布局与视口

| 点 | 文件 | 说明 |
|----|------|------|
| 编辑器高度 | `ContentEditor.astro` `.content-editor` 使用 `calc(100vh - 2rem)` | 与外层 `create/edit` 页 `padding: 1rem` 配套；若改 padding，需同步调整 calc，否则出现双滚动条或截断 |
| 创建/编辑页 | `admin/content/create.astro`、`edit/[...id].astro` | 已改为 `min-height: 100vh` + `background: var(--color-background-primary)`，避免与 Layout 再叠一层死高 |
| 管理内容首页 | `admin/content/index.astro` | 无整页 `height:100vh`，与三栏 Layout 并存一般正常 |

---

## 主题变量与暗色

| 点 | 说明 |
|----|------|
| **语义色按钮** | `ContentList` 的 `btn--success` / `btn--danger` 使用 `--color-semantic-*` 与 `foreground-inverse`；若 inverse 与语义色对比不足，再微调 `themes.css` |
| **预览区 Markdown** | `ContentEditor` 内 `parseMarkdown` 生成极简 HTML，已做基础转义；复杂 MD 可能样式怪 → 属预期限制 |
| **`:global` 预览链接** | `.preview-content :global(a)` 使用 `--color-link` | 若链接看不见，查暗色 `--color-link` |

---

## Admin 组件（本次改动）

- `src/pages/admin/content/index.astro` — scoped 样式已全部 `var(--color-*)`  
- `src/pages/admin/content/create.astro`、`edit/[...id].astro` — 页面包裹层背景主题化  
- `src/components/admin/ContentList.astro` — 表格、筛选、分页、状态徽章、事件委托  
- `src/components/admin/ContentEditor.astro` — 表单、Tab、预览、对话框；保存状态用 `status-indicator--dirty/saved` 类  

**建议手测顺序（10 分钟内）：**  
1. `/admin` → `/admin/content` → 筛选 + 分页 + 编辑/删除  
2. `/admin/content/create` → 输入、切预览、保存状态文案与颜色  
3. 亮/暗主题各扫一遍上述页

---

## 其它仍可能残留旧色的位置（低优先级）

- `navigation-demo`：已 `noindex` + 页顶说明，**仍用 EnhancedLayout**，样式与主站可能不一致（预期）。  
- `EnhancedLayout` 其它消费者（若有）、`*tags-simple*`、prototype 页  
- 第三方组件或 iframe 内样式  
- 邮件/打印样式（若有）

---

## 相关文档

- `docs/ui-conventions.md` — 约定与阶段进度  
- `src/styles/themes.css` — 变量源  
