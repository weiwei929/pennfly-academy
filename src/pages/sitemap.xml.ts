import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const GET: APIRoute = async ({ site }) => {
  const siteUrl = site?.toString() || 'https://pennfly.com';

  // 获取所有内容集合
  const [news, research, logs, ai, economics, philosophy, internet, future, products] =
    await Promise.all([
      getCollection('news'),
      getCollection('research'),
      getCollection('logs'),
      getCollection('ai'),
      getCollection('economics'),
      getCollection('philosophy'),
      getCollection('internet'),
      getCollection('future'),
      getCollection('products'),
    ]);

  // 静态页面
  const staticPages = [
    { url: '', changefreq: 'daily', priority: '1.0' },
    { url: 'about', changefreq: 'monthly', priority: '0.8' },
    { url: 'search', changefreq: 'weekly', priority: '0.7' },
    { url: 'tags', changefreq: 'weekly', priority: '0.7' },
    { url: 'navigation-demo', changefreq: 'monthly', priority: '0.6' },
    // 研究所页面
    { url: 'ai', changefreq: 'weekly', priority: '0.9' },
    { url: 'economics', changefreq: 'weekly', priority: '0.9' },
    { url: 'philosophy', changefreq: 'weekly', priority: '0.9' },
    { url: 'internet', changefreq: 'weekly', priority: '0.9' },
    { url: 'future', changefreq: 'weekly', priority: '0.9' },
    // 内容类型页面
    { url: 'news', changefreq: 'daily', priority: '0.8' },
    { url: 'research', changefreq: 'weekly', priority: '0.8' },
    { url: 'logs', changefreq: 'daily', priority: '0.7' },
    { url: 'products', changefreq: 'weekly', priority: '0.8' },
  ];

  // 动态内容页面
  const allContent = [
    ...news.map(item => ({
      slug: `news/${item.slug}`,
      data: item.data,
      collection: 'news',
    })),
    ...research.map(item => ({
      slug: `research/${item.slug}`,
      data: item.data,
      collection: 'research',
    })),
    ...logs.map(item => ({
      slug: `logs/${item.slug}`,
      data: item.data,
      collection: 'logs',
    })),
    ...ai.map(item => ({
      slug: `ai/${item.slug}`,
      data: item.data,
      collection: 'ai',
    })),
    ...economics.map(item => ({
      slug: `economics/${item.slug}`,
      data: item.data,
      collection: 'economics',
    })),
    ...philosophy.map(item => ({
      slug: `philosophy/${item.slug}`,
      data: item.data,
      collection: 'philosophy',
    })),
    ...internet.map(item => ({
      slug: `internet/${item.slug}`,
      data: item.data,
      collection: 'internet',
    })),
    ...future.map(item => ({
      slug: `future/${item.slug}`,
      data: item.data,
      collection: 'future',
    })),
    ...products.map(item => ({
      slug: `products/${item.slug}`,
      data: item.data,
      collection: 'products',
    })),
  ];

  // 过滤掉草稿内容
  const publishedContent = allContent.filter(item => !item.data.draft);

  // 生成 XML
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:mobile="http://www.google.com/schemas/sitemap-mobile/1.0"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${staticPages
  .map(
    page => `  <url>
    <loc>${siteUrl}${page.url ? `/${page.url}` : ''}</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
    <mobile:mobile/>
  </url>`
  )
  .join('\n')}
${publishedContent
  .map(item => {
    const lastmod = item.data.updateDate || item.data.publishDate || new Date();
    const priority =
      item.collection === 'news'
        ? '0.9'
        : item.collection === 'research'
          ? '0.8'
          : item.data.featured
            ? '0.8'
            : '0.7';
    const changefreq =
      item.collection === 'news' ? 'weekly' : item.collection === 'logs' ? 'monthly' : 'monthly';

    return `  <url>
    <loc>${siteUrl}/${item.slug}</loc>
    <lastmod>${lastmod.toISOString()}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
    <mobile:mobile/>
  </url>`;
  })
  .join('\n')}
</urlset>`;

  return new Response(sitemap, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
