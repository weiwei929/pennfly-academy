/**
 * 内容管理核心工具
 * 提供内容的查询和统计功能
 *
 * 注意：在 SSR 环境下，此模块不使用单例模式，
 * 每次请求应直接调用函数，避免跨请求状态污染。
 */
import { getCollection } from 'astro:content';

export interface ContentItem {
  id: string;
  collection: string;
  slug: string;
  title: string;
  description?: string | null;
  publishDate: Date;
  updateDate?: Date;
  draft: boolean;
  featured: boolean;
  tags: string[];
  author: string;
  filePath: string;
  /** 内容正文，用于搜索和预览 */
  content?: string;
}

export interface ContentFilter {
  collection?: string;
  draft?: boolean;
  featured?: boolean;
  tags?: string[];
  author?: string;
  dateRange?: {
    start: Date;
    end: Date;
  };
  search?: string;
}

export interface ContentStats {
  total: number;
  published: number;
  drafts: number;
  featured: number;
  byCollection: Record<string, number>;
  byAuthor: Record<string, number>;
  recentActivity: Array<{
    action: string;
    content: string;
    date: Date;
  }>;
}

/** 所有内容集合名称 */
const ALL_COLLECTIONS = [
  'news',
  'logs',
  'research',
  'reflections',
  'economics',
  'philosophy',
  'internet',
  'ai',
  'future',
  'products',
] as const;

type CollectionName = (typeof ALL_COLLECTIONS)[number];

/**
 * 提取标题（处理多语言格式）
 */
function extractTitle(data: unknown): string {
  if (typeof data !== 'object' || data === null) return 'Untitled';
  const d = data as Record<string, unknown>;
  if (typeof d.title === 'string') return d.title;
  if (typeof d.title === 'object' && d.title !== null) {
    const t = d.title as Record<string, unknown>;
    if (typeof t.zh === 'string') return t.zh;
    if (typeof t.en === 'string') return t.en;
  }
  return 'Untitled';
}

/**
 * 提取描述（处理多语言格式）
 */
function extractDescription(data: unknown): string | null {
  if (typeof data !== 'object' || data === null) return null;
  const d = data as Record<string, unknown>;
  if (typeof d.description === 'string') return d.description;
  if (typeof d.description === 'object' && d.description !== null) {
    const desc = d.description as Record<string, unknown>;
    if (typeof desc.zh === 'string') return desc.zh;
    if (typeof desc.en === 'string') return desc.en;
  }
  return null;
}

/**
 * 从单个集合加载内容项
 */
async function loadCollection(collectionName: CollectionName): Promise<ContentItem[]> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const collection = await getCollection(collectionName as any);
    return collection.map(entry => {
      const data = entry.data as Record<string, unknown>;
      const rawPublishDate = data.publishDate ?? data.date;
      const rawUpdateDate = data.updateDate;

      const updateDate = rawUpdateDate
        ? new Date(rawUpdateDate as string | number | Date)
        : (null as unknown as undefined);

      return {
        id: `${collectionName}/${entry.slug}`,
        collection: collectionName,
        slug: entry.slug,
        title: extractTitle(entry.data),
        description: extractDescription(entry.data),
        publishDate: rawPublishDate
          ? new Date(rawPublishDate as string | number | Date)
          : new Date(),
        updateDate,
        draft: Boolean(data.draft),
        featured: Boolean(data.featured),
        tags: Array.isArray(data.tags) ? (data.tags as string[]) : [],
        author: typeof data.author === 'string' ? data.author : 'Pennfly',
        filePath: `src/content/${collectionName}/${entry.slug}.md`,
        content: entry.body,
      };
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn(`[ContentManager] Failed to load collection "${collectionName}":`, error);
    return [];
  }
}

/**
 * 加载所有集合内容（无缓存，适合 SSR 每请求调用）
 */
export async function loadAllContent(): Promise<ContentItem[]> {
  const results = await Promise.allSettled(ALL_COLLECTIONS.map(loadCollection));
  return results.flatMap(result => (result.status === 'fulfilled' ? result.value : []));
}

/**
 * 应用筛选器
 */
function applyFilter(items: ContentItem[], filter: ContentFilter): ContentItem[] {
  return items.filter(item => {
    if (filter.collection && item.collection !== filter.collection) return false;
    if (filter.draft != null && item.draft !== filter.draft) return false;
    if (filter.featured != null && item.featured !== filter.featured) return false;
    if (filter.tags?.length) {
      if (!filter.tags.some(tag => item.tags.includes(tag))) return false;
    }
    if (filter.author && item.author !== filter.author) return false;
    if (filter.dateRange) {
      const d = item.updateDate ?? item.publishDate;
      if (d < filter.dateRange.start || d > filter.dateRange.end) return false;
    }
    if (filter.search) {
      const q = filter.search.toLowerCase();
      const matches =
        item.title.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q) ||
        item.tags.some(tag => tag.toLowerCase().includes(q)) ||
        (item.content?.toLowerCase().includes(q) ?? false);
      if (!matches) return false;
    }
    return true;
  });
}

/**
 * 获取所有内容，支持筛选和排序
 */
export async function getAllContent(filter?: ContentFilter): Promise<ContentItem[]> {
  const items = await loadAllContent();
  const filtered = filter ? applyFilter(items, filter) : items;
  return filtered.sort((a, b) => {
    const da = (a.updateDate ?? a.publishDate).getTime();
    const db = (b.updateDate ?? b.publishDate).getTime();
    return db - da;
  });
}

/**
 * 获取内容统计信息
 */
export async function getContentStats(): Promise<ContentStats> {
  const items = await loadAllContent();

  const byCollection: Record<string, number> = {};
  const byAuthor: Record<string, number> = {};

  for (const item of items) {
    byCollection[item.collection] = (byCollection[item.collection] ?? 0) + 1;
    byAuthor[item.author] = (byAuthor[item.author] ?? 0) + 1;
  }

  const recentActivity = [...items]
    .sort((a, b) => {
      const da = (a.updateDate ?? a.publishDate).getTime();
      const db = (b.updateDate ?? b.publishDate).getTime();
      return db - da;
    })
    .slice(0, 10)
    .map(item => ({
      action: item.updateDate ? '更新' : '创建',
      content: item.title,
      date: item.updateDate ?? item.publishDate,
    }));

  return {
    total: items.length,
    published: items.filter(i => !i.draft).length,
    drafts: items.filter(i => i.draft).length,
    featured: items.filter(i => i.featured).length,
    byCollection,
    byAuthor,
    recentActivity,
  };
}

/** 内容项扩展（含 body，供 API 返回） */
export interface ContentItemWithBody extends ContentItem {
  content: string;
}

/**
 * 根据 ID 获取单个内容（含正文）
 */
export async function getContentById(id: string): Promise<ContentItemWithBody | null> {
  const [collectionName, ...slugParts] = id.split('/');
  const slug = slugParts.join('/');

  if (!collectionName || !slug) return null;

  const collectionNameTyped = collectionName as CollectionName;
  if (!ALL_COLLECTIONS.includes(collectionNameTyped)) return null;

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const collection = await getCollection(collectionNameTyped as any);
    const entry = collection.find(e => e.slug === slug);
    if (!entry) return null;

    const data = entry.data as Record<string, unknown>;
    const rawPublishDate = data.publishDate ?? data.date;
    const rawUpdateDate = data.updateDate;

    return {
      id: `${collectionName}/${entry.slug}`,
      collection: collectionName,
      slug: entry.slug,
      title: extractTitle(entry.data),
      description: extractDescription(entry.data),
      publishDate: rawPublishDate
        ? new Date(rawPublishDate as string | number | Date)
        : new Date(),
      updateDate: rawUpdateDate
        ? new Date(rawUpdateDate as string | number | Date)
        : undefined,
      draft: Boolean(data.draft),
      featured: Boolean(data.featured),
      tags: Array.isArray(data.tags) ? (data.tags as string[]) : [],
      author: typeof data.author === 'string' ? data.author : 'Pennfly',
      filePath: `src/content/${collectionName}/${entry.slug}.md`,
      content: entry.body,
    };
  } catch {
    return null;
  }
}

/**
 * 搜索内容
 */
export async function searchContent(query: string): Promise<ContentItem[]> {
  return getAllContent({ search: query });
}

/**
 * 创建内容（占位：当前为静态站点，不支持运行时写入）
 */
export async function createContent(
  _collection: string,
  _slug: string,
  _frontmatter: Record<string, unknown>,
  _content: string
): Promise<ContentItemWithBody | null> {
  const msg = 'Content creation is not supported in static/SSR mode. Use file-based editing.';
  throw new Error(msg);
}

/**
 * 更新内容（占位：当前为静态站点，不支持运行时写入）
 */
export async function updateContent(
  _id: string,
  _frontmatter: Record<string, unknown>,
  _content: string
): Promise<ContentItemWithBody | null> {
  const msg = 'Content update is not supported in static/SSR mode. Use file-based editing.';
  throw new Error(msg);
}

/**
 * 删除内容（占位：当前为静态站点，不支持运行时写入）
 */
export async function deleteContent(_id: string): Promise<boolean> {
  const msg = 'Content deletion is not supported in static/SSR mode. Use file-based editing.';
  throw new Error(msg);
}

/**
 * 兼容层：供旧 API 使用的 contentManager 对象
 */
export const contentManager = {
  getContentById,
  getAllContent,
  getContentStats,
  searchContent,
  createContent,
  updateContent,
  deleteContent,
};
