/**
 * 测试辅助工具函数
 *
 * 用于验证路径别名和模块解析是否正确工作
 */

export function getTestMessage(): string {
  return 'Hello from utils!';
}

export function formatTestData(data: Record<string, unknown>): string {
  return JSON.stringify(data, null, 2);
}

export const TEST_CONSTANTS = {
  APP_NAME: 'Pennfly Private Academy',
  VERSION: '1.0.0',
  ENVIRONMENT: 'test',
} as const;
