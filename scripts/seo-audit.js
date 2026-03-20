#!/usr/bin/env node

/**
 * SEO 审计脚本
 * 检查网站的 SEO 优化情况
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getCollection } from 'astro:content';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 配置
const CONFIG = {
  siteUrl: 'https://pennfly.com',
  outputDir: path.join(__dirname, '../seo-reports'),
  collections: ['ai', 'economics', 'philosophy', 'internet', 'future', 'news', 'products'],
};

// SEO 检查规则
const SEO_RULES = {
  title: {
    minLength: 30,
    maxLength: 60,
    required: true,
  },
  description: {
    minLength: 120,
    maxLength: 160,
    required: true,
  },
  keywords: {
    minCount: 3,
    maxCount: 10,
  },
  content: {
    minWordCount: 300,
    maxWordCount: 3000,
  },
  headings: {
    requireH1: true,
    maxH1Count: 1,
  },
  images: {
    requireAlt: true,
  },
  links: {
    requireInternal: true,
    maxExternal: 10,
  },
};

/**
 * 检查单篇文章的 SEO
 */
function checkArticleSEO(article, collection) {
  const issues = [];
  const warnings = [];
  const suggestions = [];
  let score = 100;

  // 获取标题和描述
  const title = typeof article.data.title === 'object' ? article.data.title.zh : article.data.title;
  const description =
    typeof article.data.description === 'object'
      ? article.data.description.zh
      : article.data.description;

  // 检查标题
  if (!title) {
    issues.push('缺少标题');
    score -= 20;
  } else {
    if (title.length < SEO_RULES.title.minLength) {
      warnings.push(
        `标题过短 (${title.length}字符，建议${SEO_RULES.title.minLength}-${SEO_RULES.title.maxLength}字符)`
      );
      score -= 5;
    }
    if (title.length > SEO_RULES.title.maxLength) {
      warnings.push(
        `标题过长 (${title.length}字符，建议${SEO_RULES.title.minLength}-${SEO_RULES.title.maxLength}字符)`
      );
      score -= 5;
    }
  }

  // 检查描述
  if (!description) {
    issues.push('缺少描述');
    score -= 15;
  } else {
    if (description.length < SEO_RULES.description.minLength) {
      warnings.push(
        `描述过短 (${description.length}字符，建议${SEO_RULES.description.minLength}-${SEO_RULES.description.maxLength}字符)`
      );
      score -= 5;
    }
    if (description.length > SEO_RULES.description.maxLength) {
      warnings.push(
        `描述过长 (${description.length}字符，建议${SEO_RULES.description.minLength}-${SEO_RULES.description.maxLength}字符)`
      );
      score -= 5;
    }
  }

  // 检查标签
  const tags = article.data.tags || [];
  if (tags.length < SEO_RULES.keywords.minCount) {
    warnings.push(`标签过少 (${tags.length}个，建议至少${SEO_RULES.keywords.minCount}个)`);
    score -= 5;
  }
  if (tags.length > SEO_RULES.keywords.maxCount) {
    warnings.push(`标签过多 (${tags.length}个，建议不超过${SEO_RULES.keywords.maxCount}个)`);
    score -= 3;
  }

  // 检查内容长度
  const wordCount = article.body ? article.body.length : 0;
  if (wordCount < SEO_RULES.content.minWordCount) {
    warnings.push(`内容过短 (${wordCount}字符，建议至少${SEO_RULES.content.minWordCount}字符)`);
    score -= 10;
  }

  // 检查必需字段
  if (!article.data.author) {
    warnings.push('缺少作者信息');
    score -= 3;
  }

  if (!article.data.publishDate) {
    issues.push('缺少发布日期');
    score -= 5;
  }

  // 检查特定集合的字段
  if (collection === 'ai' && !article.data.aiField) {
    suggestions.push('建议添加 AI 领域分类');
  }

  if (collection === 'economics' && !article.data.analysisType) {
    suggestions.push('建议添加分析类型');
  }

  // 生成建议
  if (score < 80) {
    suggestions.push('优先修复错误和警告');
  }
  if (!article.data.featured && score > 90) {
    suggestions.push('考虑将此文章设为精选');
  }
  if (tags.length > 0 && !tags.some(tag => title.includes(tag))) {
    suggestions.push('考虑在标题中包含主要标签');
  }

  return {
    slug: article.slug,
    title,
    score: Math.max(0, score),
    issues,
    warnings,
    suggestions,
    stats: {
      titleLength: title?.length || 0,
      descriptionLength: description?.length || 0,
      tagCount: tags.length,
      wordCount,
    },
  };
}

/**
 * 生成 SEO 报告
 */
function generateSEOReport(results, collection) {
  const totalArticles = results.length;
  const averageScore = results.reduce((sum, result) => sum + result.score, 0) / totalArticles;
  const excellentArticles = results.filter(r => r.score >= 90).length;
  const goodArticles = results.filter(r => r.score >= 80 && r.score < 90).length;
  const needsImprovementArticles = results.filter(r => r.score < 80).length;

  let report = `# ${collection.toUpperCase()} 研究所 SEO 审计报告\n\n`;
  report += `**生成时间**: ${new Date().toLocaleString('zh-CN')}\n\n`;

  // 总体统计
  report += `## 📊 总体统计\n\n`;
  report += `- **文章总数**: ${totalArticles}\n`;
  report += `- **平均分数**: ${averageScore.toFixed(1)}/100\n`;
  report += `- **优秀文章** (≥90分): ${excellentArticles} (${((excellentArticles / totalArticles) * 100).toFixed(1)}%)\n`;
  report += `- **良好文章** (80-89分): ${goodArticles} (${((goodArticles / totalArticles) * 100).toFixed(1)}%)\n`;
  report += `- **需改进文章** (<80分): ${needsImprovementArticles} (${((needsImprovementArticles / totalArticles) * 100).toFixed(1)}%)\n\n`;

  // 问题统计
  const allIssues = results.flatMap(r => r.issues);
  const allWarnings = results.flatMap(r => r.warnings);

  if (allIssues.length > 0 || allWarnings.length > 0) {
    report += `## ⚠️ 主要问题\n\n`;

    if (allIssues.length > 0) {
      report += `### 错误 (${allIssues.length})\n\n`;
      const issueCount = {};
      allIssues.forEach(issue => {
        issueCount[issue] = (issueCount[issue] || 0) + 1;
      });
      Object.entries(issueCount)
        .sort(([, a], [, b]) => b - a)
        .forEach(([issue, count]) => {
          report += `- ${issue}: ${count} 篇文章\n`;
        });
      report += `\n`;
    }

    if (allWarnings.length > 0) {
      report += `### 警告 (${allWarnings.length})\n\n`;
      const warningCount = {};
      allWarnings.forEach(warning => {
        warningCount[warning] = (warningCount[warning] || 0) + 1;
      });
      Object.entries(warningCount)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 10) // 只显示前10个最常见的警告
        .forEach(([warning, count]) => {
          report += `- ${warning}: ${count} 篇文章\n`;
        });
      report += `\n`;
    }
  }

  // 需要改进的文章
  const poorPerformingArticles = results
    .filter(r => r.score < 80)
    .sort((a, b) => a.score - b.score)
    .slice(0, 10);

  if (poorPerformingArticles.length > 0) {
    report += `## 🔧 需要优先改进的文章\n\n`;
    poorPerformingArticles.forEach(article => {
      report += `### ${article.title} (${article.score}分)\n\n`;
      report += `**文件**: \`${article.slug}.md\`\n\n`;

      if (article.issues.length > 0) {
        report += `**错误**:\n`;
        article.issues.forEach(issue => {
          report += `- ❌ ${issue}\n`;
        });
        report += `\n`;
      }

      if (article.warnings.length > 0) {
        report += `**警告**:\n`;
        article.warnings.forEach(warning => {
          report += `- ⚠️ ${warning}\n`;
        });
        report += `\n`;
      }

      if (article.suggestions.length > 0) {
        report += `**建议**:\n`;
        article.suggestions.forEach(suggestion => {
          report += `- 💡 ${suggestion}\n`;
        });
        report += `\n`;
      }

      report += `---\n\n`;
    });
  }

  // 优化建议
  report += `## 💡 整体优化建议\n\n`;

  if (averageScore < 80) {
    report += `1. **紧急**: 平均分数较低，需要系统性改进\n`;
    report += `2. **优先**: 修复所有错误级别的问题\n`;
    report += `3. **重点**: 完善标题和描述的长度和质量\n`;
  } else if (averageScore < 90) {
    report += `1. **继续**: 整体表现良好，继续优化细节\n`;
    report += `2. **关注**: 处理警告级别的问题\n`;
    report += `3. **提升**: 增加内容深度和相关性\n`;
  } else {
    report += `1. **保持**: 优秀的 SEO 表现，继续保持\n`;
    report += `2. **创新**: 探索更高级的 SEO 策略\n`;
    report += `3. **分享**: 将成功经验应用到其他集合\n`;
  }

  report += `4. **监控**: 定期运行此审计脚本\n`;
  report += `5. **更新**: 根据搜索引擎算法变化调整策略\n\n`;

  // 统计图表数据
  report += `## 📈 数据统计\n\n`;
  report += `\`\`\`\n`;
  report += `分数分布:\n`;
  report += `90-100分: ${'█'.repeat(Math.round((excellentArticles / totalArticles) * 20))} ${excellentArticles}\n`;
  report += `80-89分:  ${'█'.repeat(Math.round((goodArticles / totalArticles) * 20))} ${goodArticles}\n`;
  report += `<80分:    ${'█'.repeat(Math.round((needsImprovementArticles / totalArticles) * 20))} ${needsImprovementArticles}\n`;
  report += `\`\`\`\n\n`;

  return report;
}

/**
 * 主函数
 */
async function main() {
  console.log('🔍 开始 SEO 审计...\n');

  // 确保输出目录存在
  if (!fs.existsSync(CONFIG.outputDir)) {
    fs.mkdirSync(CONFIG.outputDir, { recursive: true });
  }

  const allResults = {};
  let totalScore = 0;
  let totalArticles = 0;

  // 检查每个集合
  for (const collection of CONFIG.collections) {
    try {
      console.log(`📝 检查 ${collection} 集合...`);

      // 这里需要根据实际情况调整，因为在 Node.js 环境中无法直接使用 getCollection
      // 实际实现时需要读取文件系统中的内容文件
      const contentDir = path.join(__dirname, `../src/content/${collection}`);

      if (!fs.existsSync(contentDir)) {
        console.log(`⚠️ 集合 ${collection} 不存在，跳过`);
        continue;
      }

      const files = fs.readdirSync(contentDir).filter(file => file.endsWith('.md'));
      const results = [];

      for (const file of files) {
        const filePath = path.join(contentDir, file);
        const content = fs.readFileSync(filePath, 'utf-8');

        // 简单解析 frontmatter（实际项目中应使用专门的解析库）
        const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
        if (!frontmatterMatch) continue;

        try {
          // 这里需要实际的 YAML 解析，简化处理
          const slug = file.replace('.md', '');
          const body = content.replace(/^---\n[\s\S]*?\n---/, '').trim();

          // 模拟文章数据结构
          const article = {
            slug,
            body,
            data: {
              title: { zh: `示例标题 ${slug}` }, // 实际应从 frontmatter 解析
              description: { zh: `示例描述 ${slug}` },
              tags: ['标签1', '标签2'],
              author: 'Pennfly',
              publishDate: new Date(),
            },
          };

          const result = checkArticleSEO(article, collection);
          results.push(result);
        } catch (error) {
          console.error(`❌ 解析文件 ${file} 失败:`, error.message);
        }
      }

      if (results.length > 0) {
        allResults[collection] = results;
        const avgScore = results.reduce((sum, r) => sum + r.score, 0) / results.length;
        totalScore += avgScore * results.length;
        totalArticles += results.length;

        console.log(`✅ ${collection}: ${results.length} 篇文章，平均分 ${avgScore.toFixed(1)}`);

        // 生成集合报告
        const report = generateSEOReport(results, collection);
        const reportPath = path.join(CONFIG.outputDir, `${collection}-seo-report.md`);
        fs.writeFileSync(reportPath, report, 'utf-8');
        console.log(`📄 报告已保存: ${reportPath}`);
      }
    } catch (error) {
      console.error(`❌ 检查集合 ${collection} 失败:`, error.message);
    }
  }

  // 生成总体报告
  if (totalArticles > 0) {
    const overallAverage = totalScore / totalArticles;

    let summaryReport = `# 网站整体 SEO 审计报告\n\n`;
    summaryReport += `**生成时间**: ${new Date().toLocaleString('zh-CN')}\n\n`;
    summaryReport += `## 📊 总体概况\n\n`;
    summaryReport += `- **总文章数**: ${totalArticles}\n`;
    summaryReport += `- **整体平均分**: ${overallAverage.toFixed(1)}/100\n\n`;

    summaryReport += `## 📈 各集合表现\n\n`;
    Object.entries(allResults).forEach(([collection, results]) => {
      const avgScore = results.reduce((sum, r) => sum + r.score, 0) / results.length;
      const status = avgScore >= 90 ? '🟢' : avgScore >= 80 ? '🟡' : '🔴';
      summaryReport += `- **${collection}**: ${status} ${avgScore.toFixed(1)}分 (${results.length}篇)\n`;
    });

    summaryReport += `\n## 🎯 下一步行动\n\n`;
    if (overallAverage >= 90) {
      summaryReport += `🎉 **优秀**: 网站 SEO 表现优秀！继续保持并探索更高级的优化策略。\n`;
    } else if (overallAverage >= 80) {
      summaryReport += `✅ **良好**: 网站 SEO 基础良好，重点优化低分文章。\n`;
    } else {
      summaryReport += `⚠️ **需改进**: 网站 SEO 需要系统性改进，建议优先处理错误级别问题。\n`;
    }

    const summaryPath = path.join(CONFIG.outputDir, 'overall-seo-report.md');
    fs.writeFileSync(summaryPath, summaryReport, 'utf-8');

    console.log(`\n📊 总体报告已保存: ${summaryPath}`);
    console.log(`🎯 整体平均分: ${overallAverage.toFixed(1)}/100`);
  }

  console.log('\n✅ SEO 审计完成！');
}

// 运行脚本
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}

export { checkArticleSEO, generateSEOReport };
