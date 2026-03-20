#!/usr/bin/env node

/**
 * 标签分析脚本
 * 用于分析和统计内容文件中的标签使用情况
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import matter from 'gray-matter';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 内容目录路径
const CONTENT_DIR = path.join(__dirname, '../src/content');

// 分析结果
const analysis = {
  totalFiles: 0,
  totalTags: 0,
  uniqueTags: new Set(),
  tagFrequency: {},
  tagsByCollection: {},
  duplicateTags: [],
  inconsistentTags: [],
  emptyTags: [],
  longTags: [],
  recommendations: [],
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
 * 标准化标签（用于检测重复）
 */
function normalizeTag(tag) {
  return tag
    .toLowerCase()
    .trim()
    .replace(/[^\w\u4e00-\u9fa5]/g, '');
}

/**
 * 检测相似标签
 */
function findSimilarTags(tags) {
  const similar = [];
  const normalized = {};

  for (const tag of tags) {
    const norm = normalizeTag(tag);
    if (normalized[norm]) {
      similar.push({
        original: normalized[norm],
        duplicate: tag,
        normalized: norm,
      });
    } else {
      normalized[norm] = tag;
    }
  }

  return similar;
}

/**
 * 分析单个文件的标签
 */
function analyzeFileTags(filePath) {
  const relativePath = path.relative(CONTENT_DIR, filePath);
  const collection = relativePath.split(path.sep)[0];

  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const { data: frontmatter } = matter(content);

    analysis.totalFiles++;

    if (!frontmatter.tags) {
      analysis.emptyTags.push(relativePath);
      return;
    }

    const tags = Array.isArray(frontmatter.tags) ? frontmatter.tags : [frontmatter.tags];

    // 初始化集合统计
    if (!analysis.tagsByCollection[collection]) {
      analysis.tagsByCollection[collection] = {
        files: 0,
        tags: new Set(),
        frequency: {},
      };
    }

    analysis.tagsByCollection[collection].files++;

    for (const tag of tags) {
      if (typeof tag !== 'string') continue;

      const trimmedTag = tag.trim();
      if (!trimmedTag) continue;

      // 全局统计
      analysis.totalTags++;
      analysis.uniqueTags.add(trimmedTag);
      analysis.tagFrequency[trimmedTag] = (analysis.tagFrequency[trimmedTag] || 0) + 1;

      // 集合统计
      analysis.tagsByCollection[collection].tags.add(trimmedTag);
      analysis.tagsByCollection[collection].frequency[trimmedTag] =
        (analysis.tagsByCollection[collection].frequency[trimmedTag] || 0) + 1;

      // 检查长标签
      if (trimmedTag.length > 10) {
        analysis.longTags.push({
          tag: trimmedTag,
          file: relativePath,
          length: trimmedTag.length,
        });
      }
    }
  } catch (error) {
    console.error(`❌ 分析文件失败: ${relativePath}`, error.message);
  }
}

/**
 * 生成标签建议
 */
function generateRecommendations() {
  const recs = [];

  // 检测重复和相似标签
  const allTags = Array.from(analysis.uniqueTags);
  const similarTags = findSimilarTags(allTags);

  if (similarTags.length > 0) {
    recs.push({
      type: 'duplicate',
      title: '发现相似或重复标签',
      items: similarTags,
      suggestion: '建议统一使用一个标签名称',
    });
  }

  // 检测使用频率低的标签
  const lowFreqTags = Object.entries(analysis.tagFrequency)
    .filter(([tag, freq]) => freq === 1)
    .map(([tag]) => tag);

  if (lowFreqTags.length > 0) {
    recs.push({
      type: 'low_frequency',
      title: '只使用一次的标签',
      items: lowFreqTags.slice(0, 10), // 只显示前10个
      count: lowFreqTags.length,
      suggestion: '考虑是否可以合并到更通用的标签',
    });
  }

  // 检测高频标签
  const highFreqTags = Object.entries(analysis.tagFrequency)
    .filter(([tag, freq]) => freq >= 3)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10);

  if (highFreqTags.length > 0) {
    recs.push({
      type: 'high_frequency',
      title: '高频使用标签（建议作为核心标签）',
      items: highFreqTags,
      suggestion: '这些标签使用频率高，建议作为标准标签库的核心',
    });
  }

  // 检测长标签
  if (analysis.longTags.length > 0) {
    recs.push({
      type: 'long_tags',
      title: '过长的标签',
      items: analysis.longTags.slice(0, 5),
      count: analysis.longTags.length,
      suggestion: '建议使用更简洁的标签名称',
    });
  }

  // 检测空标签
  if (analysis.emptyTags.length > 0) {
    recs.push({
      type: 'empty_tags',
      title: '缺少标签的文件',
      items: analysis.emptyTags,
      suggestion: '建议为这些文件添加合适的标签',
    });
  }

  return recs;
}

/**
 * 生成标签规范建议
 */
function generateTagStandards() {
  const standards = {
    coreCategories: {
      研究领域: ['人工智能', '经济分析', '哲学思辨', '互联网', '未来预测'],
      内容类型: ['研究报告', '思考笔记', '产品介绍', '技术分析', '趋势预测'],
      技术相关: ['AI工具', '数据分析', '技术伦理', '算法研究'],
      方法论: ['案例研究', '理论分析', '实证研究', '比较研究'],
    },
    namingRules: [
      '使用中文标签，便于中文用户理解',
      '标签长度控制在2-6个字符',
      '避免使用过于具体的标签',
      '优先使用名词，避免动词和形容词',
      '保持标签的一致性和标准化',
    ],
    usageGuidelines: [
      '每篇文章使用3-5个标签',
      '至少包含一个研究领域标签',
      '至少包含一个内容类型标签',
      '可以添加1-2个特定技术或方法标签',
      '避免使用重复意义的标签',
    ],
  };

  return standards;
}

/**
 * 生成分析报告
 */
function generateReport() {
  console.log('\n🏷️  标签系统分析报告');
  console.log('='.repeat(50));

  // 基础统计
  console.log(`\n📊 基础统计:`);
  console.log(`  总文件数: ${analysis.totalFiles}`);
  console.log(`  总标签数: ${analysis.totalTags}`);
  console.log(`  唯一标签数: ${analysis.uniqueTags.size}`);
  console.log(`  平均每文件标签数: ${(analysis.totalTags / analysis.totalFiles).toFixed(1)}`);

  // 按集合统计
  console.log(`\n📁 按集合统计:`);
  for (const [collection, stats] of Object.entries(analysis.tagsByCollection)) {
    console.log(`  ${collection}: ${stats.files} 个文件, ${stats.tags.size} 个唯一标签`);
  }

  // 标签频率排行
  console.log(`\n🔥 标签使用频率排行 (前15个):`);
  const sortedTags = Object.entries(analysis.tagFrequency)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 15);

  for (const [tag, freq] of sortedTags) {
    console.log(`  ${tag}: ${freq} 次`);
  }

  // 生成建议
  const recommendations = generateRecommendations();
  analysis.recommendations = recommendations;

  if (recommendations.length > 0) {
    console.log(`\n💡 优化建议:`);
    for (const rec of recommendations) {
      console.log(`\n  ${rec.title}:`);
      if (rec.type === 'duplicate') {
        for (const item of rec.items.slice(0, 5)) {
          console.log(`    "${item.original}" ↔ "${item.duplicate}"`);
        }
      } else if (rec.type === 'high_frequency') {
        for (const [tag, freq] of rec.items) {
          console.log(`    ${tag} (${freq}次)`);
        }
      } else if (rec.type === 'low_frequency') {
        console.log(`    ${rec.count} 个标签只使用了1次`);
        console.log(`    示例: ${rec.items.slice(0, 5).join(', ')}`);
      } else if (rec.type === 'long_tags') {
        for (const item of rec.items) {
          console.log(`    "${item.tag}" (${item.length}字符) - ${item.file}`);
        }
      } else if (rec.type === 'empty_tags') {
        for (const file of rec.items) {
          console.log(`    ${file}`);
        }
      }
      console.log(`    建议: ${rec.suggestion}`);
    }
  }

  // 标签规范建议
  const standards = generateTagStandards();
  console.log(`\n📋 建议的标签规范:`);
  console.log(`\n  核心标签分类:`);
  for (const [category, tags] of Object.entries(standards.coreCategories)) {
    console.log(`    ${category}: ${tags.join(', ')}`);
  }

  console.log(`\n  命名规则:`);
  for (const rule of standards.namingRules) {
    console.log(`    - ${rule}`);
  }

  console.log(`\n  使用指南:`);
  for (const guideline of standards.usageGuidelines) {
    console.log(`    - ${guideline}`);
  }

  console.log('\n✅ 分析完成!');

  return {
    analysis,
    recommendations,
    standards,
  };
}

/**
 * 主函数
 */
function main() {
  console.log('🔍 开始分析标签系统...');

  const contentFiles = getContentFiles(CONTENT_DIR);

  for (const file of contentFiles) {
    analyzeFileTags(file);
  }

  return generateReport();
}

// 运行分析
const result = main();

// 导出结果供其他脚本使用
export default result;
