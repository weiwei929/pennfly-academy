#!/usr/bin/env node

/**
 * 内容元数据自动修复脚本
 * 用于自动补充缺失的元数据字段
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import matter from 'gray-matter';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 内容目录路径
const CONTENT_DIR = path.join(__dirname, '../src/content');

// 修复统计
const stats = {
  totalFiles: 0,
  fixedFiles: 0,
  fixes: [],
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
 * 估算阅读时间（基于字数）
 */
function estimateReadingTime(content) {
  // 移除frontmatter
  const { content: bodyContent } = matter(content);

  // 计算中文字符数和英文单词数
  const chineseChars = (bodyContent.match(/[\u4e00-\u9fa5]/g) || []).length;
  const englishWords = (bodyContent.match(/[a-zA-Z]+/g) || []).length;

  // 中文阅读速度约300字/分钟，英文约200词/分钟
  const chineseTime = chineseChars / 300;
  const englishTime = englishWords / 200;

  const totalTime = Math.max(1, Math.round(chineseTime + englishTime));
  return totalTime;
}

/**
 * 从内容中提取摘要
 */
function extractSummary(content) {
  const { content: bodyContent } = matter(content);

  // 查找核心观点部分
  const coreViewMatch = bodyContent.match(/>\s*(.+)/);
  if (coreViewMatch) {
    return coreViewMatch[1].trim();
  }

  // 查找第一段内容
  const paragraphs = bodyContent.split('\n\n');
  for (const paragraph of paragraphs) {
    const cleaned = paragraph.replace(/[#*>\-\s]/g, '').trim();
    if (cleaned.length > 20 && cleaned.length < 200) {
      return cleaned;
    }
  }

  return '';
}

/**
 * 修复单个文件的元数据
 */
function fixFileMetadata(filePath) {
  const relativePath = path.relative(CONTENT_DIR, filePath);
  const collection = relativePath.split('/')[0];

  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const { data: frontmatter, content: bodyContent } = matter(content);

    stats.totalFiles++;
    let hasChanges = false;
    const fixes = [];

    // 补充author字段
    if (!frontmatter.author) {
      frontmatter.author = 'Pennfly';
      fixes.push('添加author字段');
      hasChanges = true;
    }

    // 补充draft字段
    if (frontmatter.draft === undefined) {
      frontmatter.draft = false;
      fixes.push('添加draft字段');
      hasChanges = true;
    }

    // 补充featured字段
    if (frontmatter.featured === undefined) {
      frontmatter.featured = false;
      fixes.push('添加featured字段');
      hasChanges = true;
    }

    // 补充readingTime字段
    if (!frontmatter.readingTime) {
      frontmatter.readingTime = estimateReadingTime(content);
      fixes.push(`添加readingTime字段: ${frontmatter.readingTime}分钟`);
      hasChanges = true;
    }

    // 补充summary字段
    if (!frontmatter.summary) {
      const summary = extractSummary(content);
      if (summary) {
        frontmatter.summary = summary;
        fixes.push('添加summary字段');
        hasChanges = true;
      }
    }

    // 修复title格式
    if (frontmatter.title && typeof frontmatter.title === 'string') {
      frontmatter.title = {
        zh: frontmatter.title,
        en: '', // 需要手动填写
      };
      fixes.push('修复title格式为对象');
      hasChanges = true;
    }

    // 修复description格式
    if (frontmatter.description && typeof frontmatter.description === 'string') {
      frontmatter.description = {
        zh: frontmatter.description,
        en: '', // 需要手动填写
      };
      fixes.push('修复description格式为对象');
      hasChanges = true;
    }

    // 确保tags是数组
    if (frontmatter.tags && !Array.isArray(frontmatter.tags)) {
      frontmatter.tags = [frontmatter.tags];
      fixes.push('修复tags格式为数组');
      hasChanges = true;
    }

    // 根据集合类型添加特定字段
    if (collection === 'economics' && !frontmatter.analysisType) {
      frontmatter.analysisType = 'market'; // 默认值
      fixes.push('添加analysisType字段');
      hasChanges = true;
    }

    if (collection === 'philosophy' && !frontmatter.philosophyBranch) {
      frontmatter.philosophyBranch = 'ethics'; // 默认值
      fixes.push('添加philosophyBranch字段');
      hasChanges = true;
    }

    if (collection === 'internet' && !frontmatter.industry) {
      frontmatter.industry = 'social'; // 默认值
      fixes.push('添加industry字段');
      hasChanges = true;
    }

    if (collection === 'ai' && !frontmatter.aiField) {
      frontmatter.aiField = 'ml'; // 默认值
      fixes.push('添加aiField字段');
      hasChanges = true;
    }

    if (collection === 'future' && !frontmatter.timeHorizon) {
      frontmatter.timeHorizon = 'medium'; // 默认值
      fixes.push('添加timeHorizon字段');
      hasChanges = true;
    }

    if (collection === 'news' && !frontmatter.type) {
      frontmatter.type = 'research'; // 默认值
      fixes.push('添加type字段');
      hasChanges = true;
    }

    // 如果有修改，写回文件
    if (hasChanges) {
      const newContent = matter.stringify(bodyContent, frontmatter);
      fs.writeFileSync(filePath, newContent, 'utf8');

      stats.fixedFiles++;
      stats.fixes.push({
        file: relativePath,
        fixes: fixes,
      });
    }
  } catch (error) {
    console.error(`❌ 修复文件失败: ${relativePath}`, error.message);
  }
}

/**
 * 生成修复报告
 */
function generateReport() {
  console.log('\n📋 内容元数据修复报告');
  console.log('='.repeat(50));

  console.log(`\n📊 统计信息:`);
  console.log(`  检查文件数: ${stats.totalFiles}`);
  console.log(`  修复文件数: ${stats.fixedFiles}`);
  console.log(`  修复率: ${((stats.fixedFiles / stats.totalFiles) * 100).toFixed(1)}%`);

  // 显示修复详情
  if (stats.fixes.length > 0) {
    console.log(`\n✅ 修复详情:`);
    for (const fix of stats.fixes) {
      console.log(`  📄 ${fix.file}`);
      for (const change of fix.fixes) {
        console.log(`    - ${change}`);
      }
    }
  }

  console.log(`\n💡 后续建议:`);
  console.log(`  1. 检查自动生成的英文标题和描述`);
  console.log(`  2. 验证自动设置的默认值是否合适`);
  console.log(`  3. 运行构建测试确保没有错误`);

  console.log('\n✅ 修复完成!');
}

/**
 * 主函数
 */
function main() {
  console.log('🔧 开始修复内容元数据...');

  const contentFiles = getContentFiles(CONTENT_DIR);

  for (const file of contentFiles) {
    fixFileMetadata(file);
  }

  generateReport();
}

// 运行修复
main();
