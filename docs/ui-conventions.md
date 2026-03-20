# UI 约定（与 Layout 三栏 + 主题一致）

面向后续列表页、后台等扩展，避免再引入第二套灰阶/蓝链接。

**回归排查**：主题化后未跑全量测试时，优先看 [`ui-regression-checklist.md`](./ui-regression-checklist.md)（动态 HTML、`window.__contentListManager`、搜索索引等高风险点）。

## 壳与主栏

- **外壳**：统一使用 `layouts/Layout.astro`（左导航 + 主栏 + 右栏 + 主题切换）。
- **主栏背景**：由 Layout 的 `bg-theme-bg-primary` 提供。页面根节点**不要**再叠 `min-h-screen bg-gray-50`。
- **隐藏右栏**：后台等需要更宽主栏时，在 `Layout` 上设 **`hideRightSidebar`**（不渲染 `RightSidebar`）。
- **后台登录**：`/admin`（除 `/admin/login`）与 **`/api/content/*`** 由中间件校验 Cookie；**`ADMIN_PASSWORD` 仅来自 `.env`**（无代码内默认口令）；`ADMIN_USERNAME` 默认 `admin`；建议设置 `ADMIN_SESSION_SECRET`（见 `.env.example`）。
- **内容管理写入**：后台创建/编辑/删除直接写入 `src/content/*` Markdown 文件；调整 schema 或 frontmatter 结构前，先确认后台表单与文件格式兼容。
- **标签云**：首页等场景 **`maxTags={20}` + `showBrowseMore`** 链到 `/tags`；总览页用 **`showAllTags`** 展示全部，避免与 `tags/[tag]` 静态路径不一致（路径须覆盖 `buildTagMap()` 全量键）。

## 颜色与语义

- **正文、标题、边框、卡片**：优先 `text-theme-fg-*`、`bg-theme-bg-elevated`、`border-theme-border-*`、`shadow-theme-sm`（见 `themes.css`）。
- **侧栏级分割**：可用 `zinc-*` + `dark:`，与 `SidebarNav` / `RightSidebar` 一致。
- **链接**：默认与 `theme-fg-secondary` 同系；hover 用 `hover:text-theme-fg-primary` 或 `hover:opacity-80`，**避免**整站主链用 `text-blue-600`。
- **标签 / chip**：`border-theme-border-subtle bg-theme-bg-secondary text-theme-fg-secondary`；需要强调时用 `ring-1 ring-theme-border-strong`，少用高饱和蓝/紫大块。

## 版式

- **内容宽度**：与首页一致时使用 `mx-auto max-w-6xl w-full`。
- **章节标题**：可参考首页 — 上沿 `text-theme-fg-tertiary` 小标签 + `border-b border-theme-border-subtle`，大标题 `font-serif text-theme-fg-primary`。

## 暗色模式

- Tailwind `dark:` 由 **`html.dark`** 驱动（见 `global.css` 中 `@custom-variant dark`）。
- 新增组件需同时在亮/暗下检查对比度。

## 已对齐（阶段 1）

- `InstitutePage.astro`：研究所首页，与首页一致的编辑型页头 + `theme-*` 卡片。
- `ArticlePage.astro` + `ArticleNavigation` + `RelatedArticles`：文章详情与侧栏。
- `ArticleCard` / `ArticleList` / `ViewToggle`：列表、筛选、视图切换；精选筛选使用 `data-featured`。

## 已对齐（阶段 2）

- `collections/index.astro`、`search.astro`
- `tags/index.astro`、`tags/[tag].astro`（scoped 样式改为 `var(--color-*)`）、`TagCategories.astro`
- `news/index.astro`、`news/[...slug].astro`
- `products/index.astro`、`products/[...slug].astro`
- `admin/index.astro`（首页统计与快捷入口）
- `logs/[...slug].astro`（列表页 `logs/index` 此前已偏 theme）

## 已对齐（阶段 3 · Admin 内容）

- `admin/content/index.astro`、`create.astro`、`edit/[...id].astro`
- `components/admin/ContentList.astro`、`ContentEditor.astro`（scoped 样式 `var(--color-*)`；列表行操作已改为 `data-*` + 事件委托）

## 已对齐（阶段 4 · 壳与主站杂项）

- `Layout.astro`：`hideRightSidebar`；`/admin` 与 `/admin/content/*` 已启用。
- `about.astro`：`theme-*` 与编辑型页头。
- `SearchBox.astro`：下拉面板与结果行、非 compact 亮色输入框、匹配高亮（`mark.search-highlight` + `is:global`）。
- `navigation-demo.astro`：顶部 **演示说明** + `noindex`（仍为 `EnhancedLayout`，未与主壳合并）。

## 待统一区域（路线图）

- `EnhancedLayout` 整体迁移到主 `Layout`（大改动，可选）。
- `InstituteNavigation` / `Breadcrumb`：仍为组件内嵌样式，若与侧栏重复可后续精简。
- `prototype*`、`AcademicContent` 内联脚本样式等：按需主题化。
