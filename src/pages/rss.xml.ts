import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const GET: APIRoute = async ({ site }) => {
  const siteUrl = site?.toString() || 'https://pennfly.com';

  // 获取最新内容
  const [news, research, products] = await Promise.all([
    getCollection('news'),
    getCollection('research'),
    getCollection('products'),
  ]);

  // 合并并排序所有内容
  const allContent = [
    ...news.map(item => ({
      ...item,
      collection: 'news',
      url: `/news/${item.slug}`,
      category: '动态资讯',
    })),
    ...research.map(item => ({
      ...item,
      collection: 'research',
      url: `/research/${item.slug}`,
      category: '研究报告',
    })),
    ...products.map(item => ({
      ...item,
      collection: 'products',
      url: `/products/${item.slug}`,
      category: '产品发布',
    })),
  ]
    .filter(item => !item.data.draft) // 过滤草稿
    .sort((a, b) => {
      const dateA = a.data.publishDate || new Date(0);
      const dateB = b.data.publishDate || new Date(0);
      return dateB.getTime() - dateA.getTime();
    })
    .slice(0, 20); // 只取最新的20篇

  return rss({
    title: 'Pennfly Private Academy',
    description: '个人化私人研究院 · 跨领域学术探索 · 思想与创意的交流平台',
    site: siteUrl,
    items: allContent.map(item => {
      const title =
        typeof item.data.title === 'string' ? item.data.title : item.data.title?.zh || 'Untitled';

      const description =
        typeof item.data.description === 'string'
          ? item.data.description
          : item.data.description?.zh || '';

      return {
        title,
        description,
        link: item.url,
        pubDate: item.data.publishDate || new Date(),
        author: item.data.author || 'Pennfly',
        categories: [item.category, ...(item.data.tags || [])],
        customData: `
          <content:encoded><![CDATA[
            <h2>${title}</h2>
            <p>${description}</p>
            <p><strong>分类：</strong>${item.category}</p>
            <p><strong>标签：</strong>${(item.data.tags || []).join(', ')}</p>
            <p><strong>作者：</strong>${item.data.author || 'Pennfly'}</p>
            <p><a href="${siteUrl}${item.url}">阅读全文 →</a></p>
          ]]></content:encoded>
          <dc:creator>${item.data.author || 'Pennfly'}</dc:creator>
          <guid isPermaLink="true">${siteUrl}${item.url}</guid>
        `,
      };
    }),
    customData: `
      <language>zh-CN</language>
      <managingEditor>contact@pennfly.com (Pennfly Team)</managingEditor>
      <webMaster>contact@pennfly.com (Pennfly Team)</webMaster>
      <copyright>Copyright ${new Date().getFullYear()} Pennfly Private Academy</copyright>
      <category>Education</category>
      <category>Research</category>
      <category>Technology</category>
      <docs>https://www.rssboard.org/rss-specification</docs>
      <generator>Astro RSS</generator>
      <image>
        <url>${siteUrl}/images/logo.png</url>
        <title>Pennfly Private Academy</title>
        <link>${siteUrl}</link>
        <description>Pennfly Private Academy Logo</description>
        <width>144</width>
        <height>144</height>
      </image>
      <atom:link href="${siteUrl}/rss.xml" rel="self" type="application/rss+xml" />
    `,
    xmlns: {
      content: 'http://purl.org/rss/1.0/modules/content/',
      dc: 'http://purl.org/dc/elements/1.1/',
      atom: 'http://www.w3.org/2005/Atom',
    },
  });
};
