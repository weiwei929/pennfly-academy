// 通用工具函数

/**
 * 格式化日期为本地化字符串
 */
export function formatDate(date: Date, locale: string = 'zh-CN'): string {
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

/**
 * 获取标题的字符串值（处理多语言标题）
 */
export function getTitleString(title: string | { zh: string; en?: string }): string {
  if (typeof title === 'string') {
    return title;
  }
  return title.zh || title.en || '无标题';
}

/**
 * 获取描述的字符串值（处理多语言描述）
 */
export function getDescriptionString(description: string | { zh: string; en?: string }): string {
  if (typeof description === 'string') {
    return description;
  }
  return description.zh || description.en || '';
}

/**
 * 生成阅读时间估算（中英文混合）
 * 中文按字符计算，英文按单词计算，统一以 200字/词 每分钟为基准
 */
export function calculateReadingTime(content: string, wordsPerMinute: number = 200): number {
  const chineseChars = (content.match(/[\u4e00-\u9fa5]/g) ?? []).length;
  const englishWords = content
    .replace(/[\u4e00-\u9fa5]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 0).length;
  return Math.ceil((chineseChars + englishWords) / wordsPerMinute);
}

/**
 * 截断文本
 */
export function truncateText(text: string, maxLength: number, suffix: string = '...'): string {
  if (text.length <= maxLength) {
    return text;
  }
  return text.slice(0, maxLength - suffix.length) + suffix;
}

/**
 * 检查是否为有效的URL
 */
export function isValidUrl(string: string): boolean {
  try {
    new URL(string);
    return true;
  } catch {
    return false;
  }
}
