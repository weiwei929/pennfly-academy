#!/usr/bin/env node

/**
 * 标签优化脚本
 * 用于统一、清理和规范化内容文件中的标签
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import matter from 'gray-matter';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 内容目录路径
const CONTENT_DIR = path.join(__dirname, '../src/content');

// 标签映射规则 - 将旧标签映射到新的标准标签
const TAG_MAPPING = {
  // 研究领域标签统一
  人工智能: '人工智能',
  AI: '人工智能',
  机器学习: '人工智能',
  深度学习: '人工智能',

  经济分析: '经济分析',
  数字经济: '经济分析',
  市场分析: '经济分析',
  经济研究: '经济分析',

  哲学思辨: '哲学思辨',
  哲学: '哲学思辨',
  伦理学: '哲学思辨',
  道德哲学: '哲学思辨',

  互联网研究: '互联网研究',
  平台经济: '互联网研究',
  数字化转型: '互联网研究',
  网络效应: '互联网研究',

  未来预测: '未来预测',
  趋势分析: '未来预测',
  前瞻思考: '未来预测',

  // 内容类型标签统一
  研究报告: '研究报告',
  学术研究: '研究报告',
  深度分析: '研究报告',

  思考笔记: '思考笔记',
  个人思考: '思考笔记',
  思考: '思考笔记',
  反思: '思考笔记',

  产品介绍: '产品介绍',
  产品: '产品介绍',
  工具介绍: '产品介绍',

  技术分析: '技术分析',
  技术研究: '技术分析',
  算法分析: '技术分析',

  // 技术相关标签统一
  AI工具: 'AI工具',
  人工智能工具: 'AI工具',
  智能工具: 'AI工具',

  数据分析: '数据分析',
  数据科学: '数据分析',
  数据挖掘: '数据分析',

  技术伦理: '技术伦理',
  伦理: '技术伦理',
  AI伦理: '技术伦理',
  人工智能伦理: '技术伦理',

  算法研究: '算法研究',
  算法: '算法研究',
  机器学习算法: '算法研究',

  // 方法论标签统一
  案例研究: '案例研究',
  案例分析: '案例研究',

  理论分析: '理论分析',
  理论研究: '理论分析',

  实证研究: '实证研究',
  实证分析: '实证研究',

  比较研究: '比较研究',
  比较分析: '比较研究',

  // 特定领域标签
  知识管理: '知识管理',
  知识图谱: '知识管理',
  信息管理: '知识管理',

  用户体验: '用户体验',
  UX: '用户体验',
  交互设计: '用户体验',

  系统设计: '系统设计',
  架构设计: '系统设计',
  软件设计: '系统设计',

  // 其他常用标签
  创新: '创新',
  技术创新: '创新',
  产品创新: '创新',

  效率: '效率',
  效率工具: '效率',
  生产力: '效率',

  安全: '安全',
  网络安全: '安全',
  信息安全: '安全',
  AI安全: '安全',

  治理: '治理',
  AI治理: '治理',
  技术治理: '治理',
  数字治理: '治理',
};

// 标准标签库
const STANDARD_TAGS = {
  // 研究领域 (必选其一)
  research_fields: ['人工智能', '经济分析', '哲学思辨', '互联网研究', '未来预测'],

  // 内容类型 (必选其一)
  content_types: ['研究报告', '思考笔记', '产品介绍', '技术分析', '趋势预测', '案例研究'],

  // 技术相关 (可选)
  tech_related: ['AI工具', '数据分析', '技术伦理', '算法研究', '知识管理', '用户体验', '系统设计'],

  // 方法论 (可选)
  methodology: ['理论分析', '实证研究', '比较研究', '定量分析', '定性研究'],

  // 通用标签 (可选)
  general: ['创新', '效率', '安全', '治理', '协作', '学习', '实践'],
};

// 优化统计
const stats = {
  totalFiles: 0,
  optimizedFiles: 0,
  changes: [],
  tagChanges: {
    mapped: 0,
    removed: 0,
    added: 0,
  },
};

/**
 * 获取所有内容文件
 */
function getContentFiles(dir, files = []) {
  const items = fs.readdirSync(dir);

  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory() && item !== 'templates') {
      getContentFiles(fullPath, files);
    } else if (stat.isFile() && item.endsWith('.md') && !item.startsWith('.')) {
      files.push(fullPath);
    }
  }

  return files;
}

/**
 * 映射标签到标准标签
 */
function mapTag(tag) {
  const trimmed = tag.trim();
  return TAG_MAPPING[trimmed] || trimmed;
}

/**
 * 验证标签是否在标准库中
 */
function isStandardTag(tag) {
  const allStandardTags = [
    ...STANDARD_TAGS.research_fields,
    ...STANDARD_TAGS.content_types,
    ...STANDARD_TAGS.tech_related,
    ...STANDARD_TAGS.methodology,
    ...STANDARD_TAGS.general,
  ];
  return allStandardTags.includes(tag);
}

/**
 * 为内容推荐标签
 */
function recommendTags(content, existingTags, collection) {
  const recommendations = [];
  const contentLower = content.toLowerCase();

  // 根据集合推荐研究领域标签
  const collectionToField = {
    ai: '人工智能',
    economics: '经济分析',
    philosophy: '哲学思辨',
    internet: '互联网研究',
    future: '未来预测',
  };

  const fieldTag = collectionToField[collection];
  if (fieldTag && !existingTags.includes(fieldTag)) {
    recommendations.push(fieldTag);
  }

  // 根据内容推荐类型标签
  if (
    contentLower.includes('产品') ||
    contentLower.includes('工具') ||
    contentLower.includes('系统')
  ) {
    if (!existingTags.some(tag => STANDARD_TAGS.content_types.includes(tag))) {
      recommendations.push('产品介绍');
    }
  } else if (contentLower.includes('分析') || contentLower.includes('研究')) {
    if (!existingTags.some(tag => STANDARD_TAGS.content_types.includes(tag))) {
      recommendations.push('研究报告');
    }
  } else if (contentLower.includes('思考') || contentLower.includes('反思')) {
    if (!existingTags.some(tag => STANDARD_TAGS.content_types.includes(tag))) {
      recommendations.push('思考笔记');
    }
  }

  // 根据关键词推荐技术标签
  if (contentLower.includes('ai') || contentLower.includes('人工智能')) {
    if (!existingTags.includes('AI工具') && contentLower.includes('工具')) {
      recommendations.push('AI工具');
    }
  }

  if (contentLower.includes('伦理') || contentLower.includes('道德')) {
    if (!existingTags.includes('技术伦理')) {
      recommendations.push('技术伦理');
    }
  }

  return recommendations.slice(0, 2); // 最多推荐2个标签
}

/**
 * 优化单个文件的标签
 */
function optimizeFileTags(filePath) {
  const relativePath = path.relative(CONTENT_DIR, filePath);
  const collection = relativePath.split(path.sep)[0];

  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const { data: frontmatter, content: bodyContent } = matter(content);

    stats.totalFiles++;

    if (!frontmatter.tags || !Array.isArray(frontmatter.tags)) {
      // 如果没有标签，尝试推荐一些
      const recommended = recommendTags(bodyContent, [], collection);
      if (recommended.length > 0) {
        frontmatter.tags = recommended;
        stats.changes.push({
          file: relativePath,
          type: 'added_missing_tags',
          changes: [`添加推荐标签: ${recommended.join(', ')}`],
        });
        stats.tagChanges.added += recommended.length;
      }
    } else {
      const originalTags = [...frontmatter.tags];
      const changes = [];

      // 映射和清理标签
      let newTags = frontmatter.tags
        .map(tag => {
          const mapped = mapTag(tag);
          if (mapped !== tag) {
            changes.push(`"${tag}" → "${mapped}"`);
            stats.tagChanges.mapped++;
          }
          return mapped;
        })
        .filter((tag, index, arr) => arr.indexOf(tag) === index); // 去重

      // 移除非标准标签（可选，这里我们保留但记录）
      const nonStandardTags = newTags.filter(tag => !isStandardTag(tag));
      if (nonStandardTags.length > 0) {
        changes.push(`非标准标签: ${nonStandardTags.join(', ')}`);
      }

      // 推荐缺失的核心标签
      const hasResearchField = newTags.some(tag => STANDARD_TAGS.research_fields.includes(tag));
      const hasContentType = newTags.some(tag => STANDARD_TAGS.content_types.includes(tag));

      if (!hasResearchField || !hasContentType) {
        const recommended = recommendTags(bodyContent, newTags, collection);
        for (const rec of recommended) {
          if (!newTags.includes(rec)) {
            newTags.push(rec);
            changes.push(`推荐添加: "${rec}"`);
            stats.tagChanges.added++;
          }
        }
      }

      // 限制标签数量（3-5个）
      if (newTags.length > 5) {
        const removed = newTags.splice(5);
        changes.push(`移除多余标签: ${removed.join(', ')}`);
        stats.tagChanges.removed += removed.length;
      }

      // 如果有变化，更新文件
      if (changes.length > 0 || JSON.stringify(originalTags) !== JSON.stringify(newTags)) {
        frontmatter.tags = newTags;

        stats.changes.push({
          file: relativePath,
          type: 'optimized_tags',
          original: originalTags,
          new: newTags,
          changes: changes,
        });
      }
    }

    // 写回文件
    const hasChanges = stats.changes.some(change => change.file === relativePath);
    if (hasChanges) {
      const newContent = matter.stringify(bodyContent, frontmatter);
      fs.writeFileSync(filePath, newContent, 'utf8');
      stats.optimizedFiles++;
    }
  } catch (error) {
    console.error(`❌ 优化文件失败: ${relativePath}`, error.message);
  }
}

/**
 * 生成标签规范文档
 */
function generateTagStandards() {
  const standardsContent = `# 标签使用规范

## 📋 标签分类体系

### 🔬 研究领域标签 (必选其一)
${STANDARD_TAGS.research_fields.map(tag => `- **${tag}**`).join('\n')}

### 📝 内容类型标签 (必选其一)  
${STANDARD_TAGS.content_types.map(tag => `- **${tag}**`).join('\n')}

### 🛠️ 技术相关标签 (可选)
${STANDARD_TAGS.tech_related.map(tag => `- **${tag}**`).join('\n')}

### 📊 方法论标签 (可选)
${STANDARD_TAGS.methodology.map(tag => `- **${tag}**`).join('\n')}

### 🌟 通用标签 (可选)
${STANDARD_TAGS.general.map(tag => `- **${tag}**`).join('\n')}

## 📏 使用规则

### 数量要求
- 每篇文章使用 **3-5个标签**
- 至少包含 **1个研究领域标签**
- 至少包含 **1个内容类型标签**
- 可以添加 **1-2个技术或方法标签**

### 命名规范
- 使用 **中文标签**，便于中文用户理解
- 标签长度控制在 **2-6个字符**
- 优先使用 **名词**，避免动词和形容词
- 保持标签的 **一致性和标准化**

### 选择指南
- **研究领域标签**: 根据文章所属的研究所选择
- **内容类型标签**: 根据文章的性质和目的选择
- **技术标签**: 根据涉及的具体技术或工具选择
- **方法标签**: 根据使用的研究方法选择

## 🔄 标签映射表

以下是常见标签的标准化映射：

### 研究领域映射
- AI, 机器学习, 深度学习 → **人工智能**
- 数字经济, 市场分析, 经济研究 → **经济分析**
- 哲学, 伦理学, 道德哲学 → **哲学思辨**
- 平台经济, 数字化转型 → **互联网研究**
- 趋势分析, 前瞻思考 → **未来预测**

### 内容类型映射
- 学术研究, 深度分析 → **研究报告**
- 个人思考, 思考, 反思 → **思考笔记**
- 产品, 工具介绍 → **产品介绍**
- 技术研究, 算法分析 → **技术分析**

### 技术相关映射
- 人工智能工具, 智能工具 → **AI工具**
- 数据科学, 数据挖掘 → **数据分析**
- 伦理, AI伦理, 人工智能伦理 → **技术伦理**
- 算法, 机器学习算法 → **算法研究**

## ✅ 质量检查

使用以下命令检查标签质量：

\`\`\`bash
# 分析当前标签使用情况
npm run analyze:tags

# 优化标签（自动修复）
npm run optimize:tags

# 检查内容元数据（包括标签）
npm run check:metadata
\`\`\`

## 📝 创作建议

1. **创作前**: 参考标签规范，预先规划要使用的标签
2. **创作中**: 在模板中填写合适的标签
3. **创作后**: 运行检查命令验证标签质量
4. **发布前**: 确保标签符合规范要求

---

_本规范会根据实际使用情况持续更新和完善_`;

  fs.writeFileSync(path.join(__dirname, '../TAG_STANDARDS.md'), standardsContent, 'utf8');
}

/**
 * 生成优化报告
 */
function generateReport() {
  console.log('\n🏷️  标签优化报告');
  console.log('='.repeat(50));

  console.log(`\n📊 优化统计:`);
  console.log(`  检查文件数: ${stats.totalFiles}`);
  console.log(`  优化文件数: ${stats.optimizedFiles}`);
  console.log(`  优化率: ${((stats.optimizedFiles / stats.totalFiles) * 100).toFixed(1)}%`);

  console.log(`\n🔄 标签变更统计:`);
  console.log(`  映射标签: ${stats.tagChanges.mapped} 个`);
  console.log(`  添加标签: ${stats.tagChanges.added} 个`);
  console.log(`  移除标签: ${stats.tagChanges.removed} 个`);

  if (stats.changes.length > 0) {
    console.log(`\n✅ 优化详情:`);
    for (const change of stats.changes) {
      console.log(`  📄 ${change.file}`);
      if (change.type === 'optimized_tags') {
        console.log(`    原标签: [${change.original.join(', ')}]`);
        console.log(`    新标签: [${change.new.join(', ')}]`);
        for (const changeDesc of change.changes) {
          console.log(`    - ${changeDesc}`);
        }
      } else if (change.type === 'added_missing_tags') {
        for (const changeDesc of change.changes) {
          console.log(`    - ${changeDesc}`);
        }
      }
    }
  }

  console.log(`\n💡 后续建议:`);
  console.log(`  1. 查看生成的 TAG_STANDARDS.md 了解标签规范`);
  console.log(`  2. 运行 npm run analyze:tags 查看优化效果`);
  console.log(`  3. 在创作新内容时参考标签规范`);
  console.log(`  4. 定期运行标签优化保持一致性`);

  console.log('\n✅ 优化完成!');
}

/**
 * 主函数
 */
function main() {
  console.log('🔧 开始优化标签系统...');

  const contentFiles = getContentFiles(CONTENT_DIR);

  for (const file of contentFiles) {
    optimizeFileTags(file);
  }

  // 生成标签规范文档
  generateTagStandards();

  generateReport();
}

// 运行优化
main();
