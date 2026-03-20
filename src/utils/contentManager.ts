/**
 * 内容管理核心工具
 * 提供内容的查询和统计功能
 *
 * 注意：在 SSR 环境下，此模块不使用单例模式，
 * 每次请求应直接调用函数，避免跨请求状态污染。
 */
/* eslint-disable no-undefined */
/* eslint-disable security/detect-non-literal-fs-filename */
import { getCollection } from 'astro:content';
import matter from 'gray-matter';
import { mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';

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

const CONTENT_ROOT = path.resolve(process.cwd(), 'src', 'content');
type FrontmatterData = Record<string, unknown>;

function isCollectionName(value: string): value is CollectionName {
  return ALL_COLLECTIONS.includes(value as CollectionName);
}

function safeCollectionDir(collection: CollectionName): string {
  const target = path.resolve(CONTENT_ROOT, collection);
  if (!target.startsWith(CONTENT_ROOT)) {
    throw new Error('Invalid collection path');
  }
  return target;
}

function safeContentFilePath(collection: CollectionName, slug: string): string {
  const normalized = slug.replace(/\\/g, '/');
  const target = path.resolve(safeCollectionDir(collection), `${normalized}.md`);
  const collectionDir = safeCollectionDir(collection);

  if (!target.startsWith(collectionDir)) {
    throw new Error('Invalid content path');
  }

  return target;
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function buildLocalizedField(
  value: unknown,
  fallback = '',
  existing?: Record<string, unknown>
): { zh: string; en?: string } {
  if (typeof value === 'object' && value !== null) {
    const record = value as Record<string, unknown>;
    const zh = asString(record.zh, fallback);
    const en = asString(record.en);
    return en ? { zh, en } : { zh };
  }

  const zh = asString(value, fallback);
  const en = existing ? asString(existing.en) : '';
  return en ? { zh, en } : { zh };
}

function pickDefined<T extends FrontmatterData>(value: T): T {
  return Object.fromEntries(
    Object.entries(value).filter(([, item]) => item !== undefined)
  ) as T;
}

function normalizeSharedFrontmatter(
  collection: CollectionName,
  input: FrontmatterData,
  existing: FrontmatterData,
  nowIso: string,
  isUpdate: boolean
): FrontmatterData {
  const titleValue = input.title ?? existing.title ?? '';
  const descriptionValue = input.description ?? existing.description ?? '';
  const base = {
    title: buildLocalizedField(
      titleValue,
      extractTitle({ title: titleValue }),
      typeof existing.title === 'object' && existing.title !== null
        ? (existing.title as Record<string, unknown>)
        : undefined
    ),
    description: buildLocalizedField(
      descriptionValue,
      extractDescription({ description: descriptionValue }) ?? '',
      typeof existing.description === 'object' && existing.description !== null
        ? (existing.description as Record<string, unknown>)
        : undefined
    ),
    publishDate: asString(existing.publishDate, asString(existing.date, nowIso)),
    updateDate: isUpdate ? nowIso : asString(existing.updateDate) || undefined,
    draft: typeof input.draft === 'boolean' ? input.draft : Boolean(existing.draft),
    featured: typeof input.featured === 'boolean' ? input.featured : Boolean(existing.featured),
    tags: asStringArray(input.tags).length > 0 ? asStringArray(input.tags) : asStringArray(existing.tags),
    author: asString(input.author, asString(existing.author, 'Pennfly')),
    readingTime:
      typeof input.readingTime === 'number'
        ? input.readingTime
        : typeof existing.readingTime === 'number'
          ? existing.readingTime
          : undefined,
    relatedContent:
      asStringArray(input.relatedContent).length > 0
        ? asStringArray(input.relatedContent)
        : asStringArray(existing.relatedContent),
    summary: asString(input.summary, asString(existing.summary)),
  };

  if (collection === 'news' || collection === 'research' || collection === 'reflections') {
    return pickDefined({
      ...existing,
      ...base,
      type: asString(input.type, asString(existing.type, 'research')),
      relatedInstitute:
        asStringArray(input.relatedInstitute).length > 0
          ? asStringArray(input.relatedInstitute)
          : asStringArray(existing.relatedInstitute),
      category: asString(input.category, asString(existing.category)) || undefined,
      mood: asString(input.mood, asString(existing.mood)) || undefined,
      seo:
        typeof input.seo === 'object' && input.seo !== null
          ? input.seo
          : typeof existing.seo === 'object' && existing.seo !== null
            ? existing.seo
            : undefined,
    });
  }

  return pickDefined({
    ...existing,
    ...base,
  });
}

function normalizeFrontmatter(
  collection: CollectionName,
  input: FrontmatterData,
  existing: FrontmatterData = {},
  isUpdate = false
): FrontmatterData {
  const nowIso = new Date().toISOString();

  if (collection === 'logs') {
    return pickDefined({
      ...existing,
      date: asString(input.date, asString(existing.date, nowIso)),
      title: asString(input.title, asString(existing.title, 'Untitled')),
      tags: asStringArray(input.tags).length > 0 ? asStringArray(input.tags) : asStringArray(existing.tags),
      mood: asString(input.mood, asString(existing.mood)) || undefined,
      relatedInstitute:
        asStringArray(input.relatedInstitute).length > 0
          ? asStringArray(input.relatedInstitute)
          : asStringArray(existing.relatedInstitute),
      draft: typeof input.draft === 'boolean' ? input.draft : Boolean(existing.draft),
    });
  }

  const shared = normalizeSharedFrontmatter(collection, input, existing, nowIso, isUpdate);

  switch (collection) {
    case 'economics':
      return pickDefined({
        ...shared,
        analysisType: asString(input.analysisType, asString(existing.analysisType)) || undefined,
        dataSource: asString(input.dataSource, asString(existing.dataSource)) || undefined,
      });
    case 'philosophy':
      return pickDefined({
        ...shared,
        philosophyBranch:
          asString(input.philosophyBranch, asString(existing.philosophyBranch)) || undefined,
        thinkers:
          asStringArray(input.thinkers).length > 0
            ? asStringArray(input.thinkers)
            : asStringArray(existing.thinkers),
      });
    case 'internet':
      return pickDefined({
        ...shared,
        industry: asString(input.industry, asString(existing.industry)) || undefined,
        companies:
          asStringArray(input.companies).length > 0
            ? asStringArray(input.companies)
            : asStringArray(existing.companies),
      });
    case 'ai':
      return pickDefined({
        ...shared,
        aiField: asString(input.aiField, asString(existing.aiField)) || undefined,
        techStack:
          asStringArray(input.techStack).length > 0
            ? asStringArray(input.techStack)
            : asStringArray(existing.techStack),
        models:
          asStringArray(input.models).length > 0
            ? asStringArray(input.models)
            : asStringArray(existing.models),
      });
    case 'future':
      return pickDefined({
        ...shared,
        timeHorizon: asString(input.timeHorizon, asString(existing.timeHorizon)) || undefined,
        domains:
          asStringArray(input.domains).length > 0
            ? asStringArray(input.domains)
            : asStringArray(existing.domains),
        confidence: asString(input.confidence, asString(existing.confidence)) || undefined,
      });
    case 'products':
      return pickDefined({
        ...shared,
        demo: asString(input.demo, asString(existing.demo)) || undefined,
      });
    default:
      return shared;
  }
}

function frontmatterToContentItem(
  collection: CollectionName,
  slug: string,
  frontmatter: FrontmatterData,
  body: string
): ContentItemWithBody {
  const rawPublishDate = frontmatter.publishDate ?? frontmatter.date;
  const rawUpdateDate = frontmatter.updateDate;

  return {
    id: `${collection}/${slug}`,
    collection,
    slug,
    title:
      collection === 'logs'
        ? asString(frontmatter.title, 'Untitled')
        : extractTitle(frontmatter),
    description:
      collection === 'logs'
        ? null
        : extractDescription(frontmatter),
    publishDate: rawPublishDate ? new Date(rawPublishDate as string | number | Date) : new Date(),
    updateDate: rawUpdateDate ? new Date(rawUpdateDate as string | number | Date) : undefined,
    draft: Boolean(frontmatter.draft),
    featured: Boolean(frontmatter.featured),
    tags: asStringArray(frontmatter.tags),
    author: asString(frontmatter.author, 'Pennfly'),
    filePath: `src/content/${collection}/${slug}.md`,
    content: body,
  };
}

async function readFrontmatterFile(collection: CollectionName, slug: string): Promise<{
  data: FrontmatterData;
  content: string;
} | null> {
  try {
    const file = safeContentFilePath(collection, slug);
    const source = await readFile(file, 'utf8');
    const parsed = matter(source);
    return {
      data: (parsed.data as FrontmatterData) ?? {},
      content: parsed.content,
    };
  } catch {
    return null;
  }
}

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
  collection: string,
  slug: string,
  frontmatter: Record<string, unknown>,
  content: string
): Promise<ContentItemWithBody | null> {
  if (!isCollectionName(collection)) {
    throw new Error(`Unsupported collection: ${collection}`);
  }

  const file = safeContentFilePath(collection, slug);
  const existing = await readFrontmatterFile(collection, slug);
  if (existing) {
    throw new Error(`Content already exists: ${collection}/${slug}`);
  }

  await mkdir(path.dirname(file), { recursive: true });
  const normalized = normalizeFrontmatter(collection, frontmatter, {}, false);
  const serialized = matter.stringify(content, normalized);
  await writeFile(file, serialized, 'utf8');

  return frontmatterToContentItem(collection, slug, normalized, content);
}

/**
 * 更新内容（占位：当前为静态站点，不支持运行时写入）
 */
export async function updateContent(
  id: string,
  frontmatter: Record<string, unknown>,
  content: string
): Promise<ContentItemWithBody | null> {
  const [collection, ...slugParts] = id.split('/');
  const slug = slugParts.join('/');
  if (!collection || !slug || !isCollectionName(collection)) {
    throw new Error(`Invalid content id: ${id}`);
  }

  const existing = await readFrontmatterFile(collection, slug);
  if (!existing) {
    return null;
  }

  const normalized = normalizeFrontmatter(collection, frontmatter, existing.data, true);
  const file = safeContentFilePath(collection, slug);
  const serialized = matter.stringify(content, normalized);
  await writeFile(file, serialized, 'utf8');

  return frontmatterToContentItem(collection, slug, normalized, content);
}

/**
 * 删除内容（占位：当前为静态站点，不支持运行时写入）
 */
export async function deleteContent(id: string): Promise<boolean> {
  const [collection, ...slugParts] = id.split('/');
  const slug = slugParts.join('/');
  if (!collection || !slug || !isCollectionName(collection)) {
    throw new Error(`Invalid content id: ${id}`);
  }

  const file = safeContentFilePath(collection, slug);

  try {
    await stat(file);
  } catch {
    return false;
  }

  await rm(file, { force: true });
  return true;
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
