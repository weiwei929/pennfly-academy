/**
 * Astro middleware entry point
 * Combines security middleware with other middleware functions
 */

import type { MiddlewareHandler } from 'astro';
import { sequence } from 'astro:middleware';
import { applySecurityHeaders, validateRequestSecurity } from './middleware/security.js';
import {
  ADMIN_SESSION_COOKIE,
  isAdminAuthExemptPath,
  isAdminProtectedPath,
  verifyAdminSessionValue,
} from './utils/adminAuth.js';

/**
 * Security middleware handler
 */
const securityMiddleware: MiddlewareHandler = async (context, next) => {
  const { request } = context;

  // Validate request security for API routes
  if (request.url.includes('/api/')) {
    const validation = validateRequestSecurity(request);

    if (!validation.isValid) {
      return new Response(
        JSON.stringify({
          error: 'Security validation failed',
          details: validation.errors,
        }),
        {
          status: 403,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
    }
  }

  // Continue to next middleware/handler
  const response = await next();

  // Apply security headers to all responses
  return applySecurityHeaders(response);
};

/**
 * Logging middleware for development
 */
const loggingMiddleware: MiddlewareHandler = async (context, next) => {
  const { request } = context;

  // Only log in development
  if (import.meta.env.DEV) {
    const start = Date.now();
    const response = await next();
    const duration = Date.now() - start;

    // eslint-disable-next-line no-console
    console.log(`${request.method} ${request.url} - ${response.status} (${duration}ms)`);

    return response;
  }

  return next();
};

/** 保护 /admin（除登录页）；API 登录/登出放行 */
const adminAuthMiddleware: MiddlewareHandler = async (context, next) => {
  const url = new URL(context.request.url);
  const pathname = url.pathname;

  if (isAdminAuthExemptPath(pathname)) {
    return next();
  }

  if (pathname === '/admin/login') {
    const token = context.cookies.get(ADMIN_SESSION_COOKIE)?.value;
    if (verifyAdminSessionValue(token)) {
      let nextPath = url.searchParams.get('next') || '/admin';
      if (!nextPath.startsWith('/') || nextPath.startsWith('//')) {
        nextPath = '/admin';
      }
      return context.redirect(nextPath);
    }
    return next();
  }

  if (!isAdminProtectedPath(pathname)) {
    return next();
  }

  const token = context.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  if (!verifyAdminSessionValue(token)) {
    const dest = encodeURIComponent(pathname + url.search);
    return context.redirect(`/admin/login?next=${dest}`);
  }

  return next();
};

// Export the middleware sequence
export const onRequest = sequence(
  securityMiddleware,
  loggingMiddleware,
  adminAuthMiddleware
);
