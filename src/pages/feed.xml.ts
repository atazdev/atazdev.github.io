import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE } from '../lib/site';
import { getAllPosts, getPostSummary, getPostTitle, getPostUrl } from '../lib/posts';

export async function GET(context: APIContext) {
  const posts = (await getAllPosts()).slice(0, 20);
  return rss({
    title: SITE.title,
    description: SITE.rssDescription,
    site: context.site ?? SITE.url,
    items: posts.map((post) => ({
      title: getPostTitle(post),
      pubDate: post.data.date,
      description: getPostSummary(post),
      link: getPostUrl(post),
      categories: Array.from(
        new Set([
          ...(post.data.category ? [post.data.category] : []),
          ...(post.data.tags || []),
        ])
      ),
    })),
  });
}
