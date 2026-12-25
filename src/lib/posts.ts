import { getCollection, type CollectionEntry } from 'astro:content';

export type PostEntry = CollectionEntry<'posts'>;

export function getPostSlug(post: PostEntry): string {
  return post.id.replace(/\.md$/, '');
}

export function getPostUrl(post: PostEntry): string {
  return `/${getPostSlug(post)}/`;
}

export function stripMarkdownLinks(text: string): string {
  return text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
}

export function getPostTitle(post: PostEntry): string {
  return stripMarkdownLinks(post.data.title);
}

export function getPostSubtitle(post: PostEntry): string {
  return post.data.subtitle ? stripMarkdownLinks(post.data.subtitle) : '';
}

export function getPostSummary(post: PostEntry): string {
  return stripMarkdownLinks(post.data.summary || post.data.subtitle || '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function stripHtml(text: string): string {
  return text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function truncateWords(text: string, maxWords: number): string {
  const words = stripHtml(text).split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return words.join(' ');
  return `${words.slice(0, maxWords).join(' ')}...`;
}

export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function estimateReadMinutes(body: string | undefined): number {
  const words = stripHtml(body || '').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.floor(words / 180) + 1);
}

export async function getAllPosts(): Promise<PostEntry[]> {
  const posts = await getCollection('posts');
  return posts.sort((a, b) => {
    const diff = b.data.date.getTime() - a.data.date.getTime();
    if (diff !== 0) return diff;
    return getPostSlug(b).localeCompare(getPostSlug(a));
  });
}

export function getTagMap(posts: PostEntry[]): Map<string, PostEntry[]> {
  const map = new Map<string, PostEntry[]>();
  for (const post of posts) {
    for (const tag of post.data.tags || []) {
      const list = map.get(tag) || [];
      list.push(post);
      map.set(tag, list);
    }
  }
  return map;
}

export function getTopTags(posts: PostEntry[], limit = 5): { name: string; count: number }[] {
  const map = getTagMap(posts);
  return [...map.entries()]
    .map(([name, list]) => ({ name, count: list.length }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, limit);
}

export function getCategoryMap(posts: PostEntry[]): Map<string, PostEntry[]> {
  const map = new Map<string, PostEntry[]>();
  for (const post of posts) {
    if (!post.data.category) continue;
    const list = map.get(post.data.category) || [];
    list.push(post);
    map.set(post.data.category, list);
  }
  return map;
}

export function getSeriesMap(posts: PostEntry[]): Map<string, PostEntry[]> {
  const map = new Map<string, PostEntry[]>();
  for (const post of posts) {
    if (!post.data.series) continue;
    const list = map.get(post.data.series) || [];
    list.push(post);
    map.set(post.data.series, list);
  }
  return map;
}

export function getRelatedPosts(current: PostEntry, allPosts: PostEntry[], limit = 3): PostEntry[] {
  const currentTags = new Set(current.data.tags || []);
  const results: PostEntry[] = [];
  for (const candidate of allPosts) {
    if (candidate.id === current.id) continue;
    if ((candidate.data.tags || []).some((t) => currentTags.has(t))) {
      results.push(candidate);
      if (results.length >= limit) break;
    }
  }
  return results;
}
