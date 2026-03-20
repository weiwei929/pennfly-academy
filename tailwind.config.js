/** @type {import('tailwindcss').Config} */
import typography from '@tailwindcss/typography';

export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}', './public/**/*.html'],
  /* 仅用 class 切换，避免与 data-theme-toggle 等属性混淆；主题同步由 ThemeToggle 写 data-theme */
  darkMode: 'class',
  // 启用CSS优化
  corePlugins: {
    // 禁用未使用的核心插件
    preflight: true, // 保留基础样式重置
    container: false, // 禁用container，使用自定义
    accessibility: true, // 保留可访问性
    // 按需禁用其他插件
  },
  theme: {
    extend: {
      // 精简的颜色系统 - 只保留实际使用的颜色
      colors: {
        // 主色调 - 雅致灰 (Zinc)
        primary: {
          100: '#f4f4f5',
          500: '#71717a',
          600: '#52525b',
          700: '#3f3f46',
          800: '#27272a',
        },

        // 辅助色 - 石板灰 (Slate)
        secondary: {
          100: '#f1f5f9',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
        },

        // 语义颜色 (简化)
        success: '#059669',
        warning: '#d97706',
        error: '#dc2626',
        info: '#52525b',

        // Theme-aware colors using CSS custom properties
        theme: {
          'bg-primary': 'var(--color-background-primary)',
          'bg-secondary': 'var(--color-background-secondary)',
          'bg-tertiary': 'var(--color-background-tertiary)',
          'bg-elevated': 'var(--color-background-elevated)',
          'fg-primary': 'var(--color-foreground-primary)',
          'fg-secondary': 'var(--color-foreground-secondary)',
          'fg-tertiary': 'var(--color-foreground-tertiary)',
          'fg-inverse': 'var(--color-foreground-inverse)',
          'brand-primary': 'var(--color-brand-primary)',
          'brand-secondary': 'var(--color-brand-secondary)',
          'brand-accent': 'var(--color-brand-accent)',
          'semantic-success': 'var(--color-semantic-success)',
          'semantic-warning': 'var(--color-semantic-warning)',
          'semantic-error': 'var(--color-semantic-error)',
          'semantic-info': 'var(--color-semantic-info)',
          'interactive-default': 'var(--color-interactive-default)',
          'interactive-hover': 'var(--color-interactive-hover)',
          'interactive-active': 'var(--color-interactive-active)',
          'interactive-disabled': 'var(--color-interactive-disabled)',
          'interactive-focus': 'var(--color-interactive-focus)',
          'border-default': 'var(--color-border-default)',
          'border-subtle': 'var(--color-border-subtle)',
          'border-strong': 'var(--color-border-strong)',
          'border-interactive': 'var(--color-border-interactive)',
        },
      },

      // 字体系统扩展
      fontFamily: {
        sans: [
          'Inter',
          'PingFang SC',
          'Hiragino Sans GB',
          'Microsoft YaHei',
          'WenQuanYi Micro Hei',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Helvetica Neue',
          'Helvetica',
          'Arial',
          'sans-serif',
        ],
        serif: [
          'Newsreader',
          'Crimson Text',
          'Source Serif Pro',
          'Noto Serif SC',
          'Georgia',
          'Times New Roman',
          'serif',
        ],
        mono: [
          'JetBrains Mono',
          'Fira Code',
          'Source Code Pro',
          'Consolas',
          'Monaco',
          'Courier New',
          'monospace',
        ],
        // 数学字体已移除
      },

      // 字体大小扩展 (包含行高和字母间距)
      fontSize: {
        xs: ['0.75rem', { lineHeight: '1rem', letterSpacing: '0.025em' }],
        sm: ['0.875rem', { lineHeight: '1.25rem', letterSpacing: '0.025em' }],
        base: ['1rem', { lineHeight: '1.75rem', letterSpacing: '0' }], // Increased from 1.5 to 1.75 for reading
        lg: ['1.125rem', { lineHeight: '1.875rem', letterSpacing: '-0.025em' }], // Increased lineHeight
        xl: ['1.25rem', { lineHeight: '2rem', letterSpacing: '-0.025em' }],
        '2xl': ['1.5rem', { lineHeight: '2.25rem', letterSpacing: '-0.025em' }],
        '3xl': ['1.875rem', { lineHeight: '2.5rem', letterSpacing: '-0.05em' }],
        '4xl': ['2.25rem', { lineHeight: '2.75rem', letterSpacing: '-0.05em' }],
        '5xl': ['3rem', { lineHeight: '1', letterSpacing: '-0.05em' }],
        '6xl': ['3.75rem', { lineHeight: '1', letterSpacing: '-0.05em' }],
        '7xl': ['4.5rem', { lineHeight: '1', letterSpacing: '-0.05em' }],
        '8xl': ['6rem', { lineHeight: '1', letterSpacing: '-0.05em' }],
        '9xl': ['8rem', { lineHeight: '1', letterSpacing: '-0.05em' }],
      },

      // 精简的响应式断点
      screens: {
        sm: '640px', // 小屏幕
        md: '768px', // 平板
        lg: '1024px', // 桌面
        xl: '1280px', // 大屏幕
        // 保留常用的设备断点
        mobile: { max: '767px' },
        desktop: { min: '1024px' },
      },

      // 精简的间距系统
      spacing: {
        18: '4.5rem', // 72px
        100: '25rem', // 400px
        128: '32rem', // 512px
      },

      // 圆角系统扩展
      borderRadius: {
        none: '0px',
        sm: '0.125rem', // 2px
        DEFAULT: '0.25rem', // 4px
        md: '0.375rem', // 6px
        lg: '0.5rem', // 8px
        xl: '0.75rem', // 12px
        '2xl': '1rem', // 16px
        '3xl': '1.5rem', // 24px
        full: '9999px', // 完全圆形
      },

      // 阴影系统扩展
      boxShadow: {
        sm: '0 1px 2px 0 rgb(0 0 0 / 0.03)', // softer
        DEFAULT: '0 1px 3px 0 rgb(0 0 0 / 0.05), 0 1px 2px -1px rgb(0 0 0 / 0.05)',
        md: '0 4px 6px -1px rgb(0 0 0 / 0.05), 0 2px 4px -2px rgb(0 0 0 / 0.05)',
        lg: '0 10px 15px -3px rgb(0 0 0 / 0.05), 0 4px 6px -4px rgb(0 0 0 / 0.05)',
        xl: '0 20px 25px -5px rgb(0 0 0 / 0.05), 0 8px 10px -6px rgb(0 0 0 / 0.05)',
        '2xl': '0 25px 50px -12px rgb(0 0 0 / 0.15)',
        inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.03)',
        none: '0 0 #0000',

        // 彩色阴影
        primary: '0 4px 14px 0 rgb(82 82 91 / 0.1)', // zinc-600/10
        secondary: '0 4px 14px 0 rgb(100 116 139 / 0.1)', // slate-500/10
        success: '0 4px 14px 0 rgb(16 185 129 / 0.1)',
        warning: '0 4px 14px 0 rgb(245 158 11 / 0.1)',
        error: '0 4px 14px 0 rgb(239 68 68 / 0.1)',

        // Theme-aware shadows using CSS custom properties
        'theme-sm': 'var(--shadow-sm)',
        'theme-md': 'var(--shadow-md)',
        'theme-lg': 'var(--shadow-lg)',
        'theme-xl': 'var(--shadow-xl)',
        'theme-focus': 'var(--shadow-focus)',
      },

      // 动画时长
      transitionDuration: {
        150: '150ms',
        300: '300ms',
        500: '500ms',
      },

      // 动画缓动函数
      transitionTimingFunction: {
        'ease-in-out-cubic': 'cubic-bezier(0.4, 0, 0.2, 1)',
        'ease-out-cubic': 'cubic-bezier(0, 0, 0.2, 1)',
        'ease-in-cubic': 'cubic-bezier(0.4, 0, 1, 1)',
      },
    },
  },
  plugins: [
    typography,
  ],
};
