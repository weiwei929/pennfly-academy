/**
 * 日期处理工具函数
 */

/**
 * 格式化日期为中文格式
 */
export function formatDate(date: Date | string): string {
  const d = new Date(date);

  if (isNaN(d.getTime())) {
    return '日期无效';
  }

  return d.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * 格式化日期为简短格式
 */
export function formatDateShort(date: Date | string): string {
  const d = new Date(date);

  if (isNaN(d.getTime())) {
    return '无效日期';
  }

  return d.toLocaleDateString('zh-CN', {
    month: 'short',
    day: 'numeric',
  });
}

/**
 * 格式化日期为相对时间
 */
export function formatRelativeTime(date: Date | string): string {
  const d = new Date(date);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - d.getTime()) / 1000);

  if (diffInSeconds < 60) {
    return '刚刚';
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes} 分钟前`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours} 小时前`;
  }

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) {
    return `${diffInDays} 天前`;
  }

  const diffInWeeks = Math.floor(diffInDays / 7);
  if (diffInWeeks < 4) {
    return `${diffInWeeks} 周前`;
  }

  const diffInMonths = Math.floor(diffInDays / 30);
  if (diffInMonths < 12) {
    return `${diffInMonths} 个月前`;
  }

  const diffInYears = Math.floor(diffInDays / 365);
  return `${diffInYears} 年前`;
}

/**
 * 格式化日期为 ISO 字符串（用于 datetime 属性）
 */
export function formatDateISO(date: Date | string): string {
  const d = new Date(date);

  if (isNaN(d.getTime())) {
    return '';
  }

  return d.toISOString();
}

/**
 * 检查日期是否为今天
 */
export function isToday(date: Date | string): boolean {
  const d = new Date(date);
  const today = new Date();

  return d.toDateString() === today.toDateString();
}

/**
 * 检查日期是否为本周
 */
export function isThisWeek(date: Date | string): boolean {
  const d = new Date(date);
  const today = new Date();
  const weekStart = new Date(today.setDate(today.getDate() - today.getDay()));
  const weekEnd = new Date(today.setDate(today.getDate() - today.getDay() + 6));

  return d >= weekStart && d <= weekEnd;
}

/**
 * 获取月份名称
 */
export function getMonthName(date: Date | string): string {
  const d = new Date(date);

  if (isNaN(d.getTime())) {
    return '';
  }

  const months = [
    '一月',
    '二月',
    '三月',
    '四月',
    '五月',
    '六月',
    '七月',
    '八月',
    '九月',
    '十月',
    '十一月',
    '十二月',
  ];

  return months[d.getMonth()] || '未知月份';
}

/**
 * 获取年月组合
 */
export function getYearMonth(date: Date | string): string {
  const d = new Date(date);

  if (isNaN(d.getTime())) {
    return '';
  }

  return `${d.getFullYear()}年${getMonthName(d)}`;
}

/**
 * 按月份分组内容
 */
export function groupByMonth<T extends { data: { publishDate?: Date; date?: Date } }>(
  items: T[]
): Record<string, T[]> {
  const groups: Record<string, T[]> = {};

  items.forEach(item => {
    const date = item.data.publishDate || item.data.date;
    if (date) {
      const yearMonth = getYearMonth(date);
      if (!groups[yearMonth]) {
        groups[yearMonth] = [];
      }
      groups[yearMonth].push(item);
    }
  });

  return groups;
}

/**
 * 按年份分组内容
 */
export function groupByYear<T extends { data: { publishDate?: Date; date?: Date } }>(
  items: T[]
): Record<string, T[]> {
  const groups: Record<string, T[]> = {};

  items.forEach(item => {
    const date = item.data.publishDate || item.data.date;
    if (date) {
      const year = new Date(date).getFullYear().toString();
      if (!groups[year]) {
        groups[year] = [];
      }
      groups[year].push(item);
    }
  });

  return groups;
}
