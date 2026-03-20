/**
 * 标签管理工具
 * 用于处理内容标签的统计、分类和管理
 *
 * 注意：在 SSR 环境下不使用单例缓存，直接按需调用。
 */
import { getCollection } from 'astro:content';

export interface TagInfo {
  name: string;
  count: number;
  category: string;
  relatedTags: string[];
  color?: string;
}

export interface TagStats {
  totalTags: number;
  totalUniqueContent: number;
  mostPopularTags: TagInfo[];
  tagsByCategory: Record<string, TagInfo[]>;
  recentTags: string[];
}

const ALL_COLLECTIONS = [
  'research',
  'news',
  'logs',
  'ai',
  'economics',
  'philosophy',
  'internet',
  'future',
  'products',
  'reflections',
] as const;

type CollectionName = (typeof ALL_COLLECTIONS)[number];

/** 标签分类关键词配置 */
const TAG_CATEGORY_KEYWORDS: Record<string, string[]> = {
  technology: ['ai', '人工智能', '机器学习', '算法', '技术', '数字化', '编程', '软件'],
  economics: ['经济', '市场', '商业', '金融', '投资', '贸易', '货币'],
  philosophy: ['哲学', '伦理', '思考', '价值观', '道德', '逻辑', '认识论'],
  society: ['社会', '文化', '教育', '政策', '治理', '人文', '历史'],
  research: ['研究', '分析', '报告', '框架', '方法', '数据', '实验'],
  tools: ['工具', '平台', '系统', '助手', '管理', '自动化'],
};

const COLLECTION_DEFAULT_CATEGORY: Record<CollectionName, string> = {
  ai: 'technology',
  economics: 'economics',
  philosophy: 'philosophy',
  internet: 'technology',
  future: 'research',
  research: 'research',
  products: 'tools',
  news: 'general',
  logs: 'general',
  reflections: 'general',
};

const CATEGORY_COLORS: Record<string, string> = {
  technology: '#3b82f6',
  economics: '#10b981',
  philosophy: '#8b5cf6',
  society: '#f59e0b',
  research: '#ef4444',
  tools: '#6b7280',
  general: '#64748b',
};

function categorizeTag(tagName: string, collectionName: CollectionName): string {
  const tag = tagName.toLowerCase();
  for (const [category, keywords] of Object.entries(TAG_CATEGORY_KEYWORDS)) {
    if (keywords.some(kw => tag.includes(kw))) return category;
  }
  // 使用 Map 避免 Object Injection Sink
  const defaultCategoryMap = new Map<CollectionName, string>(
    Object.entries(COLLECTION_DEFAULT_CATEGORY) as [CollectionName, string][]
  );
  return defaultCategoryMap.get(collectionName) ?? 'general';
}

/**
 * 从所有集合构建标签映射（无缓存，适合 SSR）
 */
export async function buildTagMap(): Promise<Map<string, TagInfo>> {
  const tagCounts = new Map<string, number>();
  const tagCategories = new Map<string, string>();
  const tagRelations = new Map<string, Set<string>>();

  const results = await Promise.allSettled(
    ALL_COLLECTIONS.map(async name => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const collection = await getCollection(name as any);
      return { name, collection };
    })
  );

  for (const result of results) {
    if (result.status === 'rejected') {
      // eslint-disable-next-line no-console
      console.warn('[TagManager] Failed to load a collection:', result.reason);
      continue;
    }
    const { name: collectionName, collection } = result.value;

    for (const entry of collection) {
      const tags: string[] = Array.isArray(entry.data.tags) ? entry.data.tags : [];

      for (const tag of tags) {
        tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);

        if (!tagCategories.has(tag)) {
          tagCategories.set(tag, categorizeTag(tag, collectionName));
        }

        if (!tagRelations.has(tag)) tagRelations.set(tag, new Set());
        for (const other of tags) {
          if (other !== tag) tagRelations.get(tag)!.add(other);
        }
      }
    }
  }

  const colorMap = new Map(Object.entries(CATEGORY_COLORS));

  const tagMap = new Map<string, TagInfo>();
  for (const [tagName, count] of tagCounts) {
    const category = tagCategories.get(tagName) ?? 'general';
    const relatedTags = [...(tagRelations.get(tagName) ?? [])]
      .sort((a, b) => (tagCounts.get(b) ?? 0) - (tagCounts.get(a) ?? 0))
      .slice(0, 5);

    tagMap.set(tagName, {
      name: tagName,
      count,
      category,
      relatedTags,
      color: colorMap.get(category) ?? colorMap.get('general'),
    });
  }

  return tagMap;
}

/**
 * 获取所有标签统计信息
 */
export async function getTagStats(): Promise<TagStats> {
  const tagMap = await buildTagMap();
  const allTags = [...tagMap.values()];

  const tagsByCategory = new Map<string, TagInfo[]>();
  for (const tag of allTags) {
    const existing = tagsByCategory.get(tag.category) ?? [];
    existing.push(tag);
    tagsByCategory.set(tag.category, existing);
  }
  for (const [, tags] of tagsByCategory) {
    tags.sort((a, b) => b.count - a.count);
  }

  const mostPopularTags = [...allTags].sort((a, b) => b.count - a.count).slice(0, 20);
  const recentTags = mostPopularTags.slice(0, 10).map(t => t.name);
  const totalUniqueContent = allTags.reduce((sum, t) => sum + t.count, 0);

  return {
    totalTags: allTags.length,
    totalUniqueContent,
    mostPopularTags,
    tagsByCategory: Object.fromEntries(tagsByCategory),
    recentTags,
  };
}

/**
 * 搜索标签
 */
export async function searchTags(query: string): Promise<TagInfo[]> {
  const tagMap = await buildTagMap();
  const q = query.toLowerCase();
  return [...tagMap.values()]
    .filter(tag => tag.name.toLowerCase().includes(q))
    .sort((a, b) => b.count - a.count);
}

/**
 * 获取标签建议
 */
export async function getTagSuggestions(partialTag: string): Promise<string[]> {
  const results = await searchTags(partialTag);
  return results.slice(0, 10).map(t => t.name);
}

/**
 * 获取相关标签
 */
export async function getRelatedTags(tagName: string): Promise<TagInfo[]> {
  const tagMap = await buildTagMap();
  const tagInfo = tagMap.get(tagName);
  if (!tagInfo) return [];
  return tagInfo.relatedTags.flatMap(name => {
    const info = tagMap.get(name);
    return info ? [info] : [];
  });
}

// URL 工具函数
export function formatTagForUrl(tag: string): string {
  return encodeURIComponent(tag.toLowerCase().replace(/\s+/g, '-'));
}

export function parseTagFromUrl(urlTag: string): string {
  return decodeURIComponent(urlTag).replace(/-/g, ' ');
}

export function getTagDisplayName(tag: string): string {
  return tag.charAt(0).toUpperCase() + tag.slice(1);
}

/**
 * 根据标签名获取标签详情
 */
export async function getTagInfo(tagName: string): Promise<TagInfo | null> {
  const tagMap = await buildTagMap();
  return tagMap.get(tagName) ?? null;
}

/**
 * 兼容层：供旧 API 使用的 globalTagManager 对象
 */
export const globalTagManager = {
  getTagStats,
  searchTags,
  getTagInfo,
  getRelatedTags,
  getTagSuggestions,
};
