/**
 * 搜索工具函数
 * 提供搜索索引构建和服务端搜索能力
 */
import { getCollection } from 'astro:content';

export interface SearchIndexItem {
  id: string;
  title: string;
  description: string;
  tags: string[];
  category: string;
  url: string;
  publishDate: string;
}

const ALL_COLLECTIONS = [
  'news',
  'logs',
  'research',
  'reflections',
  'ai',
  'economics',
  'philosophy',
  'internet',
  'future',
  'products',
] as const;

type CollectionName = (typeof ALL_COLLECTIONS)[number];

/** 集合对应的 URL 前缀 */
const COLLECTION_URL_PREFIX: Record<CollectionName, string> = {
  news: '/news',
  logs: '/logs',
  research: '/research',
  reflections: '/reflections',
  ai: '/ai',
  economics: '/economics',
  philosophy: '/philosophy',
  internet: '/internet',
  future: '/future',
  products: '/products',
};

function extractString(value: unknown): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && value !== null) {
    const v = value as Record<string, unknown>;
    if (typeof v.zh === 'string') return v.zh;
    if (typeof v.en === 'string') return v.en;
  }
  return '';
}

/**
 * 构建全站搜索索引（覆盖所有集合）
 */
export async function buildFullSearchIndex(): Promise<SearchIndexItem[]> {
  const results = await Promise.allSettled(
    ALL_COLLECTIONS.map(async name => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const collection = await getCollection(name as any);
      return { name, collection };
    })
  );

  const index: SearchIndexItem[] = [];

  for (const result of results) {
    if (result.status === 'rejected') {
      // eslint-disable-next-line no-console
      console.warn('[Search] Failed to load collection:', result.reason);
      continue;
    }

    const { name, collection } = result.value;
    const urlPrefix = COLLECTION_URL_PREFIX[name];

    for (const entry of collection) {
      const data = entry.data as Record<string, unknown>;
      if (data.draft === true) continue;

      const title = extractString(data.title);
      const description = extractString(data.description);
      if (!title) continue;

      index.push({
        id: `${name}/${entry.slug}`,
        title,
        description,
        tags: Array.isArray(data.tags) ? (data.tags as string[]) : [],
        category: name,
        url: `${urlPrefix}/${entry.slug}`,
        publishDate:
          data.publishDate instanceof Date
            ? data.publishDate.toISOString()
            : String(data.publishDate ?? data.date ?? ''),
      });
    }
  }

  return index;
}
