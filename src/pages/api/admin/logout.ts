/**
 * 退出后台登录
 */
import type { APIRoute } from 'astro';
import { ADMIN_SESSION_COOKIE } from '../../../utils/adminAuth';

export const prerender = false;

export const POST: APIRoute = async ({ cookies, redirect }) => {
  cookies.delete(ADMIN_SESSION_COOKIE, { path: '/' });
  return redirect('/admin/login?loggedout=1');
};
