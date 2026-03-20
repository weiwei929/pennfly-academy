---
# 动态资讯内容模板
# 专用于研究动态、公告、思考、里程碑等资讯内容

title:
  zh: '资讯标题'
  en: 'News Title' # 可选
description:
  zh: '资讯的简要描述，说明主要内容和重要性（建议50-150字）'
  en: 'Brief description of the news' # 可选
publishDate: 2025-01-21 # 必填
updateDate: 2025-01-21 # 可选，内容更新时填写
draft: false # 草稿状态
featured: false # 是否为特色内容
tags: ['动态', '资讯', '研究院'] # 建议3-5个资讯相关标签
author: 'Pennfly' # 默认作者
readingTime: 3 # 资讯文章通常较短
summary: '一句话总结资讯的核心内容或重要意义' # 用于搜索和列表展示

# 动态资讯专用字段
type: 'research' # 必填：research(研究动态)/announcement(公告)/reflection(思考)/milestone(里程碑)
relatedInstitute: ['economics', 'ai'] # 相关研究所：economics/philosophy/internet/ai/future

# 可选字段
relatedContent: [] # 相关文章ID
---

# 资讯标题

## 📢 资讯概要

简要说明这条资讯的主要内容...

## 🔍 详细内容

### 背景信息

提供必要的背景信息...

### 主要内容

详细描述资讯的主要内容...

### 重要意义

说明这条资讯的重要性和影响...

## 💡 个人观点

分享对这条资讯的个人看法和思考...

## 🔗 相关链接

### 延伸阅读

- [相关研究](../research/related-study.md)
- [背景资料](../news/background-info.md)

### 外部资源

- [官方公告](https://example.com)
- [新闻报道](https://example.com)

---

_资讯类型：{type} | 发布时间：{publishDate}_  
_相关研究所：{relatedInstitute}_
