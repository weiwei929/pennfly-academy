# Pennfly Private Academy

> 个人化私人研究院 · 跨领域学术探索 · 思想与创意的交流平台

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Astro](https://img.shields.io/badge/Astro-5.12.9-purple.svg)](https://docs.astro.build)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9.2-blue.svg)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.1.11-38B2AC.svg)](https://tailwindcss.com/)
[![Security](https://img.shields.io/badge/Security-A+-green.svg)](./src/utils/security.ts)
[![Version](https://img.shields.io/badge/Version-1.5.4-brightgreen.svg)](./CHANGELOG.md)
[![Build Status](https://img.shields.io/badge/Build-Passing-success.svg)](./package.json)

## 🎉 当前版本 1.5.4

**更新要点**（详见 [`CHANGELOG.md`](./CHANGELOG.md)）：1.5.1 后台口令仅 `.env`；1.5.2 精简检查脚本；1.5.3 清理 ESLint error；**1.5.4** 收紧 `/api/content/*` 权限、修复后台内容读写链路，并补强搜索/后台动态渲染的转义处理。

### ✅ 核心能力（延续 1.x）

- ✅ **完整的研究院架构** - 5 个专业研究所 + 功能中心
- ✅ **响应式设计** - 桌面 / 平板 / 移动端
- ✅ **主题系统** - 亮色 / 暗色 / 高对比度，跟随系统与本地记忆
- ✅ **智能搜索** - Fuse.js 全文搜索（`/search`）
- ✅ **标签体系** - `/tags` 总览、`/tags/[tag]` 聚合；侧栏与首页入口
- ✅ **后台管理** - `/admin`（需登录）、内容列表与编辑器
- ✅ **学术内容渲染** - 公式、图表（Mermaid）、Markdown
- ✅ **Content Collections** - 类型化内容与校验脚本
- ✅ **工具链** - ESLint、Prettier、TypeScript、Vitest

### 📊 性能指标

- **总体积**: 2.62 MB
- **JavaScript**: 436.37 KB (14 个文件)
- **CSS**: 197.33 KB (4 个文件)
- **图片**: 53.86 KB (已优化)
- **字体**: 1.02 MB (KaTeX 数学字体)
- **构建时间**: < 3 秒
- **类型检查**: ✅ 无错误

## 🏛️ 研究院架构

本学院由多个专业研究所组成，每个研究所专注于特定领域的深度研究：

- 🤖 **AI研究所** - 人工智能技术与应用研究
- 💰 **经济研究所** - 经济理论与市场分析
- 🌐 **互联网研究所** - 网络技术与数字化转型
- 🧠 **哲学研究所** - 哲学思辨与人文思考
- 🔮 **未来研究所** - 前沿趋势与未来预测

## ✨ 核心功能

- 📚 **学术内容管理** - 支持数学公式、图表、代码高亮的专业内容渲染
- 🔍 **智能搜索** - 基于 Fuse.js 的全文搜索和内容推荐
- 📱 **响应式设计** - 完美适配桌面、平板和移动设备
- 🎨 **智能主题系统** - 亮色/暗色/高对比度主题，支持系统自动切换和用户偏好记忆
- 🌍 **多语言支持** - 中英文双语内容管理
- 🔒 **安全防护** - 完整的安全检查和防护机制
- 📊 **内容关联** - 跨研究所的内容标签和推荐系统
- ✅ **自动化质量检查** - 内容验证、性能分析、可访问性检查等脚本工具

## 📚 文档与后台入口

| 资源                                                                   | 说明                                                            |
| ---------------------------------------------------------------------- | --------------------------------------------------------------- |
| [`docs/README.md`](./docs/README.md)                                   | **文档索引**（UI 约定、回归清单、环境变量摘要）                 |
| [`docs/ui-conventions.md`](./docs/ui-conventions.md)                   | 主题与 Layout 约定、后台登录说明                                |
| [`docs/ui-regression-checklist.md`](./docs/ui-regression-checklist.md) | 发版前手工回归项                                                |
| [`.env.example`](./.env.example)                                       | 含 `ADMIN_USERNAME` / `ADMIN_PASSWORD` / `ADMIN_SESSION_SECRET` |

- **后台**：浏览器打开 **`/admin`** → 未登录跳转 **`/admin/login`**；侧栏
  **「后台管理」** 同址。须在 **`.env`** 中设置 **`ADMIN_PASSWORD`**（及建议
  **`ADMIN_SESSION_SECRET`**），代码中**不包含**默认口令。
- **后台 API**：**`/api/content/*`** 与后台页面共用同一登录态；草稿、内容统计与原始正文不再向匿名用户开放。
- **内容写入**：后台创建/编辑/删除会直接更新 **`src/content/*/*.md`** 文件，适合当前基于 Markdown 的内容管理方式。
- **本地开发**：尽量固定使用 `http://localhost:4321` 或 `http://127.0.0.1:4321`
  之一，避免 Cookie 跨主机不共享。

## 🚀 项目结构

```text
mad-magnitude/
├── public/                     # 静态资源
├── src/
│   ├── components/            # 可复用组件
│   │   ├── academic/         # 学术内容组件
│   │   ├── home/            # 首页组件
│   │   ├── institute/       # 研究所组件
│   │   ├── navigation/      # 导航组件
│   │   └── theme/           # 主题系统组件
│   │       ├── ThemeProvider.astro  # 主题提供者 (已完成)
│   │       └── ThemeToggle.astro    # 主题切换器 (开发中)
│   ├── content/              # 内容集合
│   │   ├── ai/              # AI研究所内容
│   │   ├── economics/       # 经济研究所内容
│   │   ├── future/          # 未来研究所内容
│   │   ├── internet/        # 互联网研究所内容
│   │   ├── philosophy/      # 哲学研究所内容
│   │   ├── logs/            # 研究日志
│   │   ├── news/            # 动态资讯
│   │   └── config.ts        # 内容类型配置
│   ├── layouts/              # 页面布局
│   │   ├── Layout.astro     # 基础布局
│   │   └── AcademicLayout.astro # 学术内容布局
│   ├── pages/                # 路由页面
│   │   ├── [institute]/     # 各研究所页面
│   │   ├── logs/            # 日志页面
│   │   ├── news/            # 资讯页面
│   │   └── index.astro      # 首页
│   ├── styles/               # 样式文件
│   │   ├── global.css       # 全局样式
│   │   ├── academic.css     # 学术样式
│   │   └── tokens/          # 设计令牌系统
│   │       ├── themes.ts    # 主题配置
│   │       ├── colors.ts    # 颜色令牌
│   │       ├── typography.ts # 字体令牌
│   │       └── animations.ts # 动画令牌
│   ├── utils/                # 工具函数
│   │   ├── content.ts       # 内容处理
│   │   ├── security.ts      # 安全工具
│   │   ├── theme.ts         # 主题工具函数
│   │   └── instituteManager.ts # 研究所管理
│   └── types/                # TypeScript 类型定义
│       ├── theme.ts         # 主题系统类型
│       └── ...              # 其他类型定义
├── scripts/                  # 构建和工具脚本
└── docs/                     # 项目文档（见 docs/README.md 索引）
    ├── README.md            # 文档索引与后台摘要
    ├── ui-conventions.md    # UI / 主题 / 后台约定
    ├── ui-regression-checklist.md # 回归清单
    └── …                    # 配色、内容管理等（若有）
```

## 🚀 快速开始

### 环境要求

- Node.js >= 18.0.0
- npm >= 9.0.0

### 安装和运行

```bash
# 克隆项目
git clone https://github.com/pennfly/pennfly-academy.git
cd mad-magnitude

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览构建结果
npm run preview
```

## 🧞 可用命令

### 开发命令

| 命令                | 说明                            |
| :------------------ | :------------------------------ |
| `npm run dev`       | 启动开发服务器 (localhost:4321) |
| `npm run build`     | 构建生产版本到 `./dist/`        |
| `npm run preview`   | 本地预览构建结果                |
| `npm run astro ...` | 运行 Astro CLI 命令             |

### 代码质量

| 命令                  | 说明                          |
| :-------------------- | :---------------------------- |
| `npm run lint`        | 检查并修复代码质量问题        |
| `npm run format`      | 使用 Prettier 格式化代码      |
| `npm run check`       | ESLint 检查（`lint:check`）   |
| `npm run check:basic` | ESLint + Prettier（不含 tsc） |

### 测试命令

| 命令                    | 说明                     |
| :---------------------- | :----------------------- |
| `npm run test`          | 运行测试套件             |
| `npm run test:ui`       | 启动测试 UI 界面         |
| `npm run test:coverage` | 运行测试并生成覆盖率报告 |
| `npm run test:run`      | 运行测试一次 (CI 模式)   |

### 安全检查

| 命令                     | 说明               |
| :----------------------- | :----------------- |
| `npm run security:check` | 运行综合安全检查   |
| `npm run security:audit` | npm 依赖安全审计   |
| `npm run security:full`  | 完整安全检查和审计 |

### 构建分析

| 命令                    | 说明             |
| :---------------------- | :--------------- |
| `npm run build:analyze` | 构建并分析包大小 |
| `npm run build:report`  | 生成完整构建报告 |
| `npm run analyze:size`  | 分析构建产物大小 |

### 内容管理

| 命令                      | 说明             |
| :------------------------ | :--------------- |
| `npm run create:research` | 创建新的研究内容 |
| `npm run create:log`      | 创建新的研究日志 |
| `npm run create:news`     | 创建新的动态资讯 |
| `npm run create:product`  | 创建新的产品发布 |

## 🎨 主题系统

项目集成了完整的主题管理系统，提供优秀的视觉体验和可访问性支持：

### 支持的主题

- **🌞 亮色主题** - 清爽明亮的日间阅读体验
- **🌙 暗色主题** - 护眼舒适的夜间阅读体验
- **⚡ 高对比度主题** - 符合无障碍访问标准的高对比度体验

### 智能特性

- **🔄 系统自动切换** - 根据操作系统主题偏好自动切换
- **💾 偏好记忆** - 用户选择的主题会自动保存到本地存储
- **📱 移动端适配** - 支持移动端浏览器主题色显示
- **🎭 平滑过渡** - 主题切换时的流畅动画效果
- **♿ 可访问性** - 尊重用户的动画偏好设置 (prefers-reduced-motion)

### 技术实现

- **静态 CSS 生成** - 高性能的主题切换，无运行时开销
- **CSS 自定义属性** - 完整的设计令牌系统
- **TypeScript 支持** - 完整的类型定义和 API
- **事件系统** - 主题变化的响应式事件通知

### 使用方法

```javascript
// 获取主题管理器
const themeManager = window.themeManager;

// 设置主题
themeManager.setTheme('dark');
themeManager.toggleTheme();

// 监听主题变化
window.addEventListener('themechange', event => {
  console.log('主题已切换到:', event.detail.theme);
});
```

## 🔧 技术栈

- **框架**: Astro 5.12.9 + TypeScript 5.9.2
- **样式**: Tailwind CSS 4.1.11 + CSS 自定义属性
- **主题系统**: 自研主题管理器 + 设计令牌系统
- **构建**: Vite + ESBuild
- **测试**: Vitest + Testing Library
- **代码质量**: ESLint + Prettier + Husky
- **安全**: ESLint Security + 自定义安全脚本
- **学术功能**: KaTeX + Mermaid + Highlight.js
- **搜索**: Fuse.js

## 📚 开发指南

### 添加新内容

1. **研究所文章**: 在 `src/content/[institute]/` 目录下创建 `.md` 文件
2. **研究日志**: 在 `src/content/logs/` 目录下创建日志文件
3. **动态资讯**: 在 `src/content/news/` 目录下创建资讯文件
4. **产品发布**: 在 `src/content/products/` 目录下创建产品文件

### 内容创建指南

参考 `CONTENT_CREATION_GUIDE.md` 和 `TAG_STANDARDS.md` 了解：

- 📝 **内容类型规范** - 详细的内容分类和格式要求
- 🏷️ **标签系统** - 统一的标签管理和使用规范
- ✍️ **写作规范** - 学术写作标准和最佳实践
- 🔍 **SEO 优化** - 搜索引擎优化指导

### 内容格式

所有内容文件都需要包含 frontmatter 元数据：

```yaml
---
title:
  zh: '中文标题'
  en: 'English Title'
description:
  zh: '中文描述'
publishDate: 2025-01-01
tags: ['tag1', 'tag2']
author: 'Pennfly'
# 根据内容类型添加特定字段
type: research | announcement | reflection | milestone # 动态资讯
category: ai | education | philosophy | technology # 研究报告
mood: thoughtful | critical | optimistic | analytical # 研究日志
---
```

### 学术功能

- **数学公式**: 使用 LaTeX 语法，支持行内 `$...$` 和块级 `$$...$$`
- **代码高亮**: 支持多种编程语言的语法高亮
- **图表**: 支持 Mermaid 图表渲染
- **目录导航**: 自动生成文章目录和阅读进度

## 🛡️ 安全特性

- **输入验证**: 所有用户输入都经过严格验证和清理
- **安全头**: 配置了完整的 HTTP 安全头
- **依赖审计**: 定期检查依赖包的安全漏洞
- **代码扫描**: ESLint 安全规则检查潜在安全问题

## 📖 文档资源

- [Astro 官方文档](https://docs.astro.build)
- [Tailwind CSS 文档](https://tailwindcss.com/docs)
- [TypeScript 文档](https://www.typescriptlang.org/docs)
- [Vitest 测试框架](https://vitest.dev)

## 🤝 贡献指南

1. Fork 本项目
2. 创建功能分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'Add some amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 创建 Pull Request

### 提交规范

本项目使用 [Conventional Commits](https://www.conventionalcommits.org/) 规范：

- `feat:` 新功能
- `fix:` 修复问题
- `docs:` 文档更新
- `style:` 代码格式调整
- `refactor:` 代码重构
- `test:` 测试相关
- `chore:` 构建或工具相关

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 📈 项目状态

### 当前版本: v1.0.0 (生产就绪)

- ✅ **核心功能** - 完整的研究院架构和内容管理
- ✅ **AI 自动化系统** - 15个钩子 + 4个指导文档，完全部署
- ✅ **性能优化** - 构建产物 2.62MB，加载时间 < 2s
- ✅ **可访问性** - WCAG 2.1 AA 标准合规
- ✅ **代码质量** - TypeScript 严格模式，ESLint + Prettier
- ✅ **测试覆盖** - 单元测试和集成测试
- ✅ **安全防护** - 完整的安全检查机制
- ✅ **文档完善** - 开发指南、使用文档、故障排除

### 下一版本: v1.1.0 (开发中)

- 🎨 **UI 前端优化** - 全面的用户界面和体验优化 (详见
  [UI 优化规格](docs/ui-frontend-optimization.md))
  - ✅ **设计令牌系统** - 完整的颜色、字体、间距等设计令牌配置
  - ✅ **主题系统架构** - 完整的主题管理系统，支持亮色/暗色/高对比度主题
  - 🚧 **响应式网格系统** - 优化移动端和平板体验，支持更多设备尺寸 (进行中)
  - 🚧
    **基础组件库重构** - 使用新设计系统重构 Button、Card、Typography 等组件 (进行中)
  - 📋 **交互体验优化** - 动画过渡、微交互和用户反馈系统 (待开始)
  - 📋 **内容展示优化** - 学术内容的最佳呈现方式和阅读体验 (待开始)
  - 📋 **导航和搜索体验** - 智能搜索界面和内容发现优化 (待开始)
  - 📋 **性能和加载优化** - 2秒首屏加载目标和60fps流畅体验 (待开始)
  - 📋 **可访问性增强** - WCAG 2.1 AA+ 标准和辅助技术支持 (待开始)
  - 📋 **个性化用户偏好** - 主题切换 UI、字体调节、语言设置等 (待开始)
- 🔍 **搜索功能增强** - Fuse.js 集成和搜索体验优化
- 🏷️ **标签系统完善** - 统一标签管理和跨研究所筛选
- 📈 **SEO 深度优化** - 结构化数据和社交媒体优化
- 🌐 **国际化准备** - 多语言路由和本地化支持

## 📞 联系方式

- 作者: Pennfly
- 主页: [https://pennfly.com](https://pennfly.com)
- 项目地址:
  [https://github.com/pennfly/pennfly-academy](https://github.com/pennfly/pennfly-academy)

---

⭐ 如果这个项目对你有帮助，请给它一个星标！
