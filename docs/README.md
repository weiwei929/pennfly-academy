# 项目文档索引（mad-magnitude）

面向开发与验收的说明文档，与根目录 `README.md`、**`CHANGELOG.md`** 配合使用。

| 文档 | 说明 |
|------|------|
| [**ui-conventions.md**](./ui-conventions.md) | Layout 三栏、主题色板、后台登录约定、已主题化页面清单 |
| [**ui-regression-checklist.md**](./ui-regression-checklist.md) | 发版/大改后的手工回归清单（搜索、标签、后台列表脚本等） |
| [color-scheme.md](./color-scheme.md) | 配色与方案（若存在） |
| [content-management.md](./content-management.md) | 内容管理相关（若存在） |
| [ui-frontend-optimization.md](./ui-frontend-optimization.md) | UI 优化规格（若存在） |

## 相关根目录文档

- **`README.md`** — 快速开始、结构概览、功能列表  
- **`CHANGELOG.md`** — 版本与变更记录  
- **`.env.example`** — 站点与 **后台登录**（`ADMIN_*`）等环境变量模板  
- **`CONTENT_CREATION_GUIDE.md`** / **`TAG_STANDARDS.md`** — 内容与标签规范（若使用）

## Astro 类型检查（`astro check`）

- 依赖 **`@astrojs/check`**（已在 `devDependencies`）。勿仅用 `npx astro check` 触发「是否安装」交互；请用：
  - **`npm run astro:check`** — 与 `tsc` 不同，会检查 `.astro` 与内容集合等。
- 若出现 **JavaScript heap out of memory**，可改用 **`npm run astro:check:heap`**（将堆上限提高到约 16GB），或在本机设置 `NODE_OPTIONS=--max-old-space-size=16384` 后再执行 `astro check`。

## 后台与本地开发（摘要）

- 访问 **`/admin`** → 未登录会跳转 **`/admin/login`**。  
- 必须在 **`.env`** 中设置 **`ADMIN_PASSWORD`**（代码中无默认口令）；并建议设置 **`ADMIN_SESSION_SECRET`**。  
- 开发时请尽量固定使用 **`http://localhost:4321`** 或 **`http://127.0.0.1:4321`** 之一，避免 Cookie 跨主机不共享；API POST 的 Origin 校验已同时兼容常见本机地址。
