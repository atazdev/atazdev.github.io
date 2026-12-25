import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE } from '../lib/site';
import { getAllPosts, getPostUrl, stripMarkdownLinks } from '../lib/posts';

export async function GET(context: APIContext) {
  const posts = (await getAllPosts()).slice(0, 20);
  return rss({
    title: SITE.title,
    description: SITE.rssDescription,
    site: context.site ?? SITE.url,
    items: posts.map((post) => ({
      title: stripMarkdownLinks(post.data.title),
      pubDate: post.data.date,
      description: post.data.summary || post.data.subtitle || '',
      link: getPostUrl(post),
      categories: [
        ...(post.data.category ? [post.data.category] : []),
        ...(post.data.tags || []),
      ],
    })),
  });
}
