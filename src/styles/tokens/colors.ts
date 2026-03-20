/**
 * 设计令牌 - 颜色系统
 * 基于 Pennfly Private Academy 的学术品牌定位
 */

export const colors = {
  // 主色调 - 雅致黑/灰 (Zinc)
  primary: {
    50: '#fafafa',
    100: '#f4f4f5',
    200: '#e4e4e7',
    300: '#d4d4d8',
    400: '#a1a1aa',
    500: '#71717a',
    600: '#52525b', // 主要使用色
    700: '#3f3f46', // 悬停状态
    800: '#27272a', // 深色主题
    900: '#18181b',
    950: '#09090b',
  },

  // 辅助色 - 石板灰 (Slate)
  secondary: {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b', // 主要辅助色
    600: '#475569',
    700: '#334155',
    800: '#1e293b',
    900: '#0f172a',
    950: '#020617',
  },

  // 语义色系统
  semantic: {
    success: {
      light: '#10b981',
      DEFAULT: '#059669',
      dark: '#047857',
    },
    warning: {
      light: '#f59e0b',
      DEFAULT: '#d97706',
      dark: '#b45309',
    },
    error: {
      light: '#ef4444',
      DEFAULT: '#dc2626',
      dark: '#b91c1c',
    },
    info: {
      light: '#3b82f6',
      DEFAULT: '#2563eb',
      dark: '#1d4ed8',
    },
  },

  // 中性色系统 (支持亮色和暗色主题)
  neutral: {
    50: '#f9fafb',
    100: '#f3f4f6',
    200: '#e5e7eb',
    300: '#d1d5db',
    400: '#9ca3af',
    500: '#6b7280',
    600: '#4b5563',
    700: '#374151',
    800: '#1f2937',
    900: '#111827',
    950: '#030712',
  },

  // 背景色系统
  background: {
    light: {
      primary: '#ffffff',
      secondary: '#f9fafb',
      tertiary: '#f3f4f6',
    },
    dark: {
      primary: '#111827',
      secondary: '#1f2937',
      tertiary: '#374151',
    },
  },

  // 文本色系统
  text: {
    light: {
      primary: '#111827',
      secondary: '#374151',
      tertiary: '#6b7280',
      inverse: '#ffffff',
    },
    dark: {
      primary: '#f9fafb',
      secondary: '#e5e7eb',
      tertiary: '#9ca3af',
      inverse: '#111827',
    },
  },

  // 边框色系统
  border: {
    light: {
      primary: '#e5e7eb',
      secondary: '#d1d5db',
      focus: '#3b82f6',
    },
    dark: {
      primary: '#374151',
      secondary: '#4b5563',
      focus: '#60a5fa',
    },
  },
} as const;

// 导出类型定义
export type ColorToken = typeof colors;
export type ColorScale = keyof typeof colors.primary;
export type SemanticColor = keyof typeof colors.semantic;
