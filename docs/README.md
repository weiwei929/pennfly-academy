# 项目文档索引（mad-magnitude）

面向开发与验收的说明文档，与根目录 `README.md`、**`CHANGELOG.md`** 配合使用。

| 文档                                                           | 说明                                                    |
| -------------------------------------------------------------- | ------------------------------------------------------- |
| [**ui-conventions.md**](./ui-conventions.md)                   | Layout 三栏、主题色板、后台登录约定、已主题化页面清单   |
| [**ui-regression-checklist.md**](./ui-regression-checklist.md) | 发版/大改后的手工回归清单（搜索、标签、后台列表脚本等） |
| [**content-management.md**](./content-management.md)           | 后台内容读写、接口保护与使用约定                        |
| [color-scheme.md](./color-scheme.md)                           | 配色与方案（若存在）                                    |
| [ui-frontend-optimization.md](./ui-frontend-optimization.md)   | UI 优化规格（若存在）                                   |

## 相关根目录文档

- **`README.md`** — 快速开始、结构概览、功能列表
- **`CHANGELOG.md`** — 版本与变更记录
- **`.env.example`** — 站点与 **后台登录**（`ADMIN_*`）等环境变量模板
- **`CONTENT_CREATION_GUIDE.md`** / **`TAG_STANDARDS.md`**
  — 内容与标签规范（若使用）

## 后台与本地开发（摘要）

- 访问 **`/admin`** → 未登录会跳转 **`/admin/login`**。
- 必须在 **`.env`** 中设置 **`ADMIN_PASSWORD`**（代码中无默认口令）；并建议设置
  **`ADMIN_SESSION_SECRET`**。
- **`/api/content/*`** 与后台页面共用同一登录态保护，不再向匿名用户暴露草稿、统计和正文接口。
- 后台创建/编辑/删除会直接写入 **`src/content/*/*.md`** 文件，适用于当前基于 Markdown 的内容工作流。
- 开发时请尽量固定使用 **`http://localhost:4321`** 或
  **`http://127.0.0.1:4321`** 之一，避免 Cookie 跨主机不共享；API
  POST 的 Origin 校验已同时兼容常见本机地址。
