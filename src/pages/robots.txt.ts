import type { APIRoute } from 'astro';

export const GET: APIRoute = async ({ site }) => {
  const siteUrl = site?.toString() || 'https://pennfly.com';

  const robotsTxt = `User-agent: *
Allow: /

# 允许搜索引擎访问所有公开内容
Allow: /ai/
Allow: /economics/
Allow: /philosophy/
Allow: /internet/
Allow: /future/
Allow: /news/
Allow: /research/
Allow: /logs/
Allow: /products/
Allow: /tags/
Allow: /search/

# 禁止访问管理和私有目录
Disallow: /admin/
Disallow: /_astro/
Disallow: /api/
Disallow: /.well-known/

# 禁止访问草稿内容
Disallow: /drafts/
Disallow: /*?draft=true

# 爬取延迟（毫秒）
Crawl-delay: 1

# 站点地图位置
Sitemap: ${siteUrl}/sitemap.xml

# 特定搜索引擎规则
User-agent: Googlebot
Allow: /
Crawl-delay: 1

User-agent: Bingbot
Allow: /
Crawl-delay: 1

User-agent: Slurp
Allow: /
Crawl-delay: 2

User-agent: DuckDuckBot
Allow: /
Crawl-delay: 1

# 禁止恶意爬虫
User-agent: AhrefsBot
Disallow: /

User-agent: MJ12bot
Disallow: /

User-agent: DotBot
Disallow: /`;

  return new Response(robotsTxt, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  });
};
