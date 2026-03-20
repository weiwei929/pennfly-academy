/**
 * 导航工具函数
 * 用于生成面包屑、处理导航逻辑等
 */

export interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: string;
}

export interface NavigationConfig {
  showHome?: boolean;
  separator?: string;
  maxItems?: number;
}

/**
 * 根据当前路径生成面包屑导航
 */
export function generateBreadcrumbs(
  pathname: string,
  config: NavigationConfig = {}
): BreadcrumbItem[] {
  const { showHome = true, maxItems = 5 } = config;
  const breadcrumbs: BreadcrumbItem[] = [];

  // 添加首页
  if (showHome) {
    breadcrumbs.push({
      label: '首页',
      href: '/',
      icon: '🏠'
    });
  }

  // 解析路径
  const pathSegments = pathname.split('/').filter(segment => segment);
  
  if (pathSegments.length === 0) {
    return breadcrumbs;
  }

  // 路径映射
  const pathMap: Record<string, { label: string; icon?: string }> = {
    'ai': { label: 'AI研究所', icon: '🤖' },
    'economics': { label: '经济研究所', icon: '📊' },
    'philosophy': { label: '哲学研究所', icon: '🤔' },
    'future': { label: '未来研究所', icon: '🔮' },
    'internet': { label: '互联网研究所', icon: '🌐' },
    'products': { label: '产品', icon: '🛠️' },
    'research': { label: '研究报告', icon: '📄' },
    'news': { label: '动态资讯', icon: '📰' },
    'logs': { label: '研究日志', icon: '📝' },
    'tags': { label: '标签', icon: '🏷️' },
    'about': { label: '关于', icon: 'ℹ️' },
    'search': { label: '搜索', icon: '🔍' }
  };

  // 构建面包屑路径
  let currentPath = '';
  
  pathSegments.forEach((segment, index) => {
    currentPath += `/${segment}`;
    
    const pathInfo = pathMap[segment];
    const isLast = index === pathSegments.length - 1;
    
    if (pathInfo) {
      breadcrumbs.push({
        label: pathInfo.label,
        href: isLast ? undefined : currentPath,
        icon: pathInfo.icon
      });
    } else {
      // 处理动态路径（如文章标题）
      const label = formatSegmentLabel(segment);
      breadcrumbs.push({
        label,
        href: isLast ? undefined : currentPath
      });
    }
  });

  // 限制面包屑数量
  if (breadcrumbs.length > maxItems) {
    const start = breadcrumbs.slice(0, 1); // 保留首页
    const end = breadcrumbs.slice(-2); // 保留最后两项
    return [...start, { label: '...', href: undefined }, ...end];
  }

  return breadcrumbs;
}

/**
 * 格式化路径段为可读标签
 */
function formatSegmentLabel(segment: string): string {
  return segment
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * 检查当前路径是否匹配给定的路径
 */
export function isActivePath(currentPath: string, targetPath: string): boolean {
  if (targetPath === '/') {
    return currentPath === '/';
  }
  return currentPath.startsWith(targetPath);
}

/**
 * 获取当前页面的导航上下文
 */
export function getNavigationContext(pathname: string) {
  const segments = pathname.split('/').filter(segment => segment);
  
  if (segments.length === 0) {
    return {
      section: 'home',
      subsection: null,
      isArticle: false
    };
  }

  const [section, subsection] = segments;
  const isArticle = segments.length >= 2 && !['tags', 'search'].includes(section);

  return {
    section,
    subsection,
    isArticle
  };
}

/**
 * 生成相关导航链接
 */
export function getRelatedNavigation(pathname: string) {
  const context = getNavigationContext(pathname);
  const related: Array<{ label: string; href: string; icon?: string }> = [];

  // 根据当前位置生成相关链接
  switch (context.section) {
    case 'ai':
      related.push(
        { label: '经济研究所', href: '/economics', icon: '📊' },
        { label: '哲学研究所', href: '/philosophy', icon: '🤔' },
        { label: '未来研究所', href: '/future', icon: '🔮' }
      );
      break;
      
    case 'economics':
      related.push(
        { label: 'AI研究所', href: '/ai', icon: '🤖' },
        { label: '未来研究所', href: '/future', icon: '🔮' },
        { label: '互联网研究所', href: '/internet', icon: '🌐' }
      );
      break;
      
    case 'philosophy':
      related.push(
        { label: 'AI研究所', href: '/ai', icon: '🤖' },
        { label: '未来研究所', href: '/future', icon: '🔮' },
        { label: '经济研究所', href: '/economics', icon: '📊' }
      );
      break;
      
    case 'future':
      related.push(
        { label: 'AI研究所', href: '/ai', icon: '🤖' },
        { label: '经济研究所', href: '/economics', icon: '📊' },
        { label: '互联网研究所', href: '/internet', icon: '🌐' }
      );
      break;
      
    case 'internet':
      related.push(
        { label: 'AI研究所', href: '/ai', icon: '🤖' },
        { label: '经济研究所', href: '/economics', icon: '📊' },
        { label: '哲学研究所', href: '/philosophy', icon: '🤔' }
      );
      break;
      
    default:
      // 默认显示主要研究所
      related.push(
        { label: 'AI研究所', href: '/ai', icon: '🤖' },
        { label: '经济研究所', href: '/economics', icon: '📊' },
        { label: '哲学研究所', href: '/philosophy', icon: '🤔' },
        { label: '未来研究所', href: '/future', icon: '🔮' }
      );
  }

  return related;
}

/**
 * 从 Markdown 内容生成目录
 */
export interface TocItem {
  id: string;
  text: string;
  level: number;
  children?: TocItem[];
}

export function generateTableOfContents(content: string): TocItem[] {
  const headingRegex = /^(#{1,6})\\s+(.+)$/gm;
  const headings: Array<{ level: number; text: string; id: string }> = [];
  
  let match;
  while ((match = headingRegex.exec(content)) !== null) {
    const level = match[1].length;
    const text = match[2].trim();
    const id = generateHeadingId(text);
    
    headings.push({ level, text, id });
  }

  return buildTocTree(headings);
}

/**
 * 生成标题ID
 */
function generateHeadingId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\\w\\s\\u4e00-\\u9fff-]/g, '') // 保留中文、英文、数字、连字符
    .replace(/\\s+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * 构建目录树结构
 */
function buildTocTree(headings: Array<{ level: number; text: string; id: string }>): TocItem[] {
  const toc: TocItem[] = [];
  const stack: TocItem[] = [];

  headings.forEach(heading => {
    const item: TocItem = {
      id: heading.id,
      text: heading.text,
      level: heading.level,
      children: []
    };

    // 找到合适的父级
    while (stack.length > 0 && stack[stack.length - 1].level >= heading.level) {
      stack.pop();
    }

    if (stack.length === 0) {
      toc.push(item);
    } else {
      const parent = stack[stack.length - 1];
      if (!parent.children) {
        parent.children = [];
      }
      parent.children.push(item);
    }

    stack.push(item);
  });

  return toc;
}

/**
 * 获取页面元信息用于导航
 */
export function getPageMeta(pathname: string) {
  const context = getNavigationContext(pathname);
  
  const sectionMeta: Record<string, { title: string; description: string; icon: string }> = {
    'ai': {
      title: 'AI研究所',
      description: '人工智能技术研究与应用探索',
      icon: '🤖'
    },
    'economics': {
      title: '经济研究所',
      description: '经济理论分析与市场趋势研究',
      icon: '📊'
    },
    'philosophy': {
      title: '哲学研究所',
      description: '哲学思辨与人文思考',
      icon: '🤔'
    },
    'future': {
      title: '未来研究所',
      description: '未来趋势预测与前瞻性研究',
      icon: '🔮'
    },
    'internet': {
      title: '互联网研究所',
      description: '互联网文化与数字社会研究',
      icon: '🌐'
    },
    'products': {
      title: '产品发布',
      description: '项目成果与工具发布',
      icon: '🛠️'
    },
    'research': {
      title: '研究报告',
      description: '学术研究成果与深度分析',
      icon: '📄'
    },
    'news': {
      title: '动态资讯',
      description: '最新动态与重要公告',
      icon: '📰'
    },
    'logs': {
      title: '研究日志',
      description: '日常研究记录与思考',
      icon: '📝'
    }
  };

  return sectionMeta[context.section] || {
    title: 'Pennfly Private Academy',
    description: '跨领域研究与学术探索平台',
    icon: '🎓'
  };
}

/**
 * 导航搜索功能
 */
export function searchNavigation(query: string, allPages: Array<{ title: string; href: string; section: string }>) {
  const normalizedQuery = query.toLowerCase().trim();
  
  if (!normalizedQuery) {
    return [];
  }

  return allPages
    .filter(page => 
      page.title.toLowerCase().includes(normalizedQuery) ||
      page.section.toLowerCase().includes(normalizedQuery)
    )
    .slice(0, 10); // 限制结果数量
}
