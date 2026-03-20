// 全局类型定义

// 内容集合类型
export interface BaseContent {
  id: string;
  slug: string;
  body: string;
  collection: string;
  data: {
    title: string | { zh: string; en?: string };
    description: string | { zh: string; en?: string };
    publishDate: Date;
    updateDate?: Date;
    draft?: boolean;
    featured?: boolean;
    tags?: string[];
    author?: string;
  };
}

// 导航项类型
export interface NavigationItem {
  label: string;
  href?: string;
  icon: string;
  children?: NavigationItem[];
}

// 面包屑类型
export interface BreadcrumbItem {
  name: string;
  href: string;
  icon?: string;
}

// 主题类型
export type Theme = 'light' | 'dark' | 'system';

// 按钮变体类型
export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'link';
export type ButtonSize = 'sm' | 'md' | 'lg';

// 卡片变体类型
export type CardVariant = 'default' | 'elevated' | 'outlined' | 'glass';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

// 搜索结果类型
export interface SearchResult {
  item: {
    title: string;
    description: string;
    url: string;
    category: string;
    tags: string[];
  };
  matches?: Array<{
    key: string;
    indices: Array<[number, number]>;
  }>;
  score?: number;
}

// 学术内容配置类型
export interface AcademicContentConfig {
  showToc?: boolean;
  showProgress?: boolean;
  enableMermaid?: boolean;
}

// 文章元数据类型
export interface ArticleMeta {
  publishDate: Date;
  updateDate?: Date;
  readingTime?: number;
  tags?: string[];
  author?: string;
}

// 性能配置类型
export interface PerformanceConfig {
  criticalResources?: string[];
  preloadFonts?: string[];
  prefetchPages?: string[];
}

// 扩展Window接口
declare global {
  interface Window {
    requestIdleCallback?: (callback: IdleRequestCallback) => number;
    cancelIdleCallback?: (id: number) => void;
  }
}

// 空导出以确保这是一个模块
export {};
