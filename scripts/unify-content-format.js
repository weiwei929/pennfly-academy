#!/usr/bin/env node

/**
 * 内容格式统一脚本
 * 用于统一现有内容的 frontmatter 格式
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 内容目录路径
const CONTENT_DIR = path.join(__dirname, '../src/content');

// 需要处理的内容类型
const CONTENT_TYPES = [
  'news',
  'logs',
  'economics',
  'philosophy',
  'internet',
  'ai',
  'future',
  'products',
  'research',
  'reflections',
];

// 标准字段映射
const FIELD_MAPPING = {
  date: 'publishDate',
  created: 'publishDate',
  modified: 'updateDate',
  updated: 'updateDate',
  category: 'tags', // 将category转换为tags
};

// 默认值
const DEFAULT_VALUES = {
  author: 'Pennfly',
  draft: false,
  featured: false,
  tags: [],
};

/**
 * 解析 frontmatter
 */
function parseFrontmatter(content) {
  const frontmatterRegex = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/;
  const match = content.match(frontmatterRegex);

  if (!match) {
    return { frontmatter: {}, body: content };
  }

  const frontmatterText = match[1];
  const body = match[2];

  // 简单的YAML解析（仅支持基本格式）
  const frontmatter = {};
  const lines = frontmatterText.split('\n');

  let currentKey = null;
  let currentValue = null;
  let isMultiline = false;

  for (const line of lines) {
    const trimmedLine = line.trim();

    if (!trimmedLine || trimmedLine.startsWith('#')) continue;

    if (trimmedLine.includes(':') && !isMultiline) {
      if (currentKey && currentValue !== null) {
        frontmatter[currentKey] = currentValue;
      }

      const [key, ...valueParts] = trimmedLine.split(':');
      currentKey = key.trim();
      const valueText = valueParts.join(':').trim();

      if (valueText.startsWith('[')) {
        // 数组格式
        try {
          currentValue = JSON.parse(valueText.replace(/'/g, '"'));
        } catch {
          currentValue = valueText;
        }
      } else if (valueText.startsWith('{') || valueText === '') {
        // 对象格式或空值
        currentValue = valueText === '' ? null : {};
        isMultiline = valueText === '';
      } else {
        // 简单值
        currentValue = valueText.replace(/['"]/g, '');
      }
    } else if (isMultiline && trimmedLine) {
      // 处理多行对象
      if (trimmedLine.includes(':')) {
        const [subKey, ...subValueParts] = trimmedLine.split(':');
        const subValue = subValueParts.join(':').trim().replace(/['"]/g, '');
        if (typeof currentValue === 'object' && currentValue !== null) {
          currentValue[subKey.trim()] = subValue;
        }
      }
    }
  }

  // 添加最后一个键值对
  if (currentKey && currentValue !== null) {
    frontmatter[currentKey] = currentValue;
  }

  return { frontmatter, body };
}

/**
 * 生成标准化的 frontmatter
 */
function generateStandardFrontmatter(originalFrontmatter, contentType) {
  const standardized = { ...DEFAULT_VALUES };

  // 处理字段映射
  for (const [oldField, newField] of Object.entries(FIELD_MAPPING)) {
    if (originalFrontmatter[oldField]) {
      if (newField === 'tags' && typeof originalFrontmatter[oldField] === 'string') {
        // 将category转换为tags数组
        standardized.tags = [originalFrontmatter[oldField]];
      } else {
        standardized[newField] = originalFrontmatter[oldField];
      }
      delete originalFrontmatter[oldField];
    }
  }

  // 复制其他字段
  Object.assign(standardized, originalFrontmatter);

  // 确保必要字段存在
  if (!standardized.title || typeof standardized.title === 'string') {
    standardized.title = {
      zh: standardized.title || '未命名文章',
      en: undefined,
    };
  }

  if (!standardized.description || typeof standardized.description === 'string') {
    standardized.description = {
      zh: standardized.description || '暂无描述',
      en: undefined,
    };
  }

  // 确保日期格式正确
  if (standardized.publishDate && typeof standardized.publishDate === 'string') {
    standardized.publishDate = new Date(standardized.publishDate).toISOString().split('T')[0];
  }

  if (standardized.updateDate && typeof standardized.updateDate === 'string') {
    standardized.updateDate = new Date(standardized.updateDate).toISOString().split('T')[0];
  }

  // 确保tags是数组
  if (!Array.isArray(standardized.tags)) {
    standardized.tags = [];
  }

  return standardized;
}

/**
 * 生成 frontmatter 字符串
 */
function generateFrontmatterString(frontmatter) {
  let result = '---\n';

  // 按标准顺序输出字段
  const fieldOrder = [
    'title',
    'description',
    'publishDate',
    'updateDate',
    'draft',
    'featured',
    'tags',
    'author',
    'readingTime',
  ];

  for (const field of fieldOrder) {
    if (frontmatter[field] !== undefined) {
      if (typeof frontmatter[field] === 'object' && frontmatter[field] !== null) {
        if (Array.isArray(frontmatter[field])) {
          // 数组格式
          result += `${field}: [${frontmatter[field].map(item => `"${item}"`).join(', ')}]\n`;
        } else {
          // 对象格式
          result += `${field}:\n`;
          for (const [key, value] of Object.entries(frontmatter[field])) {
            if (value !== undefined) {
              result += `  ${key}: "${value}"\n`;
            }
          }
        }
      } else {
        // 简单值
        if (typeof frontmatter[field] === 'string') {
          result += `${field}: "${frontmatter[field]}"\n`;
        } else {
          result += `${field}: ${frontmatter[field]}\n`;
        }
      }
    }
  }

  // 添加其他字段
  for (const [key, value] of Object.entries(frontmatter)) {
    if (!fieldOrder.includes(key) && value !== undefined) {
      if (typeof value === 'string') {
        result += `${key}: "${value}"\n`;
      } else if (Array.isArray(value)) {
        result += `${key}: [${value.map(item => `"${item}"`).join(', ')}]\n`;
      } else {
        result += `${key}: ${value}\n`;
      }
    }
  }

  result += '---\n';
  return result;
}

/**
 * 处理单个文件
 */
function processFile(filePath, contentType) {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const { frontmatter, body } = parseFrontmatter(content);

    // 生成标准化的 frontmatter
    const standardizedFrontmatter = generateStandardFrontmatter(frontmatter, contentType);

    // 生成新的文件内容
    const newContent = generateFrontmatterString(standardizedFrontmatter) + body;

    // 写回文件
    fs.writeFileSync(filePath, newContent, 'utf-8');

    console.log(`✅ 已处理: ${path.relative(CONTENT_DIR, filePath)}`);
    return true;
  } catch (error) {
    console.error(`❌ 处理失败: ${filePath}`, error.message);
    return false;
  }
}

/**
 * 处理内容目录
 */
function processContentType(contentType) {
  const contentDir = path.join(CONTENT_DIR, contentType);

  if (!fs.existsSync(contentDir)) {
    console.log(`⚠️ 目录不存在: ${contentType}`);
    return;
  }

  const files = fs
    .readdirSync(contentDir)
    .filter(file => file.endsWith('.md'))
    .map(file => path.join(contentDir, file));

  console.log(`\n📁 处理 ${contentType} 目录 (${files.length} 个文件)`);

  let successCount = 0;
  for (const file of files) {
    if (processFile(file, contentType)) {
      successCount++;
    }
  }

  console.log(`✅ ${contentType}: ${successCount}/${files.length} 个文件处理成功`);
}

/**
 * 主函数
 */
function main() {
  console.log('🚀 开始统一内容格式...\n');

  for (const contentType of CONTENT_TYPES) {
    processContentType(contentType);
  }

  console.log('\n🎉 内容格式统一完成！');
  console.log('\n📋 建议执行以下命令验证：');
  console.log('npm run type-check');
  console.log('npm run build');
}

// 执行脚本
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { processFile, generateStandardFrontmatter };
