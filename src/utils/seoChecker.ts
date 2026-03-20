/**
 * SEO 检查工具
 * 用于验证页面的 SEO 优化情况
 */

export interface SEOCheckResult {
  score: number; // 0-100 分
  issues: SEOIssue[];
  recommendations: string[];
}

export interface SEOIssue {
  type: 'error' | 'warning' | 'info';
  message: string;
  element?: string;
}

/**
 * 检查页面 SEO 优化情况
 */
export function checkPageSEO(document: Document): SEOCheckResult {
  const issues: SEOIssue[] = [];
  const recommendations: string[] = [];
  let score = 100;

  // 1. 检查标题
  const title = document.querySelector('title')?.textContent;
  if (!title) {
    issues.push({ type: 'error', message: '缺少页面标题', element: 'title' });
    score -= 20;
  } else if (title.length < 30) {
    issues.push({ type: 'warning', message: '页面标题过短（建议30-60字符）', element: 'title' });
    score -= 5;
  } else if (title.length > 60) {
    issues.push({ type: 'warning', message: '页面标题过长（建议30-60字符）', element: 'title' });
    score -= 5;
  }

  // 2. 检查描述
  const description = document.querySelector('meta[name="description"]')?.getAttribute('content');
  if (!description) {
    issues.push({ type: 'error', message: '缺少页面描述', element: 'meta[name="description"]' });
    score -= 15;
  } else if (description.length < 120) {
    issues.push({
      type: 'warning',
      message: '页面描述过短（建议120-160字符）',
      element: 'meta[name="description"]',
    });
    score -= 5;
  } else if (description.length > 160) {
    issues.push({
      type: 'warning',
      message: '页面描述过长（建议120-160字符）',
      element: 'meta[name="description"]',
    });
    score -= 5;
  }

  // 3. 检查 H1 标签
  const h1Tags = document.querySelectorAll('h1');
  if (h1Tags.length === 0) {
    issues.push({ type: 'error', message: '缺少 H1 标签', element: 'h1' });
    score -= 15;
  } else if (h1Tags.length > 1) {
    issues.push({ type: 'warning', message: '页面有多个 H1 标签', element: 'h1' });
    score -= 5;
  }

  // 4. 检查标题层级
  const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
  let previousLevel = 0;
  headings.forEach((heading, index) => {
    const currentLevel = parseInt(heading.tagName.charAt(1), 10);
    if (index > 0 && currentLevel > previousLevel + 1) {
      issues.push({
        type: 'warning',
        message: `标题层级跳跃：从 H${previousLevel} 直接到 H${currentLevel}`,
        element: heading.tagName.toLowerCase(),
      });
      score -= 2;
    }
    previousLevel = currentLevel;
  });

  // 5. 检查图片 alt 属性
  const images = document.querySelectorAll('img');
  let imagesWithoutAlt = 0;
  images.forEach(img => {
    if (!img.getAttribute('alt')) {
      imagesWithoutAlt++;
    }
  });
  if (imagesWithoutAlt > 0) {
    issues.push({
      type: 'error',
      message: `${imagesWithoutAlt} 张图片缺少 alt 属性`,
      element: 'img',
    });
    score -= imagesWithoutAlt * 3;
  }

  // 6. 检查内部链接
  const internalLinks = document.querySelectorAll('a[href^="/"], a[href^="./"], a[href^="../"]');
  if (internalLinks.length === 0) {
    issues.push({ type: 'info', message: '页面缺少内部链接', element: 'a' });
    recommendations.push('添加相关文章或页面的内部链接');
  }

  // 7. 检查外部链接
  const externalLinks = document.querySelectorAll('a[href^="http"]:not([href*="pennfly.com"])');
  externalLinks.forEach(link => {
    if (!link.getAttribute('rel')?.includes('noopener')) {
      issues.push({
        type: 'warning',
        message: '外部链接缺少 rel="noopener" 属性',
        element: 'a[href^="http"]',
      });
      score -= 1;
    }
  });

  // 8. 检查结构化数据
  const structuredData = document.querySelectorAll('script[type="application/ld+json"]');
  if (structuredData.length === 0) {
    issues.push({
      type: 'warning',
      message: '缺少结构化数据',
      element: 'script[type="application/ld+json"]',
    });
    score -= 10;
  }

  // 9. 检查 Open Graph 标签
  const ogTitle = document.querySelector('meta[property="og:title"]');
  const ogDescription = document.querySelector('meta[property="og:description"]');
  const ogImage = document.querySelector('meta[property="og:image"]');

  if (!ogTitle || !ogDescription || !ogImage) {
    issues.push({
      type: 'warning',
      message: '缺少完整的 Open Graph 标签',
      element: 'meta[property^="og:"]',
    });
    score -= 5;
  }

  // 10. 检查页面加载性能
  if (typeof window !== 'undefined' && 'performance' in window) {
    const loadTime = performance.timing.loadEventEnd - performance.timing.navigationStart;
    if (loadTime > 3000) {
      issues.push({ type: 'warning', message: '页面加载时间过长（>3秒）', element: 'performance' });
      score -= 10;
      recommendations.push('优化图片大小和格式');
      recommendations.push('启用浏览器缓存');
      recommendations.push('压缩 CSS 和 JavaScript');
    }
  }

  // 生成建议
  if (score < 80) {
    recommendations.push('优先修复错误级别的问题');
  }
  if (score < 90) {
    recommendations.push('关注警告级别的问题');
  }
  if (issues.some(issue => issue.element === 'img')) {
    recommendations.push('为所有图片添加描述性的 alt 属性');
  }
  if (issues.some(issue => issue.element?.includes('h'))) {
    recommendations.push('确保标题层级结构合理');
  }

  return {
    score: Math.max(0, score),
    issues,
    recommendations: [...new Set(recommendations)], // 去重
  };
}

/**
 * 生成 SEO 报告
 */
export function generateSEOReport(result: SEOCheckResult): string {
  const { score, issues, recommendations } = result;

  let report = `# SEO 优化报告

`;
  report += `**总分**: ${score}/100

`;

  if (score >= 90) {
    report += `🎉 **优秀**: 页面 SEO 优化良好！

`;
  } else if (score >= 80) {
    report += `✅ **良好**: 页面 SEO 基本达标，还有提升空间。

`;
  } else if (score >= 60) {
    report += `⚠️ **需要改进**: 页面 SEO 存在一些问题。

`;
  } else {
    report += `❌ **需要大幅改进**: 页面 SEO 存在严重问题。

`;
  }

  if (issues.length > 0) {
    report += `## 发现的问题

`;

    const errors = issues.filter(issue => issue.type === 'error');
    const warnings = issues.filter(issue => issue.type === 'warning');
    const infos = issues.filter(issue => issue.type === 'info');

    if (errors.length > 0) {
      report += `### ❌ 错误 (${errors.length})

`;
      errors.forEach(issue => {
        report += `- ${issue.message}
`;
      });
      report += `
`;
    }

    if (warnings.length > 0) {
      report += `### ⚠️ 警告 (${warnings.length})

`;
      warnings.forEach(issue => {
        report += `- ${issue.message}
`;
      });
      report += `
`;
    }

    if (infos.length > 0) {
      report += `### ℹ️ 信息 (${infos.length})

`;
      infos.forEach(issue => {
        report += `- ${issue.message}
`;
      });
      report += `
`;
    }
  }

  if (recommendations.length > 0) {
    report += `## 优化建议

`;
    recommendations.forEach((rec, index) => {
      report += `${index + 1}. ${rec}
`;
    });
    report += `
`;
  }

  report += `---
`;
  report += `*报告生成时间: ${new Date().toLocaleString('zh-CN')}*
`;

  return report;
}

/**
 * 客户端 SEO 检查器
 */
export class ClientSEOChecker {
  private observer: MutationObserver | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.init();
    }
  }

  private init() {
    // 页面加载完成后检查
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.checkPage());
    } else {
      this.checkPage();
    }

    // 监听页面变化
    this.observer = new MutationObserver(() => {
      this.checkPage();
    });

    this.observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
  }

  private checkPage() {
    const result = checkPageSEO(document);

    // 在开发环境下输出报告
    if (process.env.NODE_ENV === 'development') {
      console.group('🔍 SEO 检查报告');
      console.log(`总分: ${result.score}/100`);

      if (result.issues.length > 0) {
        console.group('发现的问题:');
        result.issues.forEach(issue => {
          const icon = issue.type === 'error' ? '❌' : issue.type === 'warning' ? '⚠️' : 'ℹ️';
          console.log(`${icon} ${issue.message}`);
        });
        console.groupEnd();
      }

      if (result.recommendations.length > 0) {
        console.group('优化建议:');
        result.recommendations.forEach(rec => {
          console.log(`💡 ${rec}`);
        });
        console.groupEnd();
      }

      console.groupEnd();
    }
  }

  destroy() {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
  }
}
