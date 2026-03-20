/**
 * SEO 优化工具函数
 * 用于生成结构化数据、优化元数据等
 */

export interface SEOConfig {
  title: string;
  description: string;
  url: string;
  image?: string;
  type?: 'website' | 'article' | 'profile';
  publishDate?: Date;
  updateDate?: Date;
  author?: string;
  tags?: string[];
  category?: string;
}

/**
 * 生成网站基础结构化数据
 */
export function generateWebsiteStructuredData(config: {
  name: string;
  description: string;
  url: string;
  logo?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: config.name,
    description: config.description,
    url: config.url,
    logo: config.logo
      ? {
          '@type': 'ImageObject',
          url: config.logo,
        }
      : undefined,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${config.url}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
    sameAs: [
      // 可以添加社交媒体链接
    ],
  };
}

/**
 * 生成组织结构化数据
 */
export function generateOrganizationStructuredData(config: {
  name: string;
  description: string;
  url: string;
  logo?: string;
  contactEmail?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: config.name,
    description: config.description,
    url: config.url,
    logo: config.logo
      ? {
          '@type': 'ImageObject',
          url: config.logo,
        }
      : undefined,
    contactPoint: config.contactEmail
      ? {
          '@type': 'ContactPoint',
          email: config.contactEmail,
          contactType: 'customer service',
        }
      : undefined,
  };
}

/**
 * 生成FAQ结构化数据
 */
export function generateFAQStructuredData(
  faqs: Array<{
    question: string;
    answer: string;
  }>
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(faq => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

/**
 * 生成搜索结果页面结构化数据
 */
export function generateSearchResultsStructuredData(config: {
  query: string;
  results: Array<{
    title: string;
    description: string;
    url: string;
  }>;
  totalResults: number;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SearchResultsPage',
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: config.totalResults,
      itemListElement: config.results.map((result, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: result.url,
        name: result.title,
        description: result.description,
      })),
    },
  };
}

/**
 * 优化页面标题
 */
export function optimizeTitle(title: string, siteName: string = 'Pennfly Private Academy'): string {
  if (title === siteName) {
    return title;
  }

  // 确保标题长度适中（50-60字符最佳）
  const optimizedTitle = `${title} - ${siteName}`;

  if (optimizedTitle.length > 60) {
    // 如果太长，尝试缩短
    const shortTitle = title.length > 40 ? `${title.substring(0, 37)}...` : title;
    return `${shortTitle} - ${siteName}`;
  }

  return optimizedTitle;
}

/**
 * 优化描述
 */
export function optimizeDescription(description: string): string {
  // 确保描述长度在150-160字符之间
  if (description.length > 160) {
    return `${description.substring(0, 157)}...`;
  }

  if (description.length < 120) {
    // 如果太短，可以考虑添加一些通用信息
    return `${description} - Pennfly Private Academy 跨领域学术探索平台`;
  }

  return description;
}

/**
 * 生成关键词
 */
export function generateKeywords(content: {
  title: string;
  description: string;
  tags?: string[];
  category?: string;
}): string[] {
  const keywords = new Set<string>();

  // 添加标签
  if (content.tags) {
    content.tags.forEach(tag => keywords.add(tag));
  }

  // 添加分类
  if (content.category) {
    keywords.add(content.category);
  }

  // 从标题中提取关键词
  const titleWords = content.title
    .split(/[\s\-_,，。！？]/)
    .filter(word => word.length > 1)
    .slice(0, 3);
  titleWords.forEach(word => keywords.add(word));

  // 添加通用关键词
  keywords.add('Pennfly');
  keywords.add('学术研究');
  keywords.add('跨领域');

  return Array.from(keywords).slice(0, 10); // 限制关键词数量
}

/**
 * 生成Open Graph图片URL
 */
export function generateOGImageUrl(config: {
  title: string;
  category?: string;
  baseUrl: string;
}): string {
  // 这里可以集成动态图片生成服务
  // 暂时返回默认图片
  return `${config.baseUrl}/images/og-default.jpg`;
}

/**
 * 验证SEO配置
 */
export function validateSEOConfig(config: SEOConfig): {
  isValid: boolean;
  warnings: string[];
  errors: string[];
} {
  const warnings: string[] = [];
  const errors: string[] = [];

  // 检查标题
  if (!config.title) {
    errors.push('标题不能为空');
  } else if (config.title.length > 60) {
    warnings.push('标题过长，建议控制在60字符以内');
  } else if (config.title.length < 10) {
    warnings.push('标题过短，建议至少10个字符');
  }

  // 检查描述
  if (!config.description) {
    errors.push('描述不能为空');
  } else if (config.description.length > 160) {
    warnings.push('描述过长，建议控制在160字符以内');
  } else if (config.description.length < 120) {
    warnings.push('描述过短，建议至少120个字符');
  }

  // 检查URL
  if (!config.url) {
    errors.push('URL不能为空');
  } else if (!config.url.startsWith('http')) {
    warnings.push('URL应该是完整的绝对路径');
  }

  // 检查图片
  if (config.image && !config.image.startsWith('http')) {
    warnings.push('图片URL应该是完整的绝对路径');
  }

  return {
    isValid: errors.length === 0,
    warnings,
    errors,
  };
}

// ─── ArticlePage 所需的辅助函数 ───────────────────────────────────────────────

type ArticleEntry = {
  slug: string;
  body?: string;
  data: Record<string, unknown>;
};

function extractStr(value: unknown): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && value !== null) {
    const v = value as Record<string, unknown>;
    if (typeof v.zh === 'string') return v.zh;
    if (typeof v.en === 'string') return v.en;
  }
  return '';
}

/**
 * 为文章页面生成 Article JSON-LD（接受 CollectionEntry 格式）
 */
export function generateArticleStructuredData(
  article: ArticleEntry,
  collection: string,
  siteUrl: string
): Record<string, unknown> {
  const data = article.data;
  const title = extractStr(data.title);
  const description = extractStr(data.description);
  const publishDate = data.publishDate instanceof Date ? data.publishDate : undefined;
  const updateDate = data.updateDate instanceof Date ? data.updateDate : undefined;
  const tags = Array.isArray(data.tags) ? (data.tags as string[]) : [];

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    url: `${siteUrl}/${collection}/${article.slug}/`,
    datePublished: publishDate?.toISOString(),
    dateModified: updateDate?.toISOString() ?? publishDate?.toISOString(),
    author: {
      '@type': 'Organization',
      name: typeof data.author === 'string' ? data.author : 'Pennfly',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Pennfly Private Academy',
      logo: { '@type': 'ImageObject', url: `${siteUrl}/images/logo.png` },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${siteUrl}/${collection}/${article.slug}/` },
    keywords: tags.join(', '),
    articleSection: collection,
    inLanguage: 'zh-CN',
  };
}

/**
 * 为文章页面生成面包屑 JSON-LD（接受带 siteUrl 的格式）
 */
export function generateBreadcrumbStructuredData(
  items: Array<{ name: string; url: string }>,
  _siteUrl?: string
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/**
 * 生成文章 SEO 关键词
 */
export function generateSEOKeywords(article: ArticleEntry, collection: string): string[] {
  const data = article.data;
  const tags = Array.isArray(data.tags) ? (data.tags as string[]) : [];
  const title = extractStr(data.title);
  const keywords = new Set<string>([...tags, collection, 'Pennfly', '学术研究']);
  title
    .split(/[\s\-_,，。！？]/)
    .filter(w => w.length > 1)
    .slice(0, 3)
    .forEach(w => keywords.add(w));
  return [...keywords].slice(0, 10);
}

/**
 * 生成文章页面描述
 */
export function generatePageDescription(article: ArticleEntry, _collection: string): string {
  const desc = extractStr(article.data.description);
  return optimizeDescription(desc);
}

/**
 * 生成文章 OG 图片 URL
 */
export function generateOGImage(
  _article: ArticleEntry,
  _collection: string,
  siteUrl: string
): string {
  return `${siteUrl}/images/og-default.jpg`;
}
