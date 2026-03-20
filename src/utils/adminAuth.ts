/**
 * 简易后台登录：HttpOnly Cookie + HMAC 签名。
 * **ADMIN_PASSWORD 仅从环境变量读取**，代码内不设默认口令（见 `.env.example`）。
 */
import { createHmac, timingSafeEqual } from 'node:crypto';

export const ADMIN_SESSION_COOKIE = 'pa_admin_session';

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function getSessionSecret(): string {
  const fromEnv =
    (typeof process !== 'undefined' && process.env.ADMIN_SESSION_SECRET) ||
    (import.meta.env.ADMIN_SESSION_SECRET as string | undefined);
  return fromEnv || 'dev-only-admin-session-secret-change-in-production';
}

function getExpectedUsername(): string {
  const fromEnv =
    (typeof process !== 'undefined' && process.env.ADMIN_USERNAME) ||
    (import.meta.env.ADMIN_USERNAME as string | undefined);
  return fromEnv || 'admin';
}

/** 管理员密码：仅 `ADMIN_PASSWORD` / `.env`，未配置则为空字符串（无法登录） */
function getExpectedPassword(): string {
  const raw =
    (typeof process !== 'undefined' && process.env.ADMIN_PASSWORD) ||
    (import.meta.env.ADMIN_PASSWORD as string | undefined);
  return typeof raw === 'string' ? raw.trim() : '';
}

/** 是否已配置后台密码（用于登录页提示；不泄露具体值） */
export function isAdminPasswordConfigured(): boolean {
  return getExpectedPassword().length > 0;
}

export function validateAdminCredentials(username: string, password: string): boolean {
  const u = username.trim();
  const p = password;
  const eu = getExpectedUsername();
  const ep = getExpectedPassword();
  if (!u || !p || !eu || !ep) return false;
  return timingSafeStrings(u, eu) && timingSafeStrings(p, ep);
}

function timingSafeStrings(a: string, b: string): boolean {
  try {
    const ba = Buffer.from(a, 'utf8');
    const bb = Buffer.from(b, 'utf8');
    if (ba.length !== bb.length) return false;
    return timingSafeEqual(ba, bb);
  } catch {
    return false;
  }
}

/** 生成 Cookie 值：`<expMs>.<base64url_hmac>` */
export function createAdminSessionValue(now = Date.now()): string {
  const exp = now + SESSION_TTL_MS;
  const expStr = String(exp);
  const sig = createHmac('sha256', getSessionSecret()).update(expStr).digest('base64url');
  return `${expStr}.${sig}`;
}

export function verifyAdminSessionValue(raw: string | undefined | null): boolean {
  if (!raw || typeof raw !== 'string') return false;
  const dot = raw.indexOf('.');
  if (dot <= 0) return false;
  const expStr = raw.slice(0, dot);
  const sig = raw.slice(dot + 1);
  const exp = parseInt(expStr, 10);
  if (Number.isNaN(exp) || Date.now() > exp) return false;
  const expected = createHmac('sha256', getSessionSecret()).update(expStr).digest('base64url');
  try {
    return timingSafeEqual(Buffer.from(sig, 'utf8'), Buffer.from(expected, 'utf8'));
  } catch {
    return false;
  }
}

export function adminSessionCookieMaxAgeSec(): number {
  return Math.floor(SESSION_TTL_MS / 1000);
}

/** 仅 API 登录/登出；`/admin/login` 由中间件单独处理（已登录则跳转走） */
export function isAdminAuthExemptPath(pathname: string): boolean {
  return pathname === '/api/admin/login' || pathname === '/api/admin/logout';
}

/** 需要后台登录保护的路径 */
export function isAdminProtectedPath(pathname: string): boolean {
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return true;
  }

  if (pathname === '/api/content' || pathname.startsWith('/api/content/')) {
    return true;
  }

  return false;
}
