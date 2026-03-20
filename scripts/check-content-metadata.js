#!/usr/bin/env node

/**
 * 内容元数据检查脚本
 * 用于验证和统一内容文件的元数据格式
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import matter from 'gray-matter';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 内容目录路径
const CONTENT_DIR = path.join(__dirname, '../src/content');

// 必填字段定义
const REQUIRED_FIELDS = {
  common: ['title', 'description', 'publishDate', 'tags', 'author'],
  economics: ['analysisType'],
  philosophy: ['philosophyBranch'],
  internet: ['industry'],
  ai: ['aiField'],
  future: ['timeHorizon'],
  news: ['type'],
  logs: ['date', 'title', 'tags'], // 日志使用不同的schema
  products: [],
};

// 推荐字段
const RECOMMENDED_FIELDS = ['summary', 'readingTime'];

// 检查结果统计
const stats = {
  totalFiles: 0,
  validFiles: 0,
  errors: [],
  warnings: [],
  missingFields: {},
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
 * 检查单个文件的元数据
 */
function checkFileMetadata(filePath) {
  const relativePath = path.relative(CONTENT_DIR, filePath);
  const collection = relativePath.split(path.sep)[0]; // 使用系统路径分隔符

  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const { data: frontmatter } = matter(content);

    stats.totalFiles++;

    // 检查必填字段
    let requiredFields;
    if (collection === 'logs') {
      // 日志文件使用特殊的schema
      requiredFields = REQUIRED_FIELDS.logs;
    } else {
      requiredFields = [...REQUIRED_FIELDS.common, ...(REQUIRED_FIELDS[collection] || [])];
    }

    const missingRequired = [];
    const missingRecommended = [];

    for (const field of requiredFields) {
      if (!frontmatter[field]) {
        missingRequired.push(field);

        // 统计缺失字段
        if (!stats.missingFields[field]) {
          stats.missingFields[field] = [];
        }
        stats.missingFields[field].push(relativePath);
      }
    }

    // 检查推荐字段
    for (const field of RECOMMENDED_FIELDS) {
      if (!frontmatter[field]) {
        missingRecommended.push(field);
      }
    }

    // 检查特定字段格式
    const formatErrors = [];

    // 检查title格式
    if (frontmatter.title && collection !== 'logs') {
      // 日志文件的title应该是字符串，其他文件应该是对象
      if (typeof frontmatter.title === 'string') {
        formatErrors.push('title应该是对象格式，包含zh和en字段');
      } else if (!frontmatter.title.zh) {
        formatErrors.push('title.zh字段缺失');
      }
    } else if (frontmatter.title && collection === 'logs') {
      // 日志文件的title应该是字符串
      if (typeof frontmatter.title !== 'string') {
        formatErrors.push('日志文件的title应该是字符串格式');
      }
    }

    // 检查description格式
    if (frontmatter.description) {
      if (typeof frontmatter.description === 'string') {
        formatErrors.push('description应该是对象格式，包含zh和en字段');
      } else if (!frontmatter.description.zh) {
        formatErrors.push('description.zh字段缺失');
      }
    }

    // 检查日期格式
    if (frontmatter.publishDate && !(frontmatter.publishDate instanceof Date)) {
      formatErrors.push('publishDate应该是有效的日期格式');
    }

    // 检查tags格式
    if (frontmatter.tags && !Array.isArray(frontmatter.tags)) {
      formatErrors.push('tags应该是数组格式');
    }

    // 记录错误和警告
    if (missingRequired.length > 0) {
      stats.errors.push({
        file: relativePath,
        type: 'missing_required',
        fields: missingRequired,
      });
    }

    if (formatErrors.length > 0) {
      stats.errors.push({
        file: relativePath,
        type: 'format_error',
        errors: formatErrors,
      });
    }

    if (missingRecommended.length > 0) {
      stats.warnings.push({
        file: relativePath,
        type: 'missing_recommended',
        fields: missingRecommended,
      });
    }

    // 如果没有错误，标记为有效
    if (missingRequired.length === 0 && formatErrors.length === 0) {
      stats.validFiles++;
    }
  } catch (error) {
    stats.errors.push({
      file: relativePath,
      type: 'parse_error',
      error: error.message,
    });
  }
}

/**
 * 生成检查报告
 */
function generateReport() {
  console.log('\n📋 内容元数据检查报告');
  console.log('='.repeat(50));

  console.log(`\n📊 统计信息:`);
  console.log(`  总文件数: ${stats.totalFiles}`);
  console.log(`  有效文件数: ${stats.validFiles}`);
  console.log(`  错误文件数: ${stats.errors.length}`);
  console.log(`  警告文件数: ${stats.warnings.length}`);
  console.log(`  有效率: ${((stats.validFiles / stats.totalFiles) * 100).toFixed(1)}%`);

  // 显示错误
  if (stats.errors.length > 0) {
    console.log(`\n❌ 错误列表:`);
    for (const error of stats.errors) {
      console.log(`  📄 ${error.file}`);
      if (error.type === 'missing_required') {
        console.log(`    缺少必填字段: ${error.fields.join(', ')}`);
      } else if (error.type === 'format_error') {
        console.log(`    格式错误: ${error.errors.join('; ')}`);
      } else if (error.type === 'parse_error') {
        console.log(`    解析错误: ${error.error}`);
      }
    }
  }

  // 显示警告
  if (stats.warnings.length > 0) {
    console.log(`\n⚠️  警告列表:`);
    for (const warning of stats.warnings) {
      console.log(`  📄 ${warning.file}`);
      if (warning.type === 'missing_recommended') {
        console.log(`    缺少推荐字段: ${warning.fields.join(', ')}`);
      }
    }
  }

  // 显示缺失字段统计
  if (Object.keys(stats.missingFields).length > 0) {
    console.log(`\n📈 缺失字段统计:`);
    for (const [field, files] of Object.entries(stats.missingFields)) {
      console.log(`  ${field}: ${files.length} 个文件`);
    }
  }

  // 提供修复建议
  console.log(`\n💡 修复建议:`);
  console.log(`  1. 使用模板文件创建新内容`);
  console.log(`  2. 参考 CONTENT_CREATION_GUIDE.md`);
  console.log(`  3. 运行 npm run fix-metadata 自动修复部分问题`);

  console.log('\n✅ 检查完成!');
}

/**
 * 主函数
 */
function main() {
  console.log('🔍 开始检查内容元数据...');

  const contentFiles = getContentFiles(CONTENT_DIR);

  for (const file of contentFiles) {
    checkFileMetadata(file);
  }

  generateReport();
}

// 运行检查
main();
