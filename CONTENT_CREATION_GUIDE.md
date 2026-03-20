# 内容创作指南

## 📋 概述

本指南旨在帮助内容创作者快速上手，创建符合 Pennfly Private
Academy 标准的高质量内容。

## 🏗️ 内容架构

### 研究所分类

- **经济研究所** (`economics/`): 经济分析、市场研究、政策解读
- **哲学研究所** (`philosophy/`): 哲学思辨、伦理探讨、思想分析
- **互联网研究所** (`internet/`): 互联网行业分析、平台研究、数字化趋势
- **AI研究所** (`ai/`): AI技术研究、算法分析、伦理讨论
- **未来研究所** (`future/`): 未来趋势预测、前瞻性思考、场景分析

### 功能中心

- **动态资讯** (`news/`): 研究动态、公告、思考、里程碑
- **研究日志** (`logs/`): 日常研究记录、思考笔记、学习总结
- **产品发布** (`products/`): 产品发布、工具介绍、项目展示

## 📝 内容模板使用

### 1. 选择合适的模板

根据内容类型选择对应的模板文件：

```
templates/
├── standard-content-template.md    # 通用模板
├── economics-template.md           # 经济研究所
├── philosophy-template.md          # 哲学研究所
├── internet-template.md            # 互联网研究所
├── ai-template.md                  # AI研究所
├── future-template.md              # 未来研究所
├── news-template.md                # 动态资讯
├── log-template.md                 # 研究日志
└── products-template.md            # 产品发布
```

### 2. 复制模板到目标目录

将选择的模板复制到对应的内容目录：

```bash
# 示例：创建经济研究所文章
cp templates/economics-template.md src/content/economics/new-article.md
```

### 3. 填写元数据

根据模板中的注释填写所有必填字段和相关的可选字段。

## 🏷️ 元数据规范

### 必填字段

- **title**: 双语标题（中文必填，英文可选）
- **description**: 双语描述（中文必填，英文可选）
- **publishDate**: 发布日期（YYYY-MM-DD格式）
- **tags**: 标签数组（建议3-5个中文标签）
- **author**: 作者（默认'Pennfly'）

### 推荐字段

- **summary**: 一句话总结（用于搜索和列表展示）
- **readingTime**: 预估阅读时间（分钟）
- **updateDate**: 更新日期（内容修改时填写）
- **featured**: 是否为特色内容（重要文章设为true）

### 研究所专用字段

#### 经济研究所

- **analysisType**: 分析类型（market/policy/theory/data）
- **dataSource**: 数据来源说明

#### 哲学研究所

- **philosophyBranch**: 哲学分支（ethics/metaphysics/epistemology/logic/aesthetics）
- **thinkers**: 相关思想家数组

#### 互联网研究所

- **industry**: 行业类型（social/ecommerce/fintech/education/entertainment）
- **companies**: 相关公司数组

#### AI研究所

- **aiField**: AI领域（ml/nlp/cv/robotics/ethics/agi）
- **techStack**: 技术栈数组
- **models**: 相关AI模型数组

#### 未来研究所

- **timeHorizon**: 时间范围（short/medium/long）
- **domains**: 涉及领域数组
- **confidence**: 预测信心度（low/medium/high）

#### 动态资讯

- **type**: 资讯类型（research/announcement/reflection/milestone）
- **relatedInstitute**: 相关研究所数组

#### 产品发布

- **demo**: 产品演示链接

#### 研究日志

- **date**: 日志日期
- **mood**: 心情状态（thoughtful/critical/optimistic/analytical）
- **relatedInstitute**: 相关研究所数组

## 📖 内容结构建议

### 标准文章结构

```markdown
# 文章标题

## 🎯 核心观点

> 用一句话总结文章的核心观点

## 📝 内容概述

简要介绍文章的主要内容

## 🔍 详细分析

### 主要观点1

### 主要观点2

## 💡 个人思考

分享个人的思考和见解

## 🔗 相关链接

### 延伸阅读

### 参考资料

---

_最后更新：{updateDate} | 作者：{author}_
```

### 使用表情符号

建议使用表情符号来增强内容的可读性：

- 🎯 核心观点/目标
- 📝 内容/概述
- 🔍 分析/深入
- 💡 思考/洞察
- 📊 数据/图表
- 🚀 未来/发展
- ⚠️ 警告/风险
- 🔗 链接/资源
- 💭 思考/反思
- 🌍 全球/宏观

## 🏷️ 标签使用规范

### 标签原则

1. **中文优先**: 使用中文标签，便于中文用户理解
2. **数量适中**: 每篇文章3-5个标签
3. **层次清晰**: 包含通用标签和专业标签
4. **避免重复**: 不使用意思相近的标签

### 推荐标签库

#### 通用标签

- 研究分析、趋势预测、个人思考、深度解读、案例研究

#### 经济研究所

- 经济分析、市场研究、政策解读、数据分析、投资建议

#### 哲学研究所

- 哲学思辨、伦理探讨、思想分析、批判思考、价值观念

#### 互联网研究所

- 互联网、平台经济、数字化、商业模式、行业分析

#### AI研究所

- 人工智能、机器学习、技术伦理、算法分析、AI应用

#### 未来研究所

- 未来预测、趋势分析、前瞻思考、场景分析、技术发展

## ✅ 内容质量检查清单

### 发布前检查

- [ ] 所有必填元数据已填写
- [ ] 标题简洁明确，描述准确
- [ ] 标签数量适中（3-5个）
- [ ] 内容结构清晰，逻辑连贯
- [ ] 语言表达准确，无明显错误
- [ ] 相关链接有效可访问
- [ ] 图片（如有）已优化压缩

### 内容质量标准

- **原创性**: 内容应为原创或有明确的引用说明
- **准确性**: 事实和数据应准确可靠
- **深度性**: 提供有价值的分析和洞察
- **可读性**: 结构清晰，表达流畅
- **时效性**: 内容应具有时效性和相关性

## 🔧 常用工具和资源

### Markdown 编辑器

- Typora（推荐）
- Obsidian
- VS Code + Markdown 插件

### 图片处理

- TinyPNG（在线压缩）
- ImageOptim（Mac）
- GIMP（免费图像编辑）

### 参考资源

- [Markdown 语法指南](https://markdown.com.cn/)
- [学术写作规范](https://example.com)
- [内容创作最佳实践](https://example.com)

## 🚀 发布流程

### 1. 内容创作

使用模板创建内容，填写完整的元数据

### 2. 本地预览

使用开发环境预览内容效果

### 3. 质量检查

按照检查清单进行内容质量检查

### 4. 提交发布

通过 Git 提交内容，触发自动构建部署

### 5. 验证上线

检查线上内容是否正常显示

## 📞 获取帮助

如果在内容创作过程中遇到问题，可以：

1. 查看现有内容作为参考
2. 参考模板文件中的注释说明
3. 查看构建日志中的错误信息
4. 联系技术支持获取帮助

---

_本指南会根据实际使用情况持续更新和完善_
