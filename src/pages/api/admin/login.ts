/**
 * 后台登录：application/x-www-form-urlencoded 表单 POST
 */
import type { APIRoute } from 'astro';
import {
  ADMIN_SESSION_COOKIE,
  adminSessionCookieMaxAgeSec,
  createAdminSessionValue,
  validateAdminCredentials,
} from '../../../utils/adminAuth';

export const prerender = false;

function safeNext(raw: string | null): string {
  if (!raw || typeof raw !== 'string') return '/admin';
  const t = raw.trim();
  if (!t.startsWith('/') || t.startsWith('//')) return '/admin';
  return t;
}

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  const ct = request.headers.get('content-type') || '';
  if (!ct.includes('application/x-www-form-urlencoded') && !ct.includes('multipart/form-data')) {
    return new Response('Unsupported Content-Type', { status: 415 });
  }

  const form = await request.formData();
  const username = String(form.get('username') ?? '');
  const password = String(form.get('password') ?? '');
  const next = safeNext(form.get('next')?.toString() ?? null);

  if (!validateAdminCredentials(username, password)) {
    return redirect(`/admin/login?error=1&next=${encodeURIComponent(next)}`);
  }

  const value = createAdminSessionValue();
  cookies.set(ADMIN_SESSION_COOKIE, value, {
    path: '/',
    httpOnly: true,
    secure: import.meta.env.PROD,
    sameSite: 'lax',
    maxAge: adminSessionCookieMaxAgeSec(),
  });

  return redirect(next);
};
