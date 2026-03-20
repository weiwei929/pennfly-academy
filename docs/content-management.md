# 内容管理说明

本文档说明后台内容管理的当前工作方式、接口保护范围和日常使用约定。

## 后台访问

- 后台入口为 `/admin`，未登录会跳转到 `/admin/login`。
- 登录成功后，`/admin/*` 与 `/api/content/*` 均受同一后台 Cookie 保护。
- 登录凭据来自 `.env`：
  - `ADMIN_USERNAME`，默认 `admin`
  - `ADMIN_PASSWORD`，必须显式配置
  - `ADMIN_SESSION_SECRET`，生产环境务必配置

## 内容存储方式

- 后台的创建、编辑、删除会直接读写 `src/content/*` 下的 Markdown 文件。
- 目前写入目标为以下内容集合：
  - `news`
  - `logs`
  - `research`
  - `reflections`
  - `economics`
  - `philosophy`
  - `internet`
  - `ai`
  - `future`
  - `products`
- `logs` 使用独立 frontmatter 结构，其余集合使用带 `title.zh` / `description.zh` 的对象结构。

## 安全约定

- `/api/content/list`、`/api/content/search`、`/api/content/stats`、`/api/content/[id]` 不再对匿名用户开放。
- 这些接口统一返回 `Cache-Control: private, no-store`，避免草稿和后台数据被公共缓存。
- 搜索页与后台列表/预览中的动态文本已做 HTML 转义，链接只允许站内相对路径或安全协议。

## 使用建议

- 本地开发时固定使用 `http://localhost:4321` 或 `http://127.0.0.1:4321` 其中一个，避免 Cookie 因主机不同而失效。
- 修改内容 schema 后，优先先手工创建一篇测试内容，确认 frontmatter 与页面渲染一致。
- 若需要批量调整内容字段，优先通过脚本处理现有 Markdown，再进入后台做人工校对。
