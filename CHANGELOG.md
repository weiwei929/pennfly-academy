# 更新日志

本文档记录了 Pennfly Private Academy 项目的所有重要变更。

格式基于 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.0.0/)，版本号遵循
[语义化版本](https://semver.org/lang/zh-CN/)。

## [1.5.4] - 2026-03-20

### 🔒 安全与后台

- **后台 API 保护**：`/api/content/*` 现已纳入后台登录保护，与 `/admin/*` 共用同一 Cookie 校验；相关响应统一改为 `Cache-Control: private, no-store`，避免草稿、统计与正文被公共缓存。
- **内容管理可用性**：补齐 `create/update/delete` 的文件式实现，后台创建、编辑、删除会直接读写 `src/content/*` 下的 Markdown 文件；创建接口同时兼容旧版扁平 payload 与 `frontmatter` payload。
- **前端注入修复**：搜索页、后台列表与后台预览对动态文本增加转义/安全链接处理，移除内容列表中的内联 `onclick`，改为 `data-*` + 事件委托。

### 📄 文档

- 新增 **`docs/content-management.md`**，说明后台内容读写、安全边界和使用约定。
- 更新 **`README.md`**、**`docs/README.md`**、**`docs/ui-conventions.md`**、**`docs/ui-regression-checklist.md`**，同步后台 API 权限、文件写入策略与回归要点。

## [1.5.3] - 2026-03-19

### 🔧 质量与构建

- **ESLint**：对 `*.ts`/`*.js` 关闭与 `@typescript-eslint/no-unused-vars` 重复的 `no-unused-vars`；补充 `localStorage`/`sessionStorage` 全局；测试文件关闭 `no-script-url`（安全测试用例）。
- **零 error**：修复 `parseInt` radix、`wrap-iife`、`prototype.astro` 中 `tailwind` 全局、`astro-env.d.ts` 声明、`ArticlePage` 可选 `catch` 等；**`npm run build`**（含 `prebuild` 的 `lint:check`）可通过。
- **登录页**：恢复未配置 `ADMIN_PASSWORD` 时的黄色提示块。

## [1.5.2] - 2026-03-19

### 🧹 工具链精简

- 移除 **`npm run type-check`**（`tsc --noEmit`）、**`astro:check`** 及相关依赖
  **`@astrojs/check`**；日常以 **`npm run build`** 与 **`npm run lint:check`**
  为主即可。
- **`check` / `prebuild`**：改为仅跑 ESLint（`lint:check`）；**`check:basic` /
  `check:full`** 不再串联 `tsc`。
- 新增 **`lint:strict:check`**（`*.ts` + `*.astro`
  ESLint，无 fix）、**`format:astro:check`**（Prettier 只读检查 `.astro`），供
  `check:full` 使用。
- **`security:validate`**、**`build-complete`**、**`unify-content-format`**
  等脚本已去掉对 `type-check` 的引用。

## [1.5.1] - 2026-03-19

### 🔒 安全

- **后台口令**：`ADMIN_PASSWORD`
  **仅从环境变量读取**，已移除代码内默认密码；未配置时登录校验恒为失败，`/admin/login`
  页会提示复制 `.env.example` 为 `.env` 并填写后重启开发服务器。
- **文档**：`.env.example`、`README`、`docs/ui-conventions.md`、`docs/README.md`
  已同步说明。

## [1.5.0] - 2025-03-19

### ✨ 体验与后台（里程碑）

- **标签展示**：首页等处的 `TagCloud` 仅展示热门 **20** 个，其余通过
  **「浏览更多」** 进入 `/tags`；标签总览页使用
  **全量标签云**（`showAllTags`），热门榜单与首页策略对齐为 **前 20**。
- **标签路由**：`tags/[tag].astro` 的 `getStaticPaths` 与 `buildTagMap()`
  全量键一致，避免云中有链、静态页缺失导致的 404。
- **后台登录**：`/admin`（除 `/admin/login`）由中间件校验 HttpOnly
  Cookie（`pa_admin_session`）；`/admin/login` + `POST /api/admin/login` /
  `POST /api/admin/logout`；凭据见
  `.env.example`（`src/utils/adminAuth.ts`；**1.5.1 起口令仅来自
  `ADMIN_PASSWORD`**）。
- **侧栏**：「后台管理」入口指向 `/admin`；各后台页含 **退出登录**
  工具条（`AdminToolbar.astro`）。
- **编辑页**：`admin/content/edit/[...id].astro`
  改为 SSR（`prerender = false`）+ `getContentById`，与登录态一致。
- **API 安全**：`validateOrigin` 支持 **同源** 表单 POST，开发环境允许
  **localhost / 127.0.0.1 / ::1** 与 `DEV_PORT`，减轻「Invalid request
  origin」误杀。

### 📄 文档

- 新增/维护
  **`docs/ui-conventions.md`**、**`docs/ui-regression-checklist.md`**（主题、后台、标签、搜索等回归要点）。
- 新增 **`docs/README.md`** 作为文档索引。
- **README**：版本与快速链接与当前功能对齐。

### 🧹 项目清理

- **文档精简**: 移除冗余和过时文档
  - 根目录：`CONFIG_OPTIMIZATION_GUIDE`、`Development_Progress`、`Development_Specification`、`PennflyPrivateAcademy_Plan`、`SIMPLE_*`
    系列
  - mad-magnitude：`TASK_*_COMPLETION_REPORT`、`OPTIMIZATION_REPORT`、`SEO_OPTIMIZATION_REPORT`、`SYSTEM_STATUS`、`PROJECT_STATUS`
- **配置清理**: 移除未使用的 `build.config.js`（构建配置已内置于
  `astro.config.mjs`）
- **临时文件**: 移除 `academic.css.backup`、`coverage/` 测试覆盖率输出
- **脚本文档**: 更新 `scripts/README.md`，移除对已删除配置的引用
- **Kiro 遗留**: 移除 `.kiro/` 目录（Kiro AI 配置，已不再使用）

### 🔧 技术修复（来自 1.0.x 维护）

- 修复 TypeScript 语法错误（sitemap、contentValidation、content 等）
- 完善 contentManager、tagManager 兼容层与 API
- 修复 Astro 组件中的字符串/正则换行问题
- 新增缺失的 `EnhancedNavigation` 组件

---

## [1.0.0] - 2025-01-13

### 🎉 首个稳定版本发布

这是 Pennfly Private
Academy 的首个完整功能版本，包含了完整的研究院架构和核心功能。

### ✨ 新增功能

#### 🏛️ 研究院架构

- **AI研究所** - 人工智能技术与应用研究
- **经济研究所** - 经济理论与市场分析
- **互联网研究所** - 网络技术与数字化转型
- **哲学研究所** - 哲学思辨与人文思考
- **未来研究所** - 前沿趋势与未来预测

#### 📚 内容管理系统

- Content Collections 完整配置
- 多语言内容支持 (中英文)
- 内容类型验证和类型检查
- 动态资讯系统
- 研究日志系统
- 产品发布中心

#### 🎨 用户界面

- 响应式设计 (桌面/平板/移动端)
- 学术风格的视觉设计
- 导航系统和面包屑
- 搜索框组件 (UI 完成)

#### 🔧 学术功能

- KaTeX 数学公式渲染
- Mermaid 图表支持
- 代码语法高亮 (Highlight.js)
- 文章目录导航
- 阅读进度指示器

#### ♿ 可访问性支持

- WCAG 2.1 AA 标准兼容
- 屏幕阅读器支持
- 键盘导航功能
- 跳转链接和焦点管理
- 高对比度模式支持
- 减少动画模式支持

#### ⚡ 性能优化

- 图片懒加载系统
- 资源预加载策略
- 缓存管理系统
- 性能监控 (开发环境)
- DNS 预解析
- 关键资源优化

#### 🛠️ 开发工具

- TypeScript 严格模式配置
- ESLint 代码质量检查
- Prettier 代码格式化
- Husky Git hooks
- Vitest 测试框架
- 构建分析工具

#### 🔒 安全特性

- 内容安全策略 (CSP)
- 输入验证和清理
- 安全 HTTP 头配置
- 依赖安全审计

### 📊 性能指标

- **总体积**: 2.62 MB (优化后)
- **JavaScript**: 436.37 KB (14 个文件)
- **CSS**: 197.33 KB (4 个文件)
- **图片**: 53.86 KB (优化 84%)
- **字体**: 1.02 MB (KaTeX 数学字体)
- **页面数量**: 32 个静态页面
- **构建时间**: < 3 秒

### 🔧 技术栈

- **前端框架**: Astro 5.12.9
- **类型系统**: TypeScript 5.9.2
- **样式框架**: Tailwind CSS 4.1.11
- **构建工具**: Vite + ESBuild
- **测试框架**: Vitest
- **代码质量**: ESLint + Prettier
- **学术渲染**: KaTeX + Mermaid + Highlight.js

### 📁 项目结构

```
mad-magnitude/
├── src/
│   ├── components/     # 可复用组件 (50+ 组件)
│   ├── content/        # 内容集合 (10+ 集合类型)
│   ├── layouts/        # 页面布局 (3 个布局)
│   ├── pages/          # 路由页面 (32 个页面)
│   ├── styles/         # 样式文件 (5 个样式文件)
│   ├── utils/          # 工具函数 (10+ 工具模块)
│   └── types/          # 类型定义
├── public/             # 静态资源
└── scripts/            # 构建脚本
```

### 🚀 部署就绪

- ✅ 构建无错误
- ✅ 类型检查通过
- ✅ 代码质量检查通过
- ✅ 性能优化完成
- ✅ 可访问性测试通过
- ✅ 响应式设计验证
- ✅ 跨浏览器兼容性

### 📋 待开发功能 (下一版本)

- 🔍 全文搜索功能
- 🏷️ 内容标签和分类系统
- 🌐 多语言国际化 (i18n)
- 📈 SEO 优化和社交分享
- 💬 评论和互动功能
- 📊 内容分析和统计

---

## 开发历程

### 开发周期

- **开始时间**: 2025年1月初
- **开发时长**: 约 2 周
- **主要里程碑**:
  - 基础架构搭建
  - 内容管理系统
  - 响应式设计实现
  - 可访问性优化
  - 性能优化完成
  - 产品发布中心
  - Logo 优化和最终调试

### 技术决策

- 选择 Astro 作为静态站点生成器
- 采用 Content Collections 进行内容管理
- 使用 Tailwind CSS 实现响应式设计
- 集成 KaTeX 支持数学公式
- 实现完整的 TypeScript 类型系统

### 质量保证

- 代码覆盖率: 目标 80%+
- 性能评分: Lighthouse 90+
- 可访问性: WCAG 2.1 AA
- 浏览器兼容: 现代浏览器 95%+

---

**版本标签**: `v1.0.0`  
**发布状态**: 🚀 生产就绪  
**维护状态**: ✅ 积极维护
